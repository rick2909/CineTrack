"""Tests for independent personal tracking."""

import asyncio
from datetime import UTC, datetime
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch
from zoneinfo import ZoneInfo

import pytest
from homeassistant.core import Context
from homeassistant.exceptions import Unauthorized

from custom_components.cinetrack.api import execute
from custom_components.cinetrack.letterboxd import commit, parse_diary, preview
from custom_components.cinetrack.models import MediaType
from custom_components.cinetrack.sensor import CineTrackSensor, async_setup_entry
from custom_components.cinetrack.storage import LibraryRepository, RevisionConflict
from custom_components.cinetrack.tracking import TrackingService

WATCHED = datetime(2025, 1, 2, tzinfo=UTC)


async def test_initial_profile_belongs_to_home_assistant_owner(hass, hass_owner_user):
    snapshot = await LibraryRepository(hass).async_load()
    assert len(snapshot.profiles) == 1
    assert snapshot.profiles[0].user_id == hass_owner_user.id
    assert snapshot.household_profile.user_id is None


async def test_personal_tracking_and_household_counts(hass):
    repo = LibraryRepository(hass)
    await repo.async_load()
    alice = await repo.async_profile_for_user("alice", "Alice")
    bob = await repo.async_profile_for_user("bob", "Bob")
    service = TrackingService(repo)
    revision = (await repo.async_load()).revision
    movie = await service.async_create_media(
        MediaType.MOVIE, "Film", expected_revision=revision
    )
    show = await service.async_create_media(
        MediaType.TV, "Show", expected_revision=movie.revision
    )
    added = await service.async_add_to_library(
        alice.id, movie.value.id, expected_revision=show.revision
    )
    first = await service.async_mark_movie_watched(
        alice.id, movie.value.id, WATCHED, expected_revision=added.revision
    )
    episode = await service.async_record_viewing(
        bob.id,
        show.value.id,
        WATCHED,
        season=1,
        episode=2,
        expected_revision=first.revision,
    )
    progress = await service.async_set_tv_progress(
        bob.id, show.value.id, 1, 3, expected_revision=episode.revision
    )
    rating = await service.async_set_rating(
        alice.id, movie.value.id, 8, expected_revision=progress.revision
    )
    await service.async_set_rating(
        bob.id, movie.value.id, 4, expected_revision=rating.revision
    )
    assert await service.async_get_library(bob.id) == (movie.value,)
    assert await service.async_get_watched(alice.id) == (movie.value,)
    assert await service.async_get_watched(bob.id) == ()
    assert (await service.async_get_tv_progress(bob.id, show.value.id)).episode == 3
    assert await service.async_get_tv_progress(alice.id, show.value.id) is None
    assert (await service.async_get_rating(alice.id, movie.value.id)).value == 8
    assert (await service.async_get_rating(bob.id, movie.value.id)).value == 4
    with pytest.raises(LookupError):
        await service.async_remove_viewing(
            alice.id,
            episode.value.id,
            expected_revision=(await repo.async_load()).revision,
        )
    snapshot = await repo.async_load()
    household = CineTrackSensor("entry", "watched", snapshot, repo)
    personal = CineTrackSensor(
        "entry",
        "watched_movies",
        snapshot,
        repo,
        SimpleNamespace(id="alice", name="Alice"),
    )
    assert household.native_value == 1
    assert personal.native_value == 1
    assert personal.entity_registry_enabled_default is False
    assert personal.translation_key == "personal_watched_movies"
    assert personal.translation_placeholders == {"user": "Alice"}
    completed = await service.async_record_viewing(
        alice.id, show.value.id, WATCHED, expected_revision=snapshot.revision
    )
    assert show.value in await service.async_get_watched(alice.id)
    assert show.value not in await service.async_get_watched(bob.id)
    rewatch = await service.async_record_viewing(
        bob.id, movie.value.id, WATCHED, expected_revision=completed.revision
    )
    assert rewatch.value.profile_id == bob.id
    assert len(await service.async_get_viewing_history(bob.id)) == 2
    snapshot = await repo.async_load()
    with patch("custom_components.cinetrack.sensor.dt_util.now", return_value=WATCHED):
        annual = CineTrackSensor("entry", "viewings_this_year", snapshot, repo)
    bob_count = CineTrackSensor(
        "entry", "viewings", snapshot, repo, SimpleNamespace(id="bob", name="Bob")
    )
    assert annual.native_value == 4
    assert bob_count.native_value == 2


