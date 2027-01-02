"""Tests for CineTrack's Home Assistant interfaces."""

import asyncio
from datetime import UTC, datetime
from unittest.mock import AsyncMock, patch
from uuid import uuid4

import pytest
from homeassistant.auth.const import GROUP_ID_USER
from homeassistant.auth.models import User
from homeassistant.core import Context, HomeAssistant
from homeassistant.exceptions import ServiceValidationError, Unauthorized
from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util
from pytest_homeassistant.common import (
    MockConfigEntry,
    async_fire_time_changed,
)

from custom_components.cinetrack.const import (
    CONF_JELLYSEERR_API_KEY,
    CONF_JELLYSEERR_URL,
    CONF_SUBSCRIPTION_PROVIDER_IDS,
    CONF_TMDB_API_KEY,
    CONF_WATCH_REGION,
    DOMAIN,
)
from custom_components.cinetrack.jellyseerr import (
    JellyseerrNotFoundError,
    JellyseerrRequest,
    JellyseerrSearchResult,
    JellyseerrTitleStatus,
    RemoteLibraryStatus,
    RemoteRequestStatus,
)
from custom_components.cinetrack.jellyseerr_runtime import (
    set_request_service,
)
from custom_components.cinetrack.metadata import (
    MetadataRateLimitError,
    ProviderAvailability,
    WatchProvider,
)
from custom_components.cinetrack.models import ExternalIdentifier, MediaType
from custom_components.cinetrack.provider_runtime import get_provider
from custom_components.cinetrack.storage import StorageError
from custom_components.cinetrack.tracking import TrackingService


@pytest.fixture
async def entry(hass: HomeAssistant, hass_admin_user: User) -> MockConfigEntry:
    hass_admin_user.is_owner = True
    entry = MockConfigEntry(domain=DOMAIN, data={CONF_TMDB_API_KEY: "private-key"})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def send(ws, command: str, **fields):
    await ws.send_json_auto_id({"type": f"cinetrack/v1/{command}", **fields})
    return await ws.receive_json()


async def test_letterboxd_preview_and_import_websocket(hass, hass_ws_client, entry):
    ws = await hass_ws_client()
    overview = (await send(ws, "overview", config_entry_id=entry.entry_id))["result"]
    profile = overview["profile"]["id"]
    common = {"config_entry_id": entry.entry_id, "profile_id": profile}
    csv = (
        "Date,Name,Year,Letterboxd URI,Rating,Rewatch,Tags,Watched Date\n"
        "2025-03-01,Film,1999,https://boxd.it/abc,4.5,,,2025-02-28\n"
    )
    initial = await send(ws, "letterboxd/preview", **common, csv=csv)
    assert initial["success"]
    assert initial["result"]["rows"][0]["rating"] == 9
    assert (await entry.runtime_data.async_load()).viewings == ()
    result = await send(
        ws,
        "letterboxd/import",
        **common,
        csv=csv,
        expected_revision=initial["result"]["revision"],
        selections=[{"index": 0, "media_id": "new"}],
    )
    assert result["success"]
    assert result["result"]["count"] == 1
    history = await send(ws, "history/detailed", **common)
    assert history["result"]["items"][0]["viewing"]["diary_date"] == "2025-02-28"
    assert history["result"]["items"][0]["viewing"]["diary_rating"] == 9
    duplicate = await send(
        ws,
        "letterboxd/import",
        **common,
        csv=csv,
        expected_revision=result["result"]["revision"],
        selections=[{"index": 0, "media_id": "new"}],
    )
    assert not duplicate["success"]
    assert duplicate["error"]["code"] == "invalid_format"


async def test_personal_rating_websocket_half_points(
    hass, hass_ws_client, hass_admin_user, entry
):
    ws = await hass_ws_client()
    overview = (await send(ws, "overview", config_entry_id=entry.entry_id))["result"]
    common = {
        "config_entry_id": entry.entry_id,
        "profile_id": overview["profile"]["id"],
    }
    media = await send(
        ws,
        "media/create",
        **common,
        expected_revision=0,
        title="Film",
        media_type="movie",
    )
    media_id = media["result"]["value"]["id"]
    for invalid in [True, None, 0.5, 8.25, 10.5, "8.5"]:
        result = await send(
            ws,
            "rating/set",
            **common,
            media_id=media_id,
            expected_revision=1,
            value=invalid,
        )
        assert not result["success"]
    result = await send(
        ws, "rating/set", **common, media_id=media_id, expected_revision=1, value=8.5
    )
    assert result["success"]
    details = await send(ws, "details", **common, media_id=media_id)
    assert details["result"]["rating"]["value"] == 8.5
    await hass.services.async_call(
        DOMAIN,
        "update_rating",
        {**common, "media_id": media_id, "expected_revision": 2, "value": 9.5},
        context=Context(user_id=hass_admin_user.id),
        blocking=True,
    )
    details = await send(ws, "details", **common, media_id=media_id)
    assert details["result"]["rating"]["value"] == 9.5
    await send(ws, "rating/remove", **common, media_id=media_id, expected_revision=3)
    details = await send(ws, "details", **common, media_id=media_id)
    assert details["result"]["rating"] is None
    await ws.close()
    await hass.async_block_till_done()


