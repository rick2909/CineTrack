"""Jellyseerr API mapping and failure tests using mocked HTTP responses."""

from unittest.mock import AsyncMock, MagicMock

import aiohttp
import pytest

from custom_components.cinetrack.jellyseerr import (
    JellyseerrAuthenticationError,
    JellyseerrClient,
    JellyseerrNotFoundError,
    JellyseerrOutcomeUnknown,
    JellyseerrRateLimitError,
    JellyseerrResponseError,
    JellyseerrUnavailableError,
    RemoteLibraryStatus,
    RemoteRequestStatus,
    validate_server_url,
)
from custom_components.cinetrack.models import MediaType


def client_response(payload, status=200):
    session = MagicMock(spec=aiohttp.ClientSession)
    response = MagicMock()
    response.status = status
    response.json = AsyncMock(return_value=payload)
    session.request.return_value.__aenter__ = AsyncMock(return_value=response)
    session.request.return_value.__aexit__ = AsyncMock(return_value=False)
    return JellyseerrClient(
        session, "https://media.example/jellyseerr/", "private-key"
    ), session


async def test_auth_validation_and_search_mapping():
    client, session = client_response({"id": 5})
    await client.async_validate_key()
    session.request.return_value.__aenter__.return_value.json.return_value = {
        "results": [
            {
                "id": 42,
                "mediaType": "movie",
                "title": "Film",
                "overview": "Summary",
                "releaseDate": "2025-01-02",
                "posterPath": "/poster.jpg",
                "mediaInfo": {
                    "tmdbId": 42,
                    "mediaType": "movie",
                    "status": 5,
                    "requests": [{"id": 81, "status": 2}],
                },
            },
            {"id": 91, "mediaType": "person", "name": "Ignored"},
        ]
    }

    results = await client.async_search("Film")

    assert len(results) == 1
    assert results[0].tmdb_id == "42"
    assert results[0].library_status is RemoteLibraryStatus.AVAILABLE
    assert results[0].request_status is RemoteRequestStatus.APPROVED
    assert session.request.call_args.kwargs["headers"] == {"X-Api-Key": "private-key"}
    assert session.request.call_args.kwargs["allow_redirects"] is False
    assert "private-key" not in repr(results)


@pytest.mark.parametrize(
    ("query", "encoded"),
    [
        ("The Matrix", "The%20Matrix"),
        ("A+B & C", "A%2BB%20%26%20C"),
        ("Amélie", "Am%C3%A9lie"),
    ],
)
async def test_search_encodes_query_for_strict_reverse_proxies(query, encoded):
    client, session = client_response({"results": []})

    await client.async_search(query)

    url = session.request.call_args.args[1]
    assert str(url) == f"https://media.example/jellyseerr/api/v1/search?query={encoded}"
    assert url.query["query"] == query


@pytest.mark.parametrize(
    ("media_type", "endpoint", "library_status", "request_status"),
    [
        (MediaType.MOVIE, "movie/42", 5, 2),
        (MediaType.TV, "tv/42", 4, 1),
    ],
)
async def test_title_and_request_status_are_separate(
    media_type, endpoint, library_status, request_status
):
    client, session = client_response(
        {
            "mediaInfo": {
                "tmdbId": 42,
                "mediaType": media_type.value,
                "status": library_status,
                "requests": [
                    {
                        "id": 81,
                        "status": request_status,
                        "createdAt": "2026-01-02T03:04:05.000Z",
                        "updatedAt": "2026-01-03T03:04:05.000Z",
                    }
                ],
            }
        }
    )

    result = await client.async_get_title_status(media_type, "42")

    assert result.library_status in {
        RemoteLibraryStatus.AVAILABLE,
        RemoteLibraryStatus.PARTIALLY_AVAILABLE,
    }
    assert result.request is not None
    assert result.request.status is (
        RemoteRequestStatus.APPROVED
        if request_status == 2
        else RemoteRequestStatus.PENDING
    )
    assert result.request.id == "81"
    assert session.request.call_args.args[1].endswith(f"/api/v1/{endpoint}")


