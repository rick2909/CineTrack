"""Test the local library repository against actual HA Store files."""

import asyncio
import json
import traceback
from collections.abc import AsyncGenerator
from datetime import UTC, datetime
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.loader import DATA_CUSTOM_COMPONENTS
from homeassistant.util.file import WriteError, write_utf8_file_atomic
from pytest_homeassistant.common import (
    MockConfigEntry,
    async_test_home_assistant,
)

from custom_components.cinetrack.const import (
    CONF_TMDB_API_KEY,
    DOMAIN,
    STORAGE_KEY,
    STORAGE_MINOR_VERSION,
    STORAGE_VERSION,
)
from custom_components.cinetrack.models import ExternalIdentifier, MediaType
from custom_components.cinetrack.storage import (
    LibraryRepository,
    RevisionConflict,
    StorageError,
)
from custom_components.cinetrack.tracking import TrackingService


@pytest.fixture
async def real_hass(tmp_path: Path) -> AsyncGenerator[HomeAssistant]:
    """Use a private temporary config directory and real Store IO."""
    async with async_test_home_assistant(config_dir=str(tmp_path)) as hass:
        owner = SimpleNamespace(id="test-owner", name="Owner")
        with patch.object(hass.auth, "async_get_owner", return_value=owner):
            try:
                yield hass
            finally:
                await hass.async_stop(force=True)


@pytest.fixture
def legacy_store() -> dict:
    """A real profile-only 1.1 Store document."""
    return {
        "version": 1,
        "minor_version": 1,
        "key": STORAGE_KEY,
        "data": {
            "revision": 7,
            "default_profile": {
                "id": "73025e90-caa8-456a-a2c9-7cdd39799c2e",
                "name": "Home",
            },
        },
    }


async def test_storage_persists_revision_and_household_profile(
    real_hass: HomeAssistant, tmp_path: Path
) -> None:
    """A fresh repository reopens the same household profile."""
    repository = LibraryRepository(real_hass)
    with patch(
        "homeassistant.helpers.storage.write_utf8_file_atomic",
        wraps=write_utf8_file_atomic,
    ) as atomic_writer:
        initial = await repository.async_load()
        updated = await repository.async_set_household_name("Home", expected_revision=0)
    assert atomic_writer.call_count == 2

    assert initial.revision == 0
    assert updated.revision == 1
    assert updated.household_profile.id == initial.household_profile.id
    assert await LibraryRepository(real_hass).async_load() == updated
    contents = (tmp_path / ".storage" / STORAGE_KEY).read_text(encoding="utf-8")
    envelope = json.loads(contents)
    assert (envelope["version"], envelope["minor_version"]) == (
        STORAGE_VERSION,
        STORAGE_MINOR_VERSION,
    )
    assert "tmdb_api_key" not in contents


async def test_real_store_survives_entry_removal(
    real_hass: HomeAssistant, tmp_path: Path
) -> None:
    """Reinstalling with another entry retains the actual persisted profile."""
    real_hass.data.pop(DATA_CUSTOM_COMPONENTS)
    entry = MockConfigEntry(domain=DOMAIN, data={CONF_TMDB_API_KEY: "first-key"})
    entry.add_to_hass(real_hass)
    assert await real_hass.config_entries.async_setup(entry.entry_id)
    profile = await entry.runtime_data.async_set_household_name(
        "Home", expected_revision=0
    )
    service = TrackingService(entry.runtime_data)
    media = await service.async_create_media(
        MediaType.MOVIE, "Film", expected_revision=1
    )
    await service.async_record_viewing(
        profile.profiles[0].id,
        media.value.id,
        datetime(2025, 1, 2, tzinfo=UTC),
        expected_revision=2,
    )
    saved = await entry.runtime_data.async_load()
    await real_hass.config_entries.async_remove(entry.entry_id)

    replacement = MockConfigEntry(domain=DOMAIN, data={CONF_TMDB_API_KEY: "second-key"})
    replacement.add_to_hass(real_hass)
    assert await real_hass.config_entries.async_setup(replacement.entry_id)
    assert await replacement.runtime_data.async_load() == saved
    contents = (tmp_path / ".storage" / STORAGE_KEY).read_text(encoding="utf-8")
    assert "first-key" not in contents
    assert "second-key" not in contents
    await real_hass.config_entries.async_unload(replacement.entry_id)


