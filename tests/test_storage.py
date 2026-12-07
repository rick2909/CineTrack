"""Test the local library repository against actual HA Store files."""

import asyncio
import json
from collections.abc import AsyncGenerator
from pathlib import Path
from unittest.mock import AsyncMock, patch

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.loader import DATA_CUSTOM_COMPONENTS
from homeassistant.util.file import WriteError, write_utf8_file_atomic
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_test_home_assistant,
)

from custom_components.cinetrack.const import CONF_TMDB_API_KEY, DOMAIN, STORAGE_KEY
from custom_components.cinetrack.storage import (
    LibraryRepository,
    RevisionConflict,
    StorageError,
)


@pytest.fixture
async def real_hass(tmp_path: Path) -> AsyncGenerator[HomeAssistant]:
    """Use a private temporary config directory and real Store IO."""
    async with async_test_home_assistant(config_dir=str(tmp_path)) as hass:
        try:
            yield hass
        finally:
            await hass.async_stop(force=True)


async def test_storage_persists_revision_and_default_profile(
    real_hass: HomeAssistant, tmp_path: Path
) -> None:
    """A fresh repository reopens the same saved default profile."""
    repository = LibraryRepository(real_hass)
    with patch(
        "homeassistant.helpers.json.write_utf8_file_atomic",
        wraps=write_utf8_file_atomic,
    ) as atomic_writer:
        initial = await repository.async_load()
        updated = await repository.async_set_profile_name("Home", expected_revision=0)
    assert atomic_writer.call_count == 2

    assert initial.revision == 0
    assert updated.revision == 1
    assert updated.default_profile.id == initial.default_profile.id
    assert await LibraryRepository(real_hass).async_load() == updated
    contents = (tmp_path / ".storage" / STORAGE_KEY).read_text(encoding="utf-8")
    assert json.loads(contents)["version"] == 1
    assert "tmdb_api_key" not in contents


async def test_real_store_survives_entry_removal(
    real_hass: HomeAssistant, tmp_path: Path
) -> None:
    """Reinstalling with another entry retains the actual persisted profile."""
    real_hass.data.pop(DATA_CUSTOM_COMPONENTS)
    entry = MockConfigEntry(domain=DOMAIN, data={CONF_TMDB_API_KEY: "first-key"})
    entry.add_to_hass(real_hass)
    with patch(
        "homeassistant.components.http.start_http_server_and_save_config",
        new_callable=AsyncMock,
    ):
        assert await real_hass.config_entries.async_setup(entry.entry_id)
        saved = await entry.runtime_data.async_set_profile_name(
            "Home", expected_revision=0
        )
        await real_hass.config_entries.async_remove(entry.entry_id)

        replacement = MockConfigEntry(
            domain=DOMAIN, data={CONF_TMDB_API_KEY: "second-key"}
        )
        replacement.add_to_hass(real_hass)
        assert await real_hass.config_entries.async_setup(replacement.entry_id)
        assert await replacement.runtime_data.async_load() == saved
        contents = (tmp_path / ".storage" / STORAGE_KEY).read_text(encoding="utf-8")
        assert "first-key" not in contents
        assert "second-key" not in contents
        await real_hass.config_entries.async_unload(replacement.entry_id)


async def test_concurrent_updates_reject_stale_revision(
    real_hass: HomeAssistant,
) -> None:
    """Concurrent edits cannot silently overwrite one another."""
    repository = LibraryRepository(real_hass)
    await repository.async_load()
    outcomes = await asyncio.gather(
        repository.async_set_profile_name("First", expected_revision=0),
        repository.async_set_profile_name("Second", expected_revision=0),
        return_exceptions=True,
    )
    assert sum(isinstance(outcome, RevisionConflict) for outcome in outcomes) == 1
    persisted = await LibraryRepository(real_hass).async_load()
    assert persisted.revision == 1
    assert persisted.default_profile.name in {"First", "Second"}


async def test_write_failure_is_not_reported_as_success(
    real_hass: HomeAssistant,
) -> None:
    """A swallowed Store write error leaves the previous data intact."""
    repository = LibraryRepository(real_hass)
    initial = await repository.async_load()
    with patch(
        "homeassistant.helpers.json.save_json", side_effect=WriteError("disk failure")
    ):
        with pytest.raises(StorageError, match="verified"):
            await repository.async_set_profile_name("Changed", expected_revision=0)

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
        '{"version": 2, "data": {}}',
        '{"version": 1, "minor_version": 2, "data": {}}',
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
