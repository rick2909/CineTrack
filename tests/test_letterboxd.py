"""Letterboxd diary import and local data safety."""

from datetime import UTC, datetime
from zoneinfo import ZoneInfo

import pytest

from custom_components.cinetrack.letterboxd import commit, parse_diary, preview
from custom_components.cinetrack.models import MediaType
from custom_components.cinetrack.storage import LibraryRepository, RevisionConflict
from custom_components.cinetrack.tracking import TrackingService

CSV = (
    "Date,Name,Year,Letterboxd URI,Rating,Rewatch,Tags,Watched Date\n"
    '2025-03-01,"Film, One",1999,https://boxd.it/abc,4.5,,,"2025-02-28"\n'
    '2025-04-01,"Film, One",1999,https://boxd.it/abc,3,Yes,,2025-03-31\n'
)
ZONE = ZoneInfo("Europe/Amsterdam")


def test_parse_diary_preserves_date_rating_and_quoted_title():
    rows = parse_diary("\ufeff" + CSV)
    assert rows[0].title == "Film, One"
    assert rows[0].watched_date == "2025-02-28"
    assert rows[0].rating == 9
    assert rows[0].url == "https://boxd.it/abc"
    assert rows[1].rating == 6


@pytest.mark.parametrize(
    "contents",
    [
        "Name,Year\nFilm,2000\n",
        "Name,Year,Watched Date,Rating\nFilm,2000,2025-02-30,4\n",
        "Name,Year,Watched Date,Rating\nFilm,2000,2025-01-01,3.2\n",
        "Name,Year,Watched Date,Letterboxd URI\nFilm,2000,2025-01-01,https://evil.example/film/x\n",
        'Name,Year,Watched Date\n"unterminated,2000,2025-01-01\n',
        "Name,Name,Year,Watched Date\nFilm,Film,2000,2025-01-01\n",
    ],
)
def test_rejects_malformed_diary(contents):
    with pytest.raises(ValueError):
        parse_diary(contents)


async def test_preview_commit_preserves_ratings_and_dates_without_overwrite(
    hass, hass_owner_user
):
    repo = LibraryRepository(hass)
    profile = (await repo.async_load()).profiles[0].id
    tracking = TrackingService(repo)
    media = await tracking.async_create_media(
        MediaType.MOVIE, "Film, One", expected_revision=0
    )
    await tracking.async_set_rating(profile, media.value.id, 2, expected_revision=1)
    rows = parse_diary(CSV)
    snapshot = await repo.async_load()
    before = preview(snapshot, profile, rows, ZONE)
    assert before[0]["candidates"][0]["id"] == media.value.id
    assert not before[0]["candidates"][0]["duplicate"]
    assert len(snapshot.viewings) == 0

    result = await commit(
        repo, profile, rows, {0: media.value.id, 1: media.value.id}, ZONE, 2
    )
    assert result.value == 2
    reloaded = await LibraryRepository(hass).async_load()
    assert reloaded.ratings[0].value == 2
    assert [v.diary_rating for v in reloaded.viewings] == [9, 6]
    assert [v.diary_date for v in reloaded.viewings] == ["2025-02-28", "2025-03-31"]
    assert reloaded.viewings[0].watched_at == datetime(2025, 2, 28, 11, tzinfo=UTC)
    assert preview(reloaded, profile, rows, ZONE)[0]["candidates"][0]["duplicate"]
    with pytest.raises(ValueError, match="already exists"):
        await commit(repo, profile, rows, {0: media.value.id}, ZONE, result.revision)
    assert (await repo.async_load()).revision == result.revision
    with pytest.raises(RevisionConflict):
        await commit(repo, profile, rows, {0: media.value.id}, ZONE, 2)


async def test_create_new_movie_and_detect_duplicates_in_same_batch(
    hass, hass_owner_user
):
    repo = LibraryRepository(hass)
    profile = (await repo.async_load()).profiles[0].id
    rows = parse_diary(CSV)
    with pytest.raises(ValueError, match="already exists"):
        await commit(repo, profile, (rows[0], rows[0]), {0: "new", 1: "new"}, ZONE, 0)
    assert (await repo.async_load()).revision == 0
    result = await commit(repo, profile, rows, {0: "new", 1: "new"}, ZONE, 0)
    library = await repo.async_load()
    assert len(library.media) == 1
    assert {v.media_id for v in library.viewings} == {library.media[0].id}
    with pytest.raises(ValueError, match="existing matching"):
        await commit(repo, profile, rows, {0: "new"}, ZONE, result.revision)
    duplicated = (rows[0], rows[0])
    repo2 = LibraryRepository(hass)
    await repo2.async_load()
    with pytest.raises(ValueError, match="existing matching"):
        await commit(
            repo2, profile, duplicated, {0: "new", 1: "new"}, ZONE, result.revision
        )


async def test_existing_viewing_same_local_date_blocks_import(hass, hass_owner_user):
    repo = LibraryRepository(hass)
    profile = (await repo.async_load()).profiles[0].id
    tracking = TrackingService(repo)
    media = await tracking.async_create_media(
        MediaType.MOVIE, "Film, One", expected_revision=0
    )
    await tracking.async_record_viewing(
        profile,
        media.value.id,
        datetime(2025, 2, 27, 23, 30, tzinfo=UTC),
        expected_revision=1,
    )
    rows = parse_diary(CSV)
    assert preview(await repo.async_load(), profile, rows, ZONE)[0]["candidates"][0][
        "duplicate"
    ]
    with pytest.raises(ValueError, match="already exists"):
        await commit(repo, profile, rows, {0: media.value.id}, ZONE, 2)


async def test_matching_uses_prior_year_and_exact_uri_as_hints(hass, hass_owner_user):
    repo = LibraryRepository(hass)
    profile = (await repo.async_load()).profiles[0].id
    tracking = TrackingService(repo)
    media = await tracking.async_create_media(
        MediaType.MOVIE, "Film, One", expected_revision=0
    )
    rows = parse_diary(CSV)
    await commit(repo, profile, rows, {0: media.value.id}, ZONE, 1)
    other_year = parse_diary(
        "Name,Year,Watched Date\n"
        '"Film, One",2001,2025-01-01\n'
        '"Film, One",1999,2025-01-01\n'
    )
    result = preview(await repo.async_load(), profile, other_year, ZONE)
    assert result[0]["candidates"] == []
    assert result[1]["candidates"][0]["id"] == media.value.id
    renamed = parse_diary(
        "Name,Year,Watched Date,Letterboxd URI\n"
        "Alternate title,1999,2025-01-01,https://boxd.it/abc\n"
    )
    assert (
        preview(await repo.async_load(), profile, renamed, ZONE)[0]["candidates"][0][
            "id"
        ]
        == media.value.id
    )