async def test_tracking_persists_across_repository_reload(
    real_hass: HomeAssistant,
) -> None:
    repository = LibraryRepository(real_hass)
    profile = (await repository.async_load()).profiles[0].id
    service = TrackingService(repository)
    media = (
        await service.async_create_media(
            MediaType.TV,
            "Series",
            external_ids=(ExternalIdentifier("example", "123"),),
            expected_revision=0,
        )
    ).value
    await service.async_add_to_library(profile, media.id, expected_revision=1)
    await service.async_record_viewing(
        profile,
        media.id,
        datetime(2025, 1, 2, tzinfo=UTC),
        notes="First",
        season=1,
        episode=2,
        expected_revision=2,
    )
    await service.async_set_rating(profile, media.id, 8, expected_revision=3)
    await service.async_set_tv_progress(profile, media.id, 1, 2, expected_revision=4)
    snapshot = await repository.async_load()
    reloaded = TrackingService(LibraryRepository(real_hass))
    assert await reloaded.async_get_library(profile) == (media,)
    assert await reloaded.async_get_media(media.id) == media
    assert await reloaded.async_get_viewing_history(profile) == snapshot.viewings
    assert await reloaded.async_get_rating(profile, media.id) == snapshot.ratings[0]
    assert (
        await reloaded.async_get_tv_progress(profile, media.id)
        == snapshot.tv_progress[0]
    )


async def test_old_schema_is_rejected_without_overwriting_data(
    real_hass: HomeAssistant, tmp_path: Path, legacy_store: dict
) -> None:
    path = tmp_path / ".storage" / STORAGE_KEY
    path.parent.mkdir(exist_ok=True)
    original = json.dumps(legacy_store)
    path.write_text(original, encoding="utf-8")
    with pytest.raises(StorageError, match="Unsupported CineTrack storage version"):
        await LibraryRepository(real_hass).async_load()
    assert path.read_text(encoding="utf-8") == original


async def test_migrates_personal_ratings_without_changing_viewings(
    real_hass: HomeAssistant, tmp_path: Path
) -> None:
    repository = LibraryRepository(real_hass)
    profile = (await repository.async_load()).profiles[0].id
    service = TrackingService(repository)
    media = (
        await service.async_create_media(MediaType.MOVIE, "Film", expected_revision=0)
    ).value
    await service.async_record_viewing(
        profile, media.id, datetime(2025, 1, 2, tzinfo=UTC), expected_revision=1
    )
    await service.async_set_rating(profile, media.id, 8, expected_revision=2)
    path = tmp_path / ".storage" / STORAGE_KEY
    envelope = json.loads(path.read_text(encoding="utf-8"))
    envelope["minor_version"] = 1
    envelope["data"]["viewings"][0]["diary_rating"] = 7
    original = json.dumps(envelope)
    path.write_text(original, encoding="utf-8")

    with patch(
        "homeassistant.helpers.storage.write_utf8_file_atomic",
        side_effect=WriteError("disk failure"),
    ):
        with pytest.raises(StorageError, match="migration could not be verified"):
            await LibraryRepository(real_hass).async_load()
    assert path.read_text(encoding="utf-8") == original

    migrated = LibraryRepository(real_hass)
    library = await migrated.async_load()
    assert library.revision == 3
    assert library.ratings[0].value == 8
    assert library.viewings[0].diary_rating == 7
    assert json.loads(path.read_text(encoding="utf-8"))["minor_version"] == 2
    await TrackingService(migrated).async_update_rating(
        profile, media.id, 8.5, expected_revision=3
    )
    reloaded = await LibraryRepository(real_hass).async_load()
    assert reloaded.ratings[0].value == 8.5
    assert reloaded.viewings[0].diary_rating == 7


async def test_invalid_legacy_rating_is_not_migrated(
    real_hass: HomeAssistant, tmp_path: Path
) -> None:
    repository = LibraryRepository(real_hass)
    profile = (await repository.async_load()).profiles[0].id
    service = TrackingService(repository)
    media = (
        await service.async_create_media(MediaType.MOVIE, "Film", expected_revision=0)
    ).value
    await service.async_set_rating(profile, media.id, 8.5, expected_revision=1)
    path = tmp_path / ".storage" / STORAGE_KEY
    envelope = json.loads(path.read_text(encoding="utf-8"))
    envelope["minor_version"] = 1
    original = json.dumps(envelope)
    path.write_text(original, encoding="utf-8")
    with pytest.raises(StorageError, match="Invalid CineTrack storage"):
        await LibraryRepository(real_hass).async_load()
    assert path.read_text(encoding="utf-8") == original