async def test_metadata_interfaces_keep_personal_data_separate(
    hass, hass_ws_client, hass_admin_user, entry
) -> None:
    ws = await hass_ws_client()
    overview = (await send(ws, "overview", config_entry_id=entry.entry_id))["result"]
    profile = overview["profile"]["id"]
    common = {"config_entry_id": entry.entry_id, "profile_id": profile}
    payload = {"id": 42, "title": "Remote", "overview": "Summary"}
    with patch(
        "custom_components.cinetrack.tmdb.TMDBClient._request",
        new_callable=AsyncMock,
        return_value={"page": 1, "total_pages": 1, "results": [payload]},
    ) as request:
        response = await send(
            ws,
            "metadata/search",
            config_entry_id=entry.entry_id,
            media_type="movie",
            query="Remote",
        )
        reference = response["result"]["metadata"]["items"][0]["reference"]
        assert reference["external_id"] == {"namespace": "tmdb", "value": "42"}
        assert "private-key" not in str(response)
        assert request.await_count == 1
    result = await send(
        ws,
        "media/create",
        **common,
        expected_revision=0,
        title="Local",
        media_type="movie",
        external_ids=[reference["external_id"]],
    )
    assert result["success"]
    media_id = result["result"]["value"]["id"]
    assert media_id != "42"
    await send(
        ws, "rating/set", **common, expected_revision=1, media_id=media_id, value=8
    )
    with patch(
        "custom_components.cinetrack.tmdb.TMDBClient._request",
        new_callable=AsyncMock,
        return_value=payload,
    ) as request:
        fields = {
            "config_entry_id": entry.entry_id,
            "media_type": "movie",
            "external_id": "42",
        }
        assert (await send(ws, "metadata/details", **fields))["success"]
        assert (await send(ws, "metadata/details", **fields))["success"]
        assert request.await_count == 1
        await hass.services.async_call(
            DOMAIN,
            "refresh_metadata",
            fields,
            context=Context(user_id=hass_admin_user.id),
            blocking=True,
        )
        assert request.await_count == 2
    details = await send(ws, "details", **common, media_id=media_id)
    assert details["result"]["rating"]["value"] == 8
    assert details["result"]["revision"] == 2
    with patch.object(
        get_provider(hass, entry.entry_id),
        "async_genres",
        side_effect=MetadataRateLimitError("private-key"),
    ):
        failure = await send(
            ws, "metadata/genres", config_entry_id=entry.entry_id, media_type="tv"
        )
    assert failure["error"]["code"] == "rate_limited"
    assert "private-key" not in str(failure)


async def test_tv_metadata_serializes_season_episode_counts(
    hass, hass_ws_client, entry
) -> None:
    ws = await hass_ws_client()
    with patch(
        "custom_components.cinetrack.tmdb.TMDBClient._request",
        new_callable=AsyncMock,
        return_value={
            "id": 42,
            "name": "Series",
            "seasons": [{"season_number": 1, "episode_count": 8}],
        },
    ):
        response = await send(
            ws,
            "metadata/details",
            config_entry_id=entry.entry_id,
            media_type="tv",
            external_id="42",
        )
    assert response["result"]["metadata"]["seasons"] == [
        {"season_number": 1, "episode_count": 8}
    ]


