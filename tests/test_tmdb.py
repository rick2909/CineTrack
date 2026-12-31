"""TMDB mapping, failure handling, and cache tests without network access."""

import asyncio
from unittest.mock import AsyncMock, MagicMock, patch

import aiohttp
import pytest

from custom_components.cinetrack.metadata import (
    MetadataAuthenticationError,
    MetadataNotFoundError,
    MetadataPage,
    MetadataRateLimitError,
    MetadataResponseError,
    MetadataUnavailableError,
)
from custom_components.cinetrack.metadata_cache import CachedMetadataProvider
from custom_components.cinetrack.models import MediaType
from custom_components.cinetrack.tmdb import TMDBClient


def client_response(payload, status=200):
    session = MagicMock(spec=aiohttp.ClientSession)
    response = MagicMock()
    response.status = status
    response.json = AsyncMock(return_value=payload)
    session.get.return_value.__aenter__ = AsyncMock(return_value=response)
    session.get.return_value.__aexit__ = AsyncMock(return_value=False)
    return TMDBClient(session, "private-key"), session


@pytest.mark.parametrize(
    "kind,title_key", [(MediaType.MOVIE, "title"), (MediaType.TV, "name")]
)
async def test_search_details_and_genres(kind, title_key):
    item = {"id": 42, title_key: "Title", "poster_path": "/poster.jpg"}
    client, session = client_response({"page": 1, "total_pages": 1, "results": [item]})
    page = await client.async_search(kind, "Title", "en-US", 1)
    assert page.items[0].reference.external_id.value == "42"
    assert page.items[0].poster_path == "/poster.jpg"
    assert session.get.call_args.kwargs["allow_redirects"] is False
    response = await session.get.return_value.__aenter__()
    response.json.return_value = {
        **item,
        "genres": [{"id": 1, "name": "Drama"}],
        "credits": {
            "cast": [{"name": "Actor", "character": "Role"}],
            "crew": [{"name": "Director", "job": "Director"}],
        },
        "recommendations": {"results": [item]},
    }
    details = await client.async_get(kind, "42", "en-US")
    assert details.genres[0].name == "Drama"
    assert details.cast[0].role == "Role"
    assert details.crew[0].role == "Director"
    assert details.recommendations[0].title == "Title"
    assert details.fetched_at.utcoffset() is not None
    response.json.return_value = {"genres": [{"id": 1, "name": "Drama"}]}
    assert (await client.async_genres(kind, "en-US"))[0].name == "Drama"


@pytest.mark.parametrize(
    ("kind", "title_key", "endpoint"),
    [
        (MediaType.MOVIE, "title", "/3/discover/movie"),
        (MediaType.TV, "name", "/3/discover/tv"),
    ],
)
async def test_discover(kind, title_key, endpoint):
    item = {"id": 42, title_key: "Popular title", "poster_path": "/poster.jpg"}
    client, session = client_response({"page": 1, "total_pages": 3, "results": [item]})

    page = await client.async_discover(kind, "en-US", 1)

    assert page.items[0].title == "Popular title"
    assert page.page == 1
    assert page.total_pages == 3
    assert session.get.call_args.args[0].endswith(endpoint)
    assert session.get.call_args.kwargs["params"]["sort_by"] == "popularity.desc"


async def test_discover_cache_coalesces_duplicate_requests():
    client, _ = client_response({"page": 1, "total_pages": 1, "results": []})
    cache = CachedMetadataProvider(client)

    with patch.object(
        client,
        "async_discover",
        new_callable=AsyncMock,
        return_value=MetadataPage((), 1, 1),
    ) as discover:
        first = asyncio.create_task(cache.async_discover(MediaType.MOVIE, "en-US", 1))
        second = asyncio.create_task(cache.async_discover(MediaType.MOVIE, "en-US", 1))
        await asyncio.gather(first, second)

    assert discover.await_count == 1


async def test_optional_fields_and_invalid_response():
    client, session = client_response({"id": 42, "title": "Title"})
    details = await client.async_get(MediaType.MOVIE, "42", "en-US")
    assert details.cast == details.genres == details.recommendations == ()
    response = await session.get.return_value.__aenter__()
    response.json.return_value = {"id": 43, "title": "Other"}
    with pytest.raises(MetadataResponseError):
        await client.async_get(MediaType.MOVIE, "42", "en-US")
    response.json.return_value = {"page": 1, "total_pages": 0, "results": []}
    assert (await client.async_search(MediaType.MOVIE, "none", "en-US", 1)).items == ()
    response.json.return_value = {"page": 1, "results": "bad"}
    with pytest.raises(MetadataResponseError):
        await client.async_search(MediaType.MOVIE, "bad", "en-US", 1)