async def test_store_cache_mismatch_does_not_replace_disk_data(
    real_hass: HomeAssistant, tmp_path: Path
) -> None:
    await LibraryRepository(real_hass).async_load()
    path = tmp_path / ".storage" / STORAGE_KEY
    original = path.read_text(encoding="utf-8")
    cached = json.loads(original)["data"]
    cached["household_profile"]["name"] = "Stale cache"
    with patch(
        "homeassistant.helpers.storage.Store.async_load",
        new_callable=AsyncMock,
        return_value=cached,
    ):
        with pytest.raises(StorageError, match="cache does not match"):
            await LibraryRepository(real_hass).async_load()
    assert path.read_text(encoding="utf-8") == original


async def test_cache_cannot_mask_failed_write(
    real_hass: HomeAssistant, tmp_path: Path
) -> None:
    repository = LibraryRepository(real_hass)
    await repository.async_load()
    path = tmp_path / ".storage" / STORAGE_KEY
    original = path.read_text(encoding="utf-8")
    cached = json.loads(original)["data"]
    cached["household_profile"]["name"] = "Changed"
    cached["revision"] = 1
    with (
        patch(
            "homeassistant.helpers.storage.write_utf8_file_atomic",
            side_effect=WriteError("failed"),
        ),
        patch(
            "homeassistant.helpers.storage.Store.async_load",
            new_callable=AsyncMock,
            return_value=cached,
        ),
    ):
        with pytest.raises(StorageError, match="cache does not match"):
            await repository.async_set_household_name("Changed", expected_revision=0)
    assert path.read_text(encoding="utf-8") == original
    assert (await LibraryRepository(real_hass).async_load()).revision == 0


async def test_data_survives_home_assistant_restart(tmp_path: Path) -> None:
    async with async_test_home_assistant(config_dir=str(tmp_path)) as hass:
        repository = LibraryRepository(hass)
        owner = SimpleNamespace(id="test-owner", name="Owner")
        with patch.object(hass.auth, "async_get_owner", return_value=owner):
            profile = (await repository.async_load()).profiles[0].id
        service = TrackingService(repository)
        media = await service.async_create_media(
            MediaType.MOVIE, "Film", expected_revision=0
        )
        await service.async_record_viewing(
            profile,
            media.value.id,
            datetime(2025, 1, 2, tzinfo=UTC),
            expected_revision=1,
        )
        saved = await repository.async_load()
        await hass.async_stop(force=True)

    async with async_test_home_assistant(config_dir=str(tmp_path)) as hass:
        assert await LibraryRepository(hass).async_load() == saved
        await hass.async_stop(force=True)


async def test_missing_optional_fields_load_without_resetting_records(
    real_hass: HomeAssistant, tmp_path: Path
) -> None:
    repository = LibraryRepository(real_hass)
    profile = (await repository.async_load()).profiles[0].id
    service = TrackingService(repository)
    media = await service.async_create_media(
        MediaType.TV, "Series", expected_revision=0
    )
    await service.async_record_viewing(
        profile, media.value.id, datetime(2025, 1, 2, tzinfo=UTC), expected_revision=1
    )
    path = tmp_path / ".storage" / STORAGE_KEY
    envelope = json.loads(path.read_text(encoding="utf-8"))
    del envelope["data"]["media"][0]["external_ids"]
    for key in ("notes", "season", "episode"):
        del envelope["data"]["viewings"][0][key]
    original = json.dumps(envelope)
    path.write_text(original, encoding="utf-8")
    loaded = await LibraryRepository(real_hass).async_load()
    assert loaded.media[0].external_ids == ()
    assert (
        loaded.viewings[0].notes,
        loaded.viewings[0].season,
        loaded.viewings[0].episode,
    ) == (
        None,
        None,
        None,
    )
    assert path.read_text(encoding="utf-8") == original


@pytest.mark.parametrize(
    "modify",
    [
        lambda data: data.pop("viewings"),
        lambda data: data["media"][0].pop("id"),
        lambda data: data["media"][0].update({"unknown": "do not discard"}),
        lambda data: data["viewings"][0].update({"episode": 1}),
        lambda data: data["viewings"][0].update({"media_id": "missing"}),
        lambda data: data["ratings"].append(
            {
                "profile_id": "invalid",
                "media_id": "invalid",
                "value": 20,
                "updated_at": "bad",
            }
        ),
    ],
)
async def test_incomplete_or_invalid_records_fail_without_rewriting(
    real_hass: HomeAssistant, tmp_path: Path, modify
) -> None:
    repository = LibraryRepository(real_hass)
    profile = (await repository.async_load()).profiles[0].id
    service = TrackingService(repository)
    media = await service.async_create_media(
        MediaType.TV, "Series", expected_revision=0
    )
    await service.async_record_viewing(
        profile, media.value.id, datetime(2025, 1, 2, tzinfo=UTC), expected_revision=1
    )
    path = tmp_path / ".storage" / STORAGE_KEY
    envelope = json.loads(path.read_text(encoding="utf-8"))
    modify(envelope["data"])
    original = json.dumps(envelope)
    path.write_text(original, encoding="utf-8")
    with pytest.raises(StorageError, match="Invalid CineTrack storage"):
        await LibraryRepository(real_hass).async_load()
    assert path.read_text(encoding="utf-8") == original