async def test_availability_websocket_uses_region_and_subscription_preferences(
    hass, hass_ws_client, entry
) -> None:
    hass.config_entries.async_update_entry(
        entry,
        options={
            CONF_WATCH_REGION: "NL",
            CONF_SUBSCRIPTION_PROVIDER_IDS: ["8"],
        },
    )
    provider = get_provider(hass, entry.entry_id)
    availability = ProviderAvailability(
        region="NL",
        fetched_at=datetime(2026, 12, 1, tzinfo=UTC),
        link="https://www.themoviedb.org/movie/42/watch?locale=NL",
        providers=(
            WatchProvider(8, "Subscription", "/stream.jpg", ("subscription",)),
            WatchProvider(2, "Store", None, ("rent", "buy")),
        ),
    )
    with patch.object(
        provider,
        "async_get_availability",
        new_callable=AsyncMock,
        return_value=availability,
    ) as fetch:
        ws = await hass_ws_client()
        response = await send(
            ws,
            "metadata/availability",
            config_entry_id=entry.entry_id,
            media_type="movie",
            external_id="42",
        )

    assert response["success"]
    result = response["result"]["availability"]
    assert result["region"] == "NL"
    assert [item["included_in_subscription"] for item in result["providers"]] == [
        True,
        False,
    ]
    fetch.assert_awaited_once_with(MediaType.MOVIE, "42", "NL", refresh=False)
    invalid_override = await send(
        ws,
        "metadata/availability",
        config_entry_id=entry.entry_id,
        media_type="movie",
        external_id="42",
        region="US",
    )
    assert not invalid_override["success"]
    assert invalid_override["error"]["code"] == "invalid_format"


async def test_jellyseerr_websocket_search_status_and_request_workflow(
    hass, hass_ws_client, entry
) -> None:
    hass.config_entries.async_update_entry(
        entry,
        data={
            **entry.data,
            CONF_JELLYSEERR_URL: "https://media.example",
            CONF_JELLYSEERR_API_KEY: "private-jelly-key",
        },
    )
    set_request_service(
        hass,
        entry.entry_id,
        entry.runtime_data,
        "https://media.example",
        "private-jelly-key",
    )
    ws = await hass_ws_client()
    overview = (await send(ws, "overview", config_entry_id=entry.entry_id))["result"]
    profile_id = overview["profile"]["id"]
    item = JellyseerrSearchResult(
        MediaType.MOVIE,
        "42",
        "Film",
        "Summary",
        "2025-01-02",
        "/poster.jpg",
        RemoteLibraryStatus.NOT_FOUND,
        None,
    )
    with patch(
        "custom_components.cinetrack.jellyseerr.JellyseerrClient.async_search",
        new_callable=AsyncMock,
        return_value=(item,),
    ):
        search = await send(
            ws, "jellyseerr/search", config_entry_id=entry.entry_id, query="Film"
        )
    assert search["success"]
    assert search["result"]["items"][0]["external_id"] == "42"
    assert "private-jelly-key" not in str(search)

    media = await TrackingService(entry.runtime_data).async_create_media(
        MediaType.MOVIE,
        "Film",
        external_ids=(ExternalIdentifier("tmdb", "42"),),
        expected_revision=0,
    )
    with (
        patch(
            "custom_components.cinetrack.jellyseerr.JellyseerrClient.async_get_title_status",
            new_callable=AsyncMock,
            return_value=JellyseerrTitleStatus(
                MediaType.MOVIE, "42", RemoteLibraryStatus.NOT_FOUND, None
            ),
        ),
        patch(
            "custom_components.cinetrack.jellyseerr.JellyseerrClient.async_create_request",
            new_callable=AsyncMock,
            return_value=JellyseerrRequest(
                "81",
                RemoteRequestStatus.PENDING,
                RemoteLibraryStatus.UNKNOWN,
                None,
                None,
            ),
        ) as create,
    ):
        created = await send(
            ws,
            "request/create",
            config_entry_id=entry.entry_id,
            profile_id=profile_id,
            expected_revision=media.revision,
            media_id=media.value.id,
        )
    assert created["success"]
    assert created["result"]["value"]["status"] == "pending"
    assert create.await_count == 1
    with patch(
        "custom_components.cinetrack.jellyseerr.JellyseerrClient.async_get_title_status",
        new_callable=AsyncMock,
        return_value=JellyseerrTitleStatus(
            MediaType.MOVIE,
            "42",
            RemoteLibraryStatus.NOT_FOUND,
            None,
        ),
    ):
        status = await send(
            ws,
            "jellyseerr/status",
            config_entry_id=entry.entry_id,
            profile_id=profile_id,
            media_type="movie",
            external_id="42",
        )
    assert status["success"]
    assert status["result"]["status"]["local_request_status"] == "pending"

    requests = await send(
        ws, "requests", config_entry_id=entry.entry_id, profile_id=profile_id
    )
    assert requests["success"]
    assert requests["result"]["items"][0]["media"]["id"] == media.value.id
    assert "provider_instance" not in requests["result"]["items"][0]["request"]
    with (
        patch(
            "custom_components.cinetrack.jellyseerr.JellyseerrClient.async_get_title_status",
            new_callable=AsyncMock,
            return_value=JellyseerrTitleStatus(
                MediaType.MOVIE, "42", RemoteLibraryStatus.NOT_FOUND, None
            ),
        ),
        patch(
            "custom_components.cinetrack.jellyseerr.JellyseerrClient.async_get_request",
            new_callable=AsyncMock,
            side_effect=JellyseerrNotFoundError("missing"),
        ),
    ):
        refreshed = await send(
            ws,
            "requests/refresh",
            config_entry_id=entry.entry_id,
            profile_id=profile_id,
            request_id=requests["result"]["items"][0]["request"]["id"],
        )
    assert refreshed["success"]
    assert refreshed["result"]["removed"] is True
    assert refreshed["result"]["value"]["external_request_id"] == "81"
    with (
        patch(
            "custom_components.cinetrack.jellyseerr.JellyseerrClient.async_get_title_status",
            new_callable=AsyncMock,
            return_value=JellyseerrTitleStatus(
                MediaType.MOVIE, "42", RemoteLibraryStatus.NOT_FOUND, None, True
            ),
        ),
        patch(
            "custom_components.cinetrack.jellyseerr.JellyseerrClient.async_create_request",
            new_callable=AsyncMock,
            return_value=JellyseerrRequest(
                "82",
                RemoteRequestStatus.PENDING,
                RemoteLibraryStatus.UNKNOWN,
                None,
                None,
            ),
        ),
    ):
        created_again = await send(
            ws,
            "request/create",
            config_entry_id=entry.entry_id,
            profile_id=profile_id,
            expected_revision=refreshed["result"]["revision"],
            media_id=media.value.id,
        )
    with patch(
        "custom_components.cinetrack.jellyseerr.JellyseerrClient.async_delete_request",
        new_callable=AsyncMock,
    ) as delete:
        removed = await send(
            ws,
            "requests/remove",
            config_entry_id=entry.entry_id,
            profile_id=profile_id,
            expected_revision=created_again["result"]["revision"],
            request_id=created_again["result"]["value"]["id"],
        )
    assert removed["success"]
    assert removed["result"]["removed"] is True
    delete.assert_awaited_once_with("82")
    assert (await entry.runtime_data.async_load()).media == (media.value,)
    invalid = await send(
        ws,
        "request/create",
        config_entry_id=entry.entry_id,
        profile_id=profile_id,
        expected_revision=created["result"]["revision"],
        media_id="not-a-uuid",
    )
    assert not invalid["success"]
    assert invalid["error"]["code"] == "invalid_format"