async def test_household_watched_title_is_unique_but_viewings_are_aggregated(hass):
    repo = LibraryRepository(hass)
    await repo.async_load()
    alice = await repo.async_profile_for_user("alice", "Alice")
    bob = await repo.async_profile_for_user("bob", "Bob")
    service = TrackingService(repo)

    revision = (await repo.async_load()).revision
    movie = await service.async_create_media(
        MediaType.MOVIE, "Shared Film", expected_revision=revision
    )
    alice_viewing = await service.async_record_viewing(
        alice.id,
        movie.value.id,
        datetime(2025, 1, 2, tzinfo=UTC),
        expected_revision=movie.revision,
    )
    await service.async_record_viewing(
        bob.id,
        movie.value.id,
        datetime(2025, 1, 3, tzinfo=UTC),
        expected_revision=alice_viewing.revision,
    )

    snapshot = await repo.async_load()
    household_watched = CineTrackSensor("entry", "watched", snapshot, repo)
    household_viewings = CineTrackSensor("entry", "viewings", snapshot, repo)
    alice_watched = CineTrackSensor(
        "entry",
        "watched_movies",
        snapshot,
        repo,
        SimpleNamespace(id="alice", name="Alice"),
    )
    bob_watched = CineTrackSensor(
        "entry",
        "watched_movies",
        snapshot,
        repo,
        SimpleNamespace(id="bob", name="Bob"),
    )

    assert household_watched.native_value == 1
    assert household_viewings.native_value == 2
    assert alice_watched.native_value == 1
    assert bob_watched.native_value == 1


async def test_household_profile_cannot_own_personal_tracking(hass):
    repo = LibraryRepository(hass)
    household = (await repo.async_load()).household_profile.id
    service = TrackingService(repo)
    movie = await service.async_create_media(
        MediaType.MOVIE, "Film", expected_revision=0
    )
    with pytest.raises(ValueError, match="requires a user profile"):
        await service.async_record_viewing(
            household, movie.value.id, WATCHED, expected_revision=movie.revision
        )


async def test_personal_sensor_registration_and_new_users(hass):
    repo = LibraryRepository(hass)
    await repo.async_load()
    alice = SimpleNamespace(id="alice", name="Alice", system_generated=False)
    bob = SimpleNamespace(id="bob", name="Bob", system_generated=False)
    system = SimpleNamespace(id="system", name="System", system_generated=True)
    entry = SimpleNamespace(
        entry_id="entry", runtime_data=repo, async_on_unload=lambda unsubscribe: None
    )
    entities = []
    with (
        patch.object(
            hass.auth, "async_get_users", new=AsyncMock(return_value=[alice, system])
        ),
        patch.object(hass.auth, "async_get_user", new=AsyncMock(return_value=bob)),
    ):
        await async_setup_entry(hass, entry, lambda added: entities.extend(added))
        assert len(entities) == 8
        assert entities[0].suggested_object_id == "cinetrack_library_count"
        assert entities[4].suggested_object_id == "cinetrack_alice_watched_movies"
        assert entities[4].translation_placeholders == {"user": "Alice"}
        assert entities[4].entity_registry_enabled_default is False
        hass.bus.async_fire("user_added", {"user_id": "bob"})
        await hass.async_block_till_done()
        assert len(entities) == 12
        assert entities[8].suggested_object_id == "cinetrack_bob_watched_movies"