async def test_tv_details_map_season_episode_counts():
    client, session = client_response(
        {
            "id": 42,
            "name": "Series",
            "seasons": [
                {"season_number": 0, "episode_count": 2},
                {"season_number": 1, "episode_count": 8},
                {"season_number": 2, "episode_count": 0},
            ],
        }
    )
    details = await client.async_get(MediaType.TV, "42", "en-US")
    assert [(s.season_number, s.episode_count) for s in details.seasons] == [
        (0, 2),
        (1, 8),
        (2, 0),
    ]
    response = await session.get.return_value.__aenter__()
    response.json.return_value["seasons"] = [
        {"season_number": True, "episode_count": 8}
    ]
    with pytest.raises(MetadataResponseError):
        await client.async_get(MediaType.TV, "42", "en-US")


@pytest.mark.parametrize(
    ("kind", "endpoint"),
    [
        (MediaType.MOVIE, "/3/movie/42/watch/providers"),
        (MediaType.TV, "/3/tv/42/watch/providers"),
    ],
)
async def test_watch_provider_mapping_is_region_scoped(kind, endpoint):
    payload = {
        "id": 42,
        "results": {
            "NL": {
                "link": "https://www.themoviedb.org/movie/42/watch?locale=NL",
                "flatrate": [
                    {"provider_id": 8, "provider_name": "Stream", "logo_path": "/x.jpg"}
                ],
                "free": [{"provider_id": 9, "provider_name": "Free"}],
                "ads": [{"provider_id": 9, "provider_name": "Free"}],
                "rent": [{"provider_id": 8, "provider_name": "Stream"}],
                "buy": [{"provider_id": 10, "provider_name": "Store"}],
            },
            "US": {"flatrate": [{"provider_id": 11, "provider_name": "US only"}]},
        },
    }
    client, session = client_response(payload)

    result = await client.async_get_availability(kind, "42", "NL")

    assert result.region == "NL"
    assert result.link == payload["results"]["NL"]["link"]
    assert [
        (provider.provider_id, provider.categories) for provider in result.providers
    ] == [
        (9, ("free", "free_with_ads")),
        (10, ("buy",)),
        (8, ("subscription", "rent")),
    ]
    assert session.get.call_args.args[0].endswith(endpoint)


async def test_missing_region_is_a_successful_empty_snapshot():
    client, _ = client_response({"id": 42, "results": {"US": {}}})

    result = await client.async_get_availability(MediaType.MOVIE, "42", "NL")

    assert result.providers == ()
    assert result.link is None


async def test_invalid_watch_link_and_region_are_rejected():
    client, _ = client_response(
        {
            "id": 42,
            "results": {
                "NL": {
                    "link": "https://example.com/watch",
                    "flatrate": [],
                }
            },
        }
    )
    with pytest.raises(MetadataResponseError):
        await client.async_get_availability(MediaType.MOVIE, "42", "NL")
    with pytest.raises(ValueError):
        await client.async_get_availability(MediaType.MOVIE, "42", "NLD")


async def test_watch_provider_options_merge_movie_and_tv_services():
    client, _ = client_response({})
    with patch.object(
        client,
        "_request",
        new_callable=AsyncMock,
        side_effect=[
            {
                "results": [
                    {"provider_id": 8, "provider_name": "Stream"},
                    {"provider_id": 2, "provider_name": "Store"},
                ]
            },
            {
                "results": [
                    {
                        "provider_id": 8,
                        "provider_name": "Stream",
                        "logo_path": "/x.jpg",
                    },
                    {"provider_id": 9, "provider_name": "Other"},
                ]
            },
        ],
    ) as request:
        options = await client.async_watch_provider_options("NL")

    assert [(option.provider_id, option.name) for option in options] == [
        (9, "Other"),
        (2, "Store"),
        (8, "Stream"),
    ]
    assert options[-1].logo_path == "/x.jpg"
    assert {call.args[0] for call in request.await_args_list} == {
        "/watch/providers/movie",
        "/watch/providers/tv",
    }


async def test_key_validation_and_malformed_json():
    client, session = client_response({"images": {}})
    await client.async_validate_key()
    response = await session.get.return_value.__aenter__()
    response.json.side_effect = ValueError("private-key")
    with pytest.raises(MetadataResponseError) as failure:
        await client.async_validate_key()
    assert "private-key" not in str(failure.value)
    assert failure.value.__suppress_context__


@pytest.mark.parametrize(
    "status,error",
    [
        (401, MetadataAuthenticationError),
        (403, MetadataAuthenticationError),
        (429, MetadataRateLimitError),
        (404, MetadataNotFoundError),
        (503, MetadataUnavailableError),
        (302, MetadataResponseError),
    ],
)
async def test_status_errors_are_sanitized(status, error):
    client, _ = client_response({}, status)
    with pytest.raises(error) as failure:
        await client.async_validate_key()
    assert "private-key" not in str(failure.value)