async def test_invalid_values_are_not_exposed_in_storage_errors(
    real_hass: HomeAssistant, tmp_path: Path
) -> None:
    repository = LibraryRepository(real_hass)
    await repository.async_load()
    await TrackingService(repository).async_create_media(
        MediaType.MOVIE, "Film", expected_revision=0
    )
    path = tmp_path / ".storage" / STORAGE_KEY
    envelope = json.loads(path.read_text(encoding="utf-8"))
    envelope["data"]["media"][0]["media_type"] = "private invalid value"
    original = json.dumps(envelope)
    path.write_text(original, encoding="utf-8")
    with pytest.raises(StorageError) as error:
        await LibraryRepository(real_hass).async_load()
    formatted = "".join(traceback.format_exception(error.value))
    assert "private invalid value" not in formatted
    assert path.read_text(encoding="utf-8") == original


async def test_concurrent_updates_reject_stale_revision(
    real_hass: HomeAssistant,
) -> None:
    """Concurrent edits cannot silently overwrite one another."""
    repository = LibraryRepository(real_hass)
    await repository.async_load()
    outcomes = await asyncio.gather(
        repository.async_set_household_name("First", expected_revision=0),
        repository.async_set_household_name("Second", expected_revision=0),
        return_exceptions=True,
    )
    assert sum(isinstance(outcome, RevisionConflict) for outcome in outcomes) == 1
    persisted = await LibraryRepository(real_hass).async_load()
    assert persisted.revision == 1
    assert persisted.household_profile.name in {"First", "Second"}


async def test_write_failure_is_not_reported_as_success(
    real_hass: HomeAssistant,
) -> None:
    """A swallowed Store write error leaves the previous data intact."""
    repository = LibraryRepository(real_hass)
    initial = await repository.async_load()
    with patch(
        "homeassistant.helpers.storage.write_utf8_file_atomic",
        side_effect=WriteError("disk failure"),
    ):
        with pytest.raises(StorageError, match="verified"):
            await repository.async_set_household_name("Changed", expected_revision=0)

    with pytest.raises(StorageError, match="reload"):
        await repository.async_load()
    assert await LibraryRepository(real_hass).async_load() == initial


async def test_existing_file_is_not_replaced_on_empty_store_read(
    real_hass: HomeAssistant,
) -> None:
    """A stale Store cache must not turn existing data into an empty library."""
    initial = await LibraryRepository(real_hass).async_load()
    with patch(
        "homeassistant.helpers.storage.Store.async_load",
        new_callable=AsyncMock,
        return_value=None,
    ):
        with pytest.raises(StorageError, match="could not be loaded"):
            await LibraryRepository(real_hass).async_load()
    assert await LibraryRepository(real_hass).async_load() == initial


@pytest.mark.parametrize(
    "contents",
    [
        "{invalid",
        "{}",
        '{"version": 3, "data": {}}',
        '{"version": 2, "minor_version": 2, "data": {}}',
        '{"version": 1, "minor_version": 2, "data": {}}',
        '{"version": true, "data": {}}',
        '{"version": 2, "key": "other.library", "data": {}}',
        '{"version": 2, "extra": "keep", "data": {}}',
        '{"version": 1, "data": {"revision": -1, "default_profile": {}}}',
    ],
)
async def test_invalid_store_is_not_replaced(
    real_hass: HomeAssistant, tmp_path: Path, contents: str
) -> None:
    """Bad or newer storage must not be interpreted as a fresh library."""
    directory = tmp_path / ".storage"
    directory.mkdir(exist_ok=True)
    path = directory / STORAGE_KEY
    path.write_text(contents, encoding="utf-8")

    with pytest.raises(HomeAssistantError):
        await LibraryRepository(real_hass).async_load()
    assert path.read_text(encoding="utf-8") == contents