async def test_user_added_during_sensor_setup_is_not_missed_or_duplicated(hass):
    repo = LibraryRepository(hass)
    await repo.async_load()
    user = SimpleNamespace(id="alice", name="Alice", system_generated=False)
    entry = SimpleNamespace(
        entry_id="entry", runtime_data=repo, async_on_unload=lambda unsubscribe: None
    )
    entities = []

    async def get_users():
        hass.bus.async_fire("user_added", {"user_id": user.id})
        await hass.async_block_till_done()
        return [user]

    with (
        patch.object(hass.auth, "async_get_users", new=get_users),
        patch.object(hass.auth, "async_get_user", new=AsyncMock(return_value=user)),
    ):
        await async_setup_entry(hass, entry, lambda added: entities.extend(added))
    assert len(entities) == 8
    assert (
        sum(entity.unique_id == "entry_alice_watched_movies" for entity in entities)
        == 1
    )


async def test_authentication_and_profile_spoofing(hass):
    repo = LibraryRepository(hass)
    await repo.async_load()
    alice = SimpleNamespace(id="alice", name="Alice", is_active=True, is_admin=True)
    bob = SimpleNamespace(id="bob", name="Bob", is_active=True, is_admin=False)
    with (
        patch("custom_components.cinetrack.api.repository_for", return_value=repo),
        patch.object(
            hass.auth, "async_get_user", new=AsyncMock(side_effect=[alice, bob, bob])
        ),
    ):
        admin = await execute(
            hass, "overview", {"config_entry_id": "entry"}, Context(user_id="alice")
        )
        user = await execute(
            hass, "overview", {"config_entry_id": "entry"}, Context(user_id="bob")
        )
        assert admin["role"] == "admin"
        assert user["role"] == "user"
        assert admin["profile"]["id"] != user["profile"]["id"]
        with pytest.raises(Unauthorized):
            await execute(
                hass,
                "history",
                {"config_entry_id": "entry", "profile_id": admin["profile"]["id"]},
                Context(user_id="bob"),
            )


async def test_diary_duplicates_are_personal(hass):
    repo = LibraryRepository(hass)
    await repo.async_load()
    alice = await repo.async_profile_for_user("alice", "Alice")
    bob = await repo.async_profile_for_user("bob", "Bob")
    rows = parse_diary("Name,Year,Watched Date\nFilm,2025,2025-01-02\n")
    first = await commit(
        repo,
        alice.id,
        rows,
        {0: "new"},
        ZoneInfo("UTC"),
        (await repo.async_load()).revision,
    )
    snapshot = await repo.async_load()
    media_id = snapshot.media[0].id
    assert preview(snapshot, alice.id, rows, ZoneInfo("UTC"))[0]["candidates"][0][
        "duplicate"
    ]
    assert not preview(snapshot, bob.id, rows, ZoneInfo("UTC"))[0]["candidates"][0][
        "duplicate"
    ]
    await commit(repo, bob.id, rows, {0: media_id}, ZoneInfo("UTC"), first.revision)
    assert len((await repo.async_load()).viewings) == 2


async def test_concurrent_profile_creation_and_revision_conflict(hass):
    repo = LibraryRepository(hass)
    await repo.async_load()
    profiles = await asyncio.gather(
        repo.async_profile_for_user("alice", "Alice"),
        repo.async_profile_for_user("alice", "Alice"),
        repo.async_profile_for_user("bob", "Bob"),
    )
    assert profiles[0] == profiles[1]
    revision = (await repo.async_load()).revision
    service = TrackingService(repo)
    results = await asyncio.gather(
        service.async_create_media(MediaType.MOVIE, "One", expected_revision=revision),
        service.async_create_media(MediaType.MOVIE, "Two", expected_revision=revision),
        return_exceptions=True,
    )
    assert sum(isinstance(result, RevisionConflict) for result in results) == 1