async def test_jellyseerr_endpoints_report_unconfigured_without_secrets(
    hass, hass_ws_client, entry
) -> None:
    ws = await hass_ws_client()
    search = await send(
        ws, "jellyseerr/search", config_entry_id=entry.entry_id, query="Film"
    )
    assert search["success"]
    assert search["result"] == {"configured": False, "items": []}


async def test_websocket_tracking_and_validation(hass, hass_ws_client, entry) -> None:
    ws = await hass_ws_client()
    response = await send(ws, "overview", config_entry_id=entry.entry_id)
    assert response["success"]
    profile = response["result"]["profile"]["id"]
    common = {"config_entry_id": entry.entry_id, "profile_id": profile}
    response = await send(
        ws,
        "media/create",
        **common,
        expected_revision=0,
        title="Series",
        media_type="tv",
    )
    assert response["success"]
    media = response["result"]["value"]["id"]
    assert response["result"]["revision"] == 1
    response = await send(
        ws, "library/add", **common, media_id=media, expected_revision=1
    )
    assert response["success"] and response["result"]["changed"]
    response = await send(
        ws, "watchlist/add", **common, media_id=media, expected_revision=2
    )
    assert response["success"]
    response = await send(ws, "search", **common, query="SER")
    assert [item["id"] for item in response["result"]["items"]] == [media]
    for query in ("library", "watchlist"):
        assert (await send(ws, query, **common))["result"]["items"][0]["id"] == media
    response = await send(
        ws,
        "viewing/record",
        **common,
        expected_revision=3,
        media_id=media,
        watched_at="2025-01-02T00:00:00+00:00",
        season=1,
        episode=2,
        notes="private note",
    )
    viewing = response["result"]["value"]["id"]
    assert response["success"]
    response = await send(
        ws,
        "viewing/update",
        **common,
        expected_revision=4,
        viewing_id=viewing,
        watched_at="2025-01-03T00:00:00+00:00",
    )
    assert response["result"]["value"]["notes"] == "private note"
    response = await send(
        ws, "rating/set", **common, expected_revision=5, media_id=media, value=8
    )
    assert response["success"]
    assert (
        await send(
            ws, "rating/update", **common, expected_revision=6, media_id=media, value=9
        )
    )["success"]
    assert (
        await send(
            ws,
            "progress/set",
            **common,
            expected_revision=7,
            media_id=media,
            season=1,
            episode=3,
        )
    )["success"]
    details = await send(ws, "details", **common, media_id=media)
    assert details["result"]["rating"]["value"] == 9
    assert details["result"]["progress"]["episode"] == 3
    assert len((await send(ws, "history", **common))["result"]["items"]) == 1
    assert (
        await send(
            ws, "viewing/remove", **common, viewing_id=viewing, expected_revision=8
        )
    )["success"]
    assert (
        await send(
            ws,
            "collection/remove",
            **common,
            media_id=media,
            kind="library",
            expected_revision=9,
        )
    )["success"]
    assert len((await send(ws, "library", **common))["result"]["items"]) == 0

    conflict = await send(
        ws, "watchlist/add", **common, media_id=media, expected_revision=0
    )
    assert conflict["error"]["code"] == "conflict"
    bad = await send(
        ws, "rating/set", **common, media_id=media, value=True, expected_revision=10
    )
    assert bad["error"]["code"] == "invalid_format"
    bad = await send(
        ws,
        "viewing/record",
        **common,
        media_id=media,
        watched_at="2025-01-01",
        expected_revision=10,
    )
    assert bad["error"]["code"] == "invalid_format"
    missing = await send(ws, "details", **common, media_id=str(uuid4()))
    assert missing["error"]["code"] == "not_found"
    bad_profile = await send(
        ws,
        "media/create",
        config_entry_id=entry.entry_id,
        profile_id=str(uuid4()),
        expected_revision=10,
        title="Bad",
        media_type="movie",
    )
    assert bad_profile["error"]["code"] == "unauthorized"
    assert "private-key" not in str(details)
    with patch.object(
        entry.runtime_data, "async_load", side_effect=StorageError("secret details")
    ):
        failure = await send(ws, "overview", config_entry_id=entry.entry_id)
    assert failure["error"]["code"] == "storage_error"
    assert "secret details" not in str(failure)


