"""Tests for provider-independent local tracking operations."""

import asyncio
from datetime import UTC, datetime
from unittest.mock import patch
from uuid import uuid4

import pytest
from homeassistant.core import HomeAssistant

from custom_components.cinetrack.models import ExternalIdentifier, MediaType
from custom_components.cinetrack.storage import LibraryRepository, RevisionConflict
from custom_components.cinetrack.tracking import TrackingService

WATCHED_AT = datetime(2025, 1, 2, 20, tzinfo=UTC)


@pytest.fixture
async def tracking(
    hass: HomeAssistant,
    hass_owner_user,
) -> tuple[TrackingService, LibraryRepository, str]:
    repository = LibraryRepository(hass)
    profile = (await repository.async_load()).profiles[0].id
    return TrackingService(repository), repository, profile


async def test_media_identity_and_external_identifiers(tracking) -> None:
    service, repository, _ = tracking
    result = await service.async_create_media(
        MediaType.MOVIE,
        "A film",
        external_ids=(ExternalIdentifier("example", "123"),),
        expected_revision=0,
    )
    assert result.value.id != "123"
    assert await service.async_get_media(result.value.id) == result.value
    with pytest.raises(ValueError, match="Duplicate external"):
        await service.async_create_media(
            MediaType.MOVIE,
            "Another film",
            external_ids=(ExternalIdentifier("example", "123"),),
            expected_revision=1,
        )
    assert (await repository.async_load()).revision == 1
    tv = await service.async_create_media(
        MediaType.TV,
        "A series",
        external_ids=(ExternalIdentifier("example", "123"),),
        expected_revision=1,
    )
    assert tv.value.id != result.value.id


async def test_memberships_are_independent_and_idempotent(tracking) -> None:
    service, repository, profile = tracking
    media = (
        await service.async_create_media(MediaType.MOVIE, "Film", expected_revision=0)
    ).value
    first = await service.async_add_to_library(profile, media.id, expected_revision=1)
    with patch.object(repository, "_persist", wraps=repository._persist) as persist:
        duplicate = await service.async_add_to_library(
            profile, media.id, expected_revision=2
        )
        assert not duplicate.changed
        assert duplicate.revision == first.revision
        persist.assert_not_called()
    await service.async_add_to_watchlist(profile, media.id, expected_revision=2)
    assert await service.async_get_library(profile) == (media,)
    assert await service.async_get_watchlist(profile) == (media,)
    viewing = await service.async_record_viewing(
        profile, media.id, WATCHED_AT, expected_revision=3
    )
    await service.async_remove_from_library(profile, media.id, expected_revision=4)
    assert await service.async_get_library(profile) == ()
    assert await service.async_get_watchlist(profile) == (media,)
    assert await service.async_get_viewing_history(profile) == (viewing.value,)
    await service.async_remove_from_watchlist(profile, media.id, expected_revision=5)
    missing = await service.async_remove_from_watchlist(
        profile, media.id, expected_revision=6
    )
    assert not missing.changed
    assert missing.revision == 6
    assert await service.async_get_viewing_history(profile) == (viewing.value,)


async def test_viewings_and_watched_classification(tracking) -> None:
    service, repository, profile = tracking
    movie = (
        await service.async_create_media(MediaType.MOVIE, "Film", expected_revision=0)
    ).value
    series = (
        await service.async_create_media(MediaType.TV, "Series", expected_revision=1)
    ).value
    first = await service.async_mark_movie_watched(
        profile, movie.id, WATCHED_AT, expected_revision=2
    )
    same = await service.async_mark_movie_watched(
        profile, movie.id, WATCHED_AT, expected_revision=3
    )
    assert not same.changed and same.value == first.value
    rewatch = await service.async_record_viewing(
        profile, movie.id, WATCHED_AT, expected_revision=3
    )
    tv_viewing = await service.async_record_viewing(
        profile, series.id, WATCHED_AT, season=0, episode=1, expected_revision=4
    )
    assert len({first.value.id, rewatch.value.id, tv_viewing.value.id}) == 3
    updated = await service.async_update_viewing(
        profile, rewatch.value.id, WATCHED_AT, notes="Rewatch", expected_revision=5
    )
    assert updated.value.created_at == rewatch.value.created_at
    assert updated.value.notes == "Rewatch"
    await service.async_remove_viewing(profile, first.value.id, expected_revision=6)
    assert len(await service.async_get_viewing_history(profile)) == 2
    assert await service.async_get_watched(profile) == (movie,)
    assert await service.async_get_unwatched(profile) == (series,)
    await service.async_remove_viewing(
        profile, tv_viewing.value.id, expected_revision=7
    )
    assert await service.async_get_unwatched(profile) == (series,)
    assert (await repository.async_load()).revision == 8
    with pytest.raises(LookupError):
        await service.async_remove_viewing(profile, first.value.id, expected_revision=8)


async def test_rating_independent_of_viewing(tracking) -> None:
    service, _, profile = tracking
    media = (
        await service.async_create_media(MediaType.MOVIE, "Film", expected_revision=0)
    ).value
    rating = await service.async_set_rating(profile, media.id, 7, expected_revision=1)
    same = await service.async_set_rating(profile, media.id, 7, expected_revision=2)
    assert not same.changed and same.value == rating.value
    viewing = await service.async_record_viewing(
        profile, media.id, WATCHED_AT, expected_revision=2
    )
    with pytest.raises(ValueError, match="already exists"):
        await service.async_set_rating(profile, media.id, 9, expected_revision=3)
    updated = await service.async_update_rating(
        profile, media.id, 9, expected_revision=3
    )
    assert updated.value.value == 9
    assert rating.value.value == 7
    await service.async_remove_viewing(profile, viewing.value.id, expected_revision=4)
    assert (await service.async_get_rating(profile, media.id)).value == 9
    assert await service.async_get_viewing_history(profile) == ()
    await service.async_remove_rating(profile, media.id, expected_revision=5)
    assert await service.async_get_rating(profile, media.id) is None