async def test_movie_and_tv_request_payloads():
    client, session = client_response(
        {
            "id": 81,
            "status": 1,
            "createdAt": "2026-01-02T03:04:05Z",
        },
        status=201,
    )

    movie = await client.async_create_request(MediaType.MOVIE, "42")
    assert movie.status is RemoteRequestStatus.PENDING
    assert session.request.call_args.kwargs["json"] == {
        "mediaType": "movie",
        "mediaId": 42,
        "is4k": False,
    }

    await client.async_create_request(MediaType.TV, "42")
    assert session.request.call_args.kwargs["json"] == {
        "mediaType": "tv",
        "mediaId": 42,
        "is4k": False,
        "seasons": "all",
    }


async def test_timeout_and_server_failure_after_submission_are_unknown():
    client, session = client_response({})
    session.request.return_value.__aenter__.side_effect = TimeoutError("private-key")

    with pytest.raises(JellyseerrOutcomeUnknown) as timeout:
        await client.async_create_request(MediaType.MOVIE, "42")
    assert "private-key" not in str(timeout.value)

    session.request.return_value.__aenter__.side_effect = None
    session.request.return_value.__aenter__.return_value.status = 503
    with pytest.raises(JellyseerrOutcomeUnknown):
        await client.async_create_request(MediaType.MOVIE, "42")


@pytest.mark.parametrize("payload", [[], None, {"status": 1}])
async def test_successful_submission_with_invalid_response_is_unknown(payload):
    client, _ = client_response(payload, status=201)
    with pytest.raises(JellyseerrOutcomeUnknown):
        await client.async_create_request(MediaType.MOVIE, "42")


@pytest.mark.parametrize(
    ("status", "error"),
    [
        (401, JellyseerrAuthenticationError),
        (403, JellyseerrAuthenticationError),
        (404, JellyseerrNotFoundError),
        (429, JellyseerrRateLimitError),
        (503, JellyseerrUnavailableError),
        (302, JellyseerrResponseError),
    ],
)
async def test_provider_errors_are_sanitized(status, error):
    client, _ = client_response({"detail": "private-key"}, status)
    with pytest.raises(error) as failure:
        await client.async_search("Film")
    assert "private-key" not in str(failure.value)


async def test_not_found_title_and_invalid_response():
    client, session = client_response({}, status=404)
    status = await client.async_get_title_status(MediaType.MOVIE, "42")
    assert status.library_status is RemoteLibraryStatus.NOT_FOUND

    response = session.request.return_value.__aenter__.return_value
    response.status = 200
    response.json.return_value = {
        "mediaInfo": {"tmdbId": 43, "mediaType": "movie", "status": 5}
    }
    with pytest.raises(JellyseerrResponseError):
        await client.async_get_title_status(MediaType.MOVIE, "42")


@pytest.mark.parametrize("payload,known", [({}, False), ({"mediaInfo": None}, True)])
async def test_title_status_distinguishes_omitted_from_empty_media_info(payload, known):
    client, _ = client_response(payload)
    result = await client.async_get_title_status(MediaType.MOVIE, "42")
    assert result.requests_known is known


async def test_delete_accepts_no_content_without_parsing():
    client, session = client_response(None, status=204)
    await client.async_delete_request("81")
    assert session.request.call_args.args[0] == "DELETE"
    assert session.request.call_args.args[1].endswith("/api/v1/request/81")
    session.request.return_value.__aenter__.return_value.json.assert_not_awaited()


@pytest.mark.parametrize(
    ("status", "error"),
    [
        (404, JellyseerrNotFoundError),
        (401, JellyseerrAuthenticationError),
        (429, JellyseerrRateLimitError),
        (503, JellyseerrUnavailableError),
    ],
)
async def test_delete_propagates_provider_failures(status, error):
    client, _ = client_response({}, status=status)
    with pytest.raises(error):
        await client.async_delete_request("81")


async def test_delete_timeout_is_not_reported_as_success():
    client, session = client_response({})
    session.request.return_value.__aenter__.side_effect = TimeoutError()
    with pytest.raises(JellyseerrUnavailableError):
        await client.async_delete_request("81")


@pytest.mark.parametrize(
    "url",
    [
        "file:///tmp/jellyseerr",
        "https://user:pass@media.example",
        "https://media.example/path?api_key=secret",
        "https://media.example#fragment",
        "https://media.example:99999",
        "https://media.example/space here",
    ],
)
def test_server_url_rejects_unsafe_or_invalid_values(url):
    with pytest.raises(ValueError):
        validate_server_url(url)


def test_server_url_preserves_reverse_proxy_path():
    assert (
        validate_server_url("https://media.example/jellyseerr/")
        == "https://media.example/jellyseerr"
    )