async def test_frontend_read_projections_and_external_id_lookup(
    hass, hass_ws_client, entry
) -> None:
    ws = await hass_ws_client()
    overview = (await send(ws, "overview", config_entry_id=entry.entry_id))["result"]
    common = {
        "config_entry_id": entry.entry_id,
        "profile_id": overview["profile"]["id"],
    }
    created = await send(
        ws,
        "media/create",
        **common,
        expected_revision=0,
        title="Catalog film",
        media_type="movie",
        external_ids=[{"namespace": "tmdb", "value": "77"}],
    )
    media_id = created["result"]["value"]["id"]
    await send(ws, "library/add", **common, expected_revision=1, media_id=media_id)
    lookup = await send(
        ws,
        "media/lookup",
        **common,
        media_type="movie",
        namespace="tmdb",
        external_id="77",
    )
    assert lookup["result"]["media"]["id"] == media_id
    assert lookup["result"]["revision"] == 2
    recent = await send(ws, "collection/recent", **common, kind="library")
    assert recent["result"]["items"][0]["media"]["id"] == media_id
    assert recent["result"]["items"][0]["added_at"]
    listing = await send(ws, "media/list", **common)
    assert listing["result"]["items"][0]["id"] == media_id
    assert (await send(ws, "history/detailed", **common))["result"]["items"] == []
    details = await send(ws, "details", **common, media_id=media_id)
    assert details["result"]["in_library"] is True
    assert details["result"]["in_watchlist"] is False
    assert details["result"]["viewings"] == []
    miss = await send(
        ws,
        "media/lookup",
        **common,
        media_type="tv",
        namespace="tmdb",
        external_id="77",
    )
    assert miss["success"] and miss["result"]["media"] is None
    await send(
        ws,
        "viewing/record",
        **common,
        expected_revision=2,
        media_id=media_id,
        watched_at="2025-01-02T00:00:00+00:00",
    )
    await send(
        ws,
        "rating/set",
        **common,
        expected_revision=3,
        media_id=media_id,
        value=8,
    )
    detailed = await send(ws, "history/detailed", **common)
    item = detailed["result"]["items"][0]
    assert item["media"]["id"] == media_id
    assert item["rating"]["value"] == 8
    details = await send(ws, "details", **common, media_id=media_id)
    assert len(details["result"]["viewings"]) == 1