@pytest.mark.parametrize("value", [1, 1.5, 8.5, 10.0])
async def test_personal_rating_accepts_half_points(tracking, value) -> None:
    service, _, profile = tracking
    media = (
        await service.async_create_media(MediaType.MOVIE, "Film", expected_revision=0)
    ).value
    result = await service.async_set_rating(
        profile, media.id, value, expected_revision=1
    )
    assert result.value.value == value


@pytest.mark.parametrize(
    "value", [None, True, 0.5, 10.5, 8.25, "8.5", float("nan"), float("inf")]
)
async def test_personal_rating_rejects_invalid_values(tracking, value) -> None:
    service, _, profile = tracking
    media = (
        await service.async_create_media(MediaType.MOVIE, "Film", expected_revision=0)
    ).value
    with pytest.raises(ValueError, match="half-point"):
        await service.async_set_rating(profile, media.id, value, expected_revision=1)
    assert await service.async_get_rating(profile, media.id) is None


async def test_partial_viewing_updates_preserve_and_clear_fields(tracking) -> None:
    service, repository, profile = tracking
    series = (
        await service.async_create_media(MediaType.TV, "Series", expected_revision=0)
    ).value
    viewing = await service.async_record_viewing(
        profile,
        series.id,
        WATCHED_AT,
        notes="First episode",
        season=1,
        episode=2,
        expected_revision=1,
    )
    updated = await service.async_update_viewing(
        profile, viewing.value.id, WATCHED_AT, notes="Edited", expected_revision=2
    )
    assert (updated.value.season, updated.value.episode) == (1, 2)
    unchanged = await service.async_update_viewing(
        profile, viewing.value.id, WATCHED_AT, expected_revision=3
    )
    assert not unchanged.changed
    cleared = await service.async_update_viewing(
        profile,
        viewing.value.id,
        WATCHED_AT,
        notes=None,
        season=None,
        episode=None,
        expected_revision=3,
    )
    assert (cleared.value.notes, cleared.value.season, cleared.value.episode) == (
        None,
        None,
        None,
    )
    with pytest.raises(ValueError):
        await service.async_update_viewing(
            profile, viewing.value.id, WATCHED_AT, season=1, expected_revision=4
        )
    with pytest.raises(LookupError):
        await service.async_update_viewing(
            str(uuid4()), viewing.value.id, WATCHED_AT, expected_revision=4
        )
    assert await service.async_get_viewing_history(profile) == (cleared.value,)
    assert (await repository.async_load()).revision == 4


async def test_tv_progress_is_not_a_viewing_and_is_validated(tracking) -> None:
    service, repository, profile = tracking
    series = (
        await service.async_create_media(MediaType.TV, "Series", expected_revision=0)
    ).value
    movie = (
        await service.async_create_media(MediaType.MOVIE, "Film", expected_revision=1)
    ).value
    for season, episode in [(-1, 1), (1, 0), (True, 1)]:
        with pytest.raises(ValueError):
            await service.async_set_tv_progress(
                profile, series.id, season, episode, expected_revision=2
            )
    with pytest.raises(ValueError):
        await service.async_set_tv_progress(
            profile, movie.id, 1, 1, expected_revision=2
        )
    saved = await service.async_set_tv_progress(
        profile, series.id, 1, 3, expected_revision=2
    )
    assert await service.async_get_tv_progress(profile, series.id) == saved.value
    assert series in await service.async_get_unwatched(profile)
    duplicate = await service.async_set_tv_progress(
        profile, series.id, 1, 3, expected_revision=3
    )
    assert not duplicate.changed
    await service.async_set_tv_progress(profile, series.id, 0, 1, expected_revision=3)
    assert (await repository.async_load()).revision == 4
    with pytest.raises(ValueError):
        await service.async_record_viewing(
            profile, movie.id, WATCHED_AT, season=1, episode=1, expected_revision=4
        )
    with pytest.raises(ValueError):
        await service.async_record_viewing(
            profile, series.id, WATCHED_AT, season=1, expected_revision=4
        )


async def test_profile_isolation_invalid_input_and_conflicts(tracking) -> None:
    service, repository, profile = tracking
    media = (
        await service.async_create_media(MediaType.MOVIE, "Film", expected_revision=0)
    ).value
    other = str(uuid4())
    with pytest.raises(LookupError):
        await service.async_add_to_watchlist(other, media.id, expected_revision=1)
    with pytest.raises(LookupError):
        await service.async_get_viewing_history(other)
    with pytest.raises(LookupError):
        await service.async_remove_rating(other, media.id, expected_revision=1)
    with pytest.raises(ValueError):
        await service.async_record_viewing(
            profile, media.id, datetime(2025, 1, 1), expected_revision=1
        )
    with pytest.raises(ValueError):
        await service.async_set_rating(profile, media.id, True, expected_revision=1)
    with pytest.raises(ValueError):
        await service.async_create_media(MediaType.MOVIE, " ", expected_revision=1)
    with pytest.raises(LookupError):
        await service.async_add_to_library(profile, str(uuid4()), expected_revision=1)
    results = await asyncio.gather(
        service.async_add_to_library(profile, media.id, expected_revision=1),
        service.async_add_to_watchlist(profile, media.id, expected_revision=1),
        return_exceptions=True,
    )
    assert sum(isinstance(result, RevisionConflict) for result in results) == 1
    assert (await repository.async_load()).revision == 2