@pytest.mark.parametrize(
    "failure",
    [TimeoutError("private-key"), aiohttp.ClientConnectionError("private-key")],
)
async def test_network_errors_are_sanitized(failure):
    client, session = client_response({})
    session.get.return_value.__aenter__.side_effect = failure
    with pytest.raises(MetadataUnavailableError) as exc:
        await client.async_validate_key()
    assert "private-key" not in str(exc.value)
    assert exc.value.__suppress_context__


async def test_input_validation():
    client, session = client_response({})
    for coroutine in (
        client.async_get(MediaType.MOVIE, "../1", "en-US"),
        client.async_get("movie", "1", "en-US"),
        client.async_search(MediaType.MOVIE, "x", "bad!", 1),
        client.async_search(MediaType.MOVIE, "x", "en-US", 501),
    ):
        with pytest.raises(ValueError):
            await coroutine
    session.get.assert_not_called()


async def test_cache_expiration_refresh_concurrency_and_failures():
    client, session = client_response({"id": 42, "title": "Title"})
    cache = CachedMetadataProvider(client)
    with patch(
        "custom_components.cinetrack.metadata_cache.time.monotonic", return_value=100
    ) as clock:
        first, second = await asyncio.gather(
            cache.async_get(MediaType.MOVIE, "42", "en-US"),
            cache.async_get(MediaType.MOVIE, "42", "en-US"),
        )
        assert first is second
        assert session.get.call_count == 1
        await cache.async_get(MediaType.MOVIE, "42", "en-US", refresh=True)
        assert session.get.call_count == 2
        clock.return_value = 100 + 6 * 60 * 60
        await cache.async_get(MediaType.MOVIE, "42", "en-US")
        assert session.get.call_count == 3
        response = await session.get.return_value.__aenter__()
        response.status = 503
        with pytest.raises(MetadataUnavailableError):
            await cache.async_get(MediaType.MOVIE, "42", "en-US", refresh=True)
        response.status = 200
        await cache.async_get(MediaType.MOVIE, "42", "en-US", refresh=True)
        assert session.get.call_count == 5


async def test_availability_cache_uses_region_and_refreshes_explicitly():
    client, session = client_response({"id": 42, "results": {}})
    cache = CachedMetadataProvider(client)
    with patch(
        "custom_components.cinetrack.metadata_cache.time.monotonic", return_value=100
    ) as clock:
        await cache.async_get_availability(MediaType.MOVIE, "42", "NL")
        await cache.async_get_availability(MediaType.MOVIE, "42", "NL")
        await cache.async_get_availability(MediaType.MOVIE, "42", "US")
        assert session.get.call_count == 2
        await cache.async_get_availability(MediaType.MOVIE, "42", "NL", refresh=True)
        assert session.get.call_count == 3
        clock.return_value = 100 + 12 * 60 * 60
        await cache.async_get_availability(MediaType.MOVIE, "42", "NL")
        assert session.get.call_count == 4


async def test_cache_coalesces_same_key_without_blocking_other_keys():
    client, _ = client_response({})
    cache = CachedMetadataProvider(client)
    started = asyncio.Event()
    release = asyncio.Event()

    async def fetch(media_type, external_id, language):
        if external_id == "42":
            started.set()
            await release.wait()
        return external_id

    with patch.object(client, "async_get", side_effect=fetch) as get:
        first = asyncio.create_task(cache.async_get(MediaType.MOVIE, "42", "en-US"))
        await asyncio.wait_for(started.wait(), timeout=1)
        same = asyncio.create_task(cache.async_get(MediaType.MOVIE, "42", "en-US"))
        try:
            assert (
                await asyncio.wait_for(
                    cache.async_get(MediaType.MOVIE, "43", "en-US"), timeout=1
                )
                == "43"
            )
        finally:
            release.set()
        assert await asyncio.gather(first, same) == ["42", "42"]
        assert get.await_count == 2
        assert not cache._locks


async def test_cache_cleans_up_cancelled_waiters():
    client, _ = client_response({})
    cache = CachedMetadataProvider(client)
    started = asyncio.Event()
    release = asyncio.Event()

    async def fetch(*_args):
        started.set()
        await release.wait()
        return "ok"

    with patch.object(client, "async_get", side_effect=fetch) as get:
        first = asyncio.create_task(cache.async_get(MediaType.MOVIE, "42", "en-US"))
        await asyncio.wait_for(started.wait(), timeout=1)
        waiter = asyncio.create_task(cache.async_get(MediaType.MOVIE, "42", "en-US"))
        await asyncio.sleep(0)
        waiter.cancel()
        with pytest.raises(asyncio.CancelledError):
            await waiter
        release.set()
        assert await first == "ok"
        assert get.await_count == 1
        assert not cache._locks