async def test_episode_viewing_does_not_mark_tv_title_watched(
    hass, hass_ws_client, entry
) -> None:
    ws = await hass_ws_client()
    overview = (await send(ws, "overview", config_entry_id=entry.entry_id))["result"]
    common = {
        "config_entry_id": entry.entry_id,
        "profile_id": overview["profile"]["id"],
    }
    created = await send(
        ws,
        "media/create",
        **common,
        expected_revision=0,
        title="Series",
        media_type="tv",
    )
    media_id = created["result"]["value"]["id"]
    await send(
        ws,
        "viewing/record",
        **common,
        expected_revision=1,
        media_id=media_id,
        watched_at="2025-01-02T00:00:00+00:00",
        season=1,
        episode=1,
    )
    result = await send(ws, "overview", config_entry_id=entry.entry_id)
    assert result["result"]["counts"]["watched"] == 0
    assert hass.states.get("sensor.cinetrack_watched_count").state == "0"


async def test_events_sensors_services_and_reload(
    hass, hass_ws_client, hass_admin_user, entry
) -> None:
    ws = await hass_ws_client()
    overview = (await send(ws, "overview", config_entry_id=entry.entry_id))["result"]
    profile = overview["profile"]["id"]
    common = {"config_entry_id": entry.entry_id, "profile_id": profile}
    events = []
    for name in (
        "media_added",
        "collection_removed",
        "media_watched",
        "viewing_recorded",
        "rating_changed",
        "tv_progress_changed",
    ):
        hass.bus.async_listen(f"cinetrack_{name}", events.append)

    response = await send(
        ws,
        "media/create",
        **common,
        expected_revision=0,
        title="Film",
        media_type="movie",
    )
    media = response["result"]["value"]["id"]
    await send(ws, "library/add", **common, expected_revision=1, media_id=media)
    await hass.async_block_till_done()
    before = hass.states.get("sensor.cinetrack_library_count").last_updated
    before_events = len(events)
    duplicate = await send(
        ws, "library/add", **common, expected_revision=2, media_id=media
    )
    await hass.async_block_till_done()
    assert duplicate["result"]["changed"] is False
    assert len(events) == before_events
    assert hass.states.get("sensor.cinetrack_library_count").last_updated == before
    await send(ws, "watchlist/add", **common, expected_revision=2, media_id=media)
    year = datetime.now(UTC).year
    await send(
        ws,
        "movie/watched",
        **common,
        expected_revision=3,
        media_id=media,
        watched_at=f"{year}-06-01T12:00:00+00:00",
    )
    await send(
        ws,
        "viewing/record",
        **common,
        expected_revision=4,
        media_id=media,
        watched_at=f"{year}-07-01T12:00:00+00:00",
        notes="not in event",
    )
    await send(ws, "rating/set", **common, expected_revision=5, media_id=media, value=8)
    await hass.async_block_till_done()
    assert hass.states.get("sensor.cinetrack_library_count").state == "1"
    assert hass.states.get("sensor.cinetrack_watchlist_count").state == "1"
    assert hass.states.get("sensor.cinetrack_watched_count").state == "1"
    assert hass.states.get("sensor.cinetrack_viewings_this_year").state == "2"
    assert "not in event" not in str(events)
    assert {e.event_type for e in events} >= {
        "cinetrack_media_added",
        "cinetrack_media_watched",
        "cinetrack_viewing_recorded",
        "cinetrack_rating_changed",
    }
    assert all(e.data["media_id"] == media for e in events)

    admin = Context(user_id=hass_admin_user.id)
    with pytest.raises(Unauthorized):
        await hass.services.async_call(
            DOMAIN,
            "remove_collection_entry",
            {**common, "media_id": media, "kind": "library", "expected_revision": 6},
            blocking=True,
        )
    await hass.services.async_call(
        DOMAIN,
        "remove_collection_entry",
        {**common, "media_id": media, "kind": "library", "expected_revision": 6},
        context=admin,
        blocking=True,
    )
    await hass.async_block_till_done()
    assert hass.states.get("sensor.cinetrack_library_count").state == "0"
    assert events[-1].event_type == "cinetrack_collection_removed"
    with pytest.raises(ServiceValidationError) as conflict:
        await hass.services.async_call(
            DOMAIN,
            "add_to_library",
            {**common, "media_id": media, "expected_revision": 0},
            context=admin,
            blocking=True,
        )
    assert conflict.value.translation_domain == DOMAIN
    assert conflict.value.translation_key == "revision_changed"
    assert await hass.config_entries.async_unload(entry.entry_id)
    not_loaded = await send(ws, "overview", config_entry_id=entry.entry_id)
    assert not_loaded["error"]["code"] == "not_found"
    assert hass.services.has_service(DOMAIN, "add_to_library")
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(
            DOMAIN,
            "add_to_library",
            {**common, "media_id": media, "expected_revision": 7},
            context=admin,
            blocking=True,
        )
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert hass.states.get("sensor.cinetrack_watched_count").state == "1"
    assert (await send(ws, "overview", config_entry_id=entry.entry_id))["result"][
        "revision"
    ] == 7


async def test_users_have_independent_profiles_and_history(
    hass: HomeAssistant,
    hass_ws_client,
    hass_read_only_access_token: str,
    hass_read_only_user: User,
    entry: MockConfigEntry,
) -> None:
    hass_read_only_user.groups = [await hass.auth.async_get_group(GROUP_ID_USER)]
    admin_ws = await hass_ws_client()
    user_ws = await hass_ws_client(access_token=hass_read_only_access_token)
    admin = (await send(admin_ws, "overview", config_entry_id=entry.entry_id))["result"]
    user = (await send(user_ws, "overview", config_entry_id=entry.entry_id))["result"]
    assert admin["role"] == "admin"
    assert user["role"] == "user"
    assert admin["profile"]["id"] != user["profile"]["id"]
    admin_common = {
        "config_entry_id": entry.entry_id,
        "profile_id": admin["profile"]["id"],
    }
    user_common = {
        "config_entry_id": entry.entry_id,
        "profile_id": user["profile"]["id"],
    }
    created = await send(
        admin_ws,
        "media/create",
        **admin_common,
        expected_revision=user["revision"],
        title="Film",
        media_type="movie",
    )
    movie = created["result"]["value"]["id"]
    spoofed = await send(user_ws, "history", **admin_common)
    assert spoofed["error"]["code"] == "unauthorized"
    watched = await send(
        user_ws,
        "movie/watched",
        **user_common,
        media_id=movie,
        expected_revision=created["result"]["revision"],
        watched_at="2025-01-02T00:00:00+00:00",
    )
    assert watched["success"]
    assert (await send(admin_ws, "history", **admin_common))["result"]["items"] == []
    assert len((await send(user_ws, "history", **user_common))["result"]["items"]) == 1
    denied = await send(
        user_ws,
        "request/create",
        **user_common,
        media_id=movie,
        expected_revision=watched["result"]["revision"],
    )
    assert denied["error"]["code"] == "unauthorized"


async def test_personal_sensors_are_registered_disabled(
    hass: HomeAssistant, hass_admin_user: User, entry: MockConfigEntry
) -> None:
    registry = er.async_get(hass)
    entries = er.async_entries_for_config_entry(registry, entry.entry_id)
    sensors = {
        item.unique_id: item
        for item in entries
        if item.unique_id.startswith(f"{entry.entry_id}_{hass_admin_user.id}_")
    }
    assert len(sensors) == 4
    for item in sensors.values():
        assert item.disabled_by is er.RegistryEntryDisabler.INTEGRATION
        assert hass_admin_user.id in item.entity_id


async def test_concurrent_websocket_mutations_conflict(
    hass, hass_ws_client, entry
) -> None:
    first, second = await hass_ws_client(), await hass_ws_client()
    overview = (await send(first, "overview", config_entry_id=entry.entry_id))["result"]
    fields = {
        "type": "cinetrack/v1/media/create",
        "config_entry_id": entry.entry_id,
        "profile_id": overview["profile"]["id"],
        "expected_revision": 0,
        "title": "Film",
        "media_type": "movie",
    }
    await asyncio.gather(
        first.send_json_auto_id(dict(fields)), second.send_json_auto_id(dict(fields))
    )
    replies = await asyncio.gather(first.receive_json(), second.receive_json())
    assert sum(reply["success"] for reply in replies) == 1
    assert (
        next(reply for reply in replies if not reply["success"])["error"]["code"]
        == "conflict"
    )
    assert (await entry.runtime_data.async_load()).revision == 1


async def test_progress_events_and_noop_sensors(hass, hass_ws_client, entry) -> None:
    ws = await hass_ws_client()
    overview = (await send(ws, "overview", config_entry_id=entry.entry_id))["result"]
    common = {
        "config_entry_id": entry.entry_id,
        "profile_id": overview["profile"]["id"],
    }
    events = []
    hass.bus.async_listen("cinetrack_tv_progress_changed", events.append)
    media = (
        await send(
            ws,
            "media/create",
            **common,
            expected_revision=0,
            title="Series",
            media_type="tv",
        )
    )["result"]["value"]["id"]
    await send(
        ws,
        "progress/set",
        **common,
        expected_revision=1,
        media_id=media,
        season=0,
        episode=1,
    )
    result = await send(
        ws,
        "progress/set",
        **common,
        expected_revision=2,
        media_id=media,
        season=0,
        episode=1,
    )
    await hass.async_block_till_done()
    assert result["result"]["changed"] is False
    assert len(events) == 1
    assert events[0].data == {"profile_id": common["profile_id"], "media_id": media}
    assert hass.states.get("sensor.cinetrack_watched_count").state == "0"


async def test_repository_failure_makes_sensors_unavailable(
    hass, hass_ws_client, entry
) -> None:
    ws = await hass_ws_client()
    overview = (await send(ws, "overview", config_entry_id=entry.entry_id))["result"]
    events = []
    hass.bus.async_listen("cinetrack_media_added", events.append)
    with patch.object(
        entry.runtime_data._store, "async_save", side_effect=StorageError("failed")
    ):
        failure = await send(
            ws,
            "media/create",
            config_entry_id=entry.entry_id,
            profile_id=overview["profile"]["id"],
            expected_revision=0,
            title="Film",
            media_type="movie",
        )
    assert failure["error"]["code"] == "storage_error"
    await hass.async_block_till_done()
    assert not events
    assert hass.states.get("sensor.cinetrack_library_count").state == "unavailable"


async def test_service_response_and_unloaded_repository(
    hass, hass_admin_user, entry
) -> None:
    repository = entry.runtime_data
    profile = (
        await repository.async_profile_for_user(
            hass_admin_user.id, hass_admin_user.name or "Admin"
        )
    ).id
    revision = (await repository.async_load()).revision
    response = await hass.services.async_call(
        DOMAIN,
        "add_media",
        {
            "config_entry_id": entry.entry_id,
            "profile_id": profile,
            "expected_revision": revision,
            "title": "Film",
            "media_type": "movie",
        },
        context=Context(user_id=hass_admin_user.id),
        blocking=True,
        return_response=True,
    )
    assert response["revision"] == revision + 1
    assert response["value"]["title"] == "Film"
    assert await hass.config_entries.async_unload(entry.entry_id)
    with pytest.raises(StorageError, match="reload"):
        await repository.async_load()
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(
            DOMAIN,
            "add_media",
            {
                "config_entry_id": entry.entry_id,
                "profile_id": profile,
                "expected_revision": revision + 1,
                "title": "Film",
                "media_type": "movie",
            },
            context=Context(user_id=hass_admin_user.id),
            blocking=True,
        )


async def test_yearly_sensor_rollover(hass, freezer, request) -> None:
    freezer.move_to("2025-12-31T12:00:00+00:00")
    hass.config.time_zone = "UTC"
    previous_zone = dt_util.get_default_time_zone()
    request.addfinalizer(lambda: dt_util.set_default_time_zone(previous_zone))
    dt_util.set_default_time_zone(UTC)
    entry = MockConfigEntry(domain=DOMAIN, data={CONF_TMDB_API_KEY: "test-key"})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    profile = await entry.runtime_data.async_profile_for_user("viewer", "Viewer")
    revision = (await entry.runtime_data.async_load()).revision
    tracking = TrackingService(entry.runtime_data)
    media = await tracking.async_create_media(
        MediaType.MOVIE, "Film", expected_revision=revision
    )
    await tracking.async_record_viewing(
        profile.id,
        media.value.id,
        datetime(2025, 12, 31, 12, tzinfo=UTC),
        expected_revision=media.revision,
    )
    await hass.async_block_till_done()
    assert hass.states.get("sensor.cinetrack_viewings_this_year").state == "1"
    freezer.move_to("2026-01-01T00:00:01+00:00")
    async_fire_time_changed(hass, datetime(2026, 1, 1, 0, 0, 1, tzinfo=UTC))
    await hass.async_block_till_done()
    assert hass.states.get("sensor.cinetrack_viewings_this_year").state == "0"
