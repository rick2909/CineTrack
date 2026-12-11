"""Jellyseerr/Seerr API v1 client and provider-specific response models."""

from dataclasses import dataclass
from datetime import UTC, datetime
from enum import StrEnum
from hashlib import sha256
from typing import Any
from urllib.parse import quote, urlencode, urlsplit

import aiohttp
from yarl import URL

from .models import MediaType

_TIMEOUT = aiohttp.ClientTimeout(total=10)


class JellyseerrError(Exception):
    """A sanitized Jellyseerr operation failure."""


class JellyseerrAuthenticationError(JellyseerrError):
    """The Jellyseerr API key was rejected."""


class JellyseerrUnavailableError(JellyseerrError):
    """Jellyseerr could not be reached."""


class JellyseerrRateLimitError(JellyseerrError):
    """Jellyseerr is rate limiting requests."""


class JellyseerrNotFoundError(JellyseerrError):
    """A Jellyseerr request or media record was not found."""


class JellyseerrResponseError(JellyseerrError):
    """Jellyseerr returned an invalid or unexpected response."""


class JellyseerrOutcomeUnknown(JellyseerrError):
    """A request may have been accepted but its response was not confirmed."""


class JellyseerrNotConfiguredError(JellyseerrError):
    """Jellyseerr has not been configured for this entry."""


class JellyseerrServerChangedError(JellyseerrError):
    """A local request belongs to a different configured Jellyseerr server."""


class RemoteRequestStatus(StrEnum):
    """Normalized Jellyseerr request status."""

    PENDING = "pending"
    APPROVED = "approved"
    DECLINED = "declined"
    UNKNOWN = "unknown"


class RemoteLibraryStatus(StrEnum):
    """Normalized Jellyseerr media-server availability status."""

    NOT_FOUND = "not_found"
    UNKNOWN = "unknown"
    PENDING = "pending"
    PROCESSING = "processing"
    PARTIALLY_AVAILABLE = "partially_available"
    AVAILABLE = "available"
    REMOVED = "removed"


@dataclass(frozen=True, slots=True)
class JellyseerrRequest:
    """A request observed from Jellyseerr."""

    id: str
    status: RemoteRequestStatus
    library_status: RemoteLibraryStatus
    created_at: datetime | None
    updated_at: datetime | None


@dataclass(frozen=True, slots=True)
class JellyseerrTitleStatus:
    """A provider's request and media-server status for a title."""

    media_type: MediaType
    tmdb_id: str
    library_status: RemoteLibraryStatus
    request: JellyseerrRequest | None
    requests_known: bool = False


@dataclass(frozen=True, slots=True)
class JellyseerrSearchResult:
    """A normalized movie or TV result from Jellyseerr's search endpoint."""

    media_type: MediaType
    tmdb_id: str
    title: str
    overview: str | None
    release_date: str | None
    poster_path: str | None
    library_status: RemoteLibraryStatus
    request_status: RemoteRequestStatus | None


def _object(value: Any) -> dict[str, Any]:
    if not isinstance(value, dict):
        raise JellyseerrResponseError("Jellyseerr returned an invalid response")
    return value


def _list(value: Any) -> list[Any]:
    if not isinstance(value, list):
        raise JellyseerrResponseError("Jellyseerr returned an invalid response")
    return value


def _positive_id(value: Any) -> str:
    if type(value) is int and value > 0:
        return str(value)
    if (
        isinstance(value, str)
        and value.isascii()
        and value.isdecimal()
        and not value.startswith("0")
    ):
        return value
    raise JellyseerrResponseError("Jellyseerr returned an invalid identifier")


def _text(value: Any, *, optional: bool = False) -> str | None:
    if optional and value in (None, ""):
        return None
    if not isinstance(value, str) or not value.strip():
        raise JellyseerrResponseError("Jellyseerr returned invalid title data")
    return value


def _request_status(value: Any) -> RemoteRequestStatus:
    if type(value) is not int:
        return RemoteRequestStatus.UNKNOWN
    return {
        1: RemoteRequestStatus.PENDING,
        2: RemoteRequestStatus.APPROVED,
        3: RemoteRequestStatus.DECLINED,
    }.get(value, RemoteRequestStatus.UNKNOWN)


def _library_status(value: Any) -> RemoteLibraryStatus:
    if type(value) is not int:
        return RemoteLibraryStatus.UNKNOWN
    return {
        1: RemoteLibraryStatus.UNKNOWN,
        2: RemoteLibraryStatus.PENDING,
        3: RemoteLibraryStatus.PROCESSING,
        4: RemoteLibraryStatus.PARTIALLY_AVAILABLE,
        5: RemoteLibraryStatus.AVAILABLE,
        6: RemoteLibraryStatus.REMOVED,
    }.get(value, RemoteLibraryStatus.UNKNOWN)


def _timestamp(value: Any) -> datetime | None:
    if value is None:
        return None
    if not isinstance(value, str):
        raise JellyseerrResponseError("Jellyseerr returned invalid timestamps")
    try:
        timestamp = datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError:
        raise JellyseerrResponseError(
            "Jellyseerr returned invalid timestamps"
        ) from None
    if timestamp.utcoffset() is None:
        raise JellyseerrResponseError("Jellyseerr returned invalid timestamps")
    return timestamp.astimezone(UTC)


def _parse_request(value: Any) -> JellyseerrRequest:
    item = _object(value)
    media = item.get("media")
    return JellyseerrRequest(
        _positive_id(item.get("id")),
        _request_status(item.get("status")),
        (
            _library_status(_object(media).get("status"))
            if media is not None
            else RemoteLibraryStatus.UNKNOWN
        ),
        _timestamp(item.get("createdAt")),
        _timestamp(item.get("updatedAt")),
    )


def _parse_title_status(
    payload: Any, media_type: MediaType, tmdb_id: str
) -> JellyseerrTitleStatus:
    result = _object(payload)
    media_info = result.get("mediaInfo")
    if media_info is None:
        return JellyseerrTitleStatus(
            media_type,
            tmdb_id,
            RemoteLibraryStatus.NOT_FOUND,
            None,
            "mediaInfo" in result,
        )
    info = _object(media_info)
    returned_id = info.get("tmdbId")
    if returned_id is not None and _positive_id(returned_id) != tmdb_id:
        raise JellyseerrResponseError("Jellyseerr returned a different title")
    returned_type = info.get("mediaType")
    if returned_type is not None and returned_type != media_type.value:
        raise JellyseerrResponseError("Jellyseerr returned a different media type")
    raw_requests = info.get("requests")
    requests = tuple(
        _parse_request(item)
        for item in _list([] if raw_requests is None else raw_requests)
    )
    request = max(
        requests,
        key=lambda item: item.created_at or datetime.min.replace(tzinfo=UTC),
        default=None,
    )
    return JellyseerrTitleStatus(
        media_type,
        tmdb_id,
        _library_status(info.get("status")),
        request,
        isinstance(raw_requests, list),
    )


def validate_server_url(value: str) -> str:
    """Require a safe HTTP(S) base URL without embedded credentials or query."""
    if (
        not isinstance(value, str)
        or not value
        or value != value.strip()
        or len(value) > 2048
        or any(char.isspace() or ord(char) < 0x20 for char in value)
    ):
        raise ValueError("Invalid Jellyseerr server URL")
    try:
        parsed = urlsplit(value)
        port = parsed.port
    except ValueError:
        raise ValueError("Invalid Jellyseerr server URL") from None
    if (
        parsed.scheme.lower() not in {"http", "https"}
        or not parsed.hostname
        or parsed.username is not None
        or parsed.password is not None
        or parsed.query
        or parsed.fragment
    ):
        raise ValueError("Invalid Jellyseerr server URL")
    if port is not None and not 1 <= port <= 65535:
        raise ValueError("Invalid Jellyseerr server URL")
    return value.rstrip("/")


class JellyseerrClient:
    """Call Jellyseerr's API v1 using Home Assistant's shared async session."""

    def __init__(
        self, session: aiohttp.ClientSession, server_url: str, api_key: str
    ) -> None:
        self._session = session
        self._server_url = validate_server_url(server_url)
        if (
            not isinstance(api_key, str)
            or not api_key.strip()
            or len(api_key) > 4096
            or any(ord(char) < 0x20 for char in api_key)
        ):
            raise ValueError("A Jellyseerr API key is required")
        self._api_key = api_key.strip()

    @property
    def instance_id(self) -> str:
        """Return a non-reversible identifier for this configured server URL."""
        return sha256(self._server_url.encode("utf-8")).hexdigest()

    async def _request(
        self,
        method: str,
        path: str,
        *,
        params: dict[str, str | int] | None = None,
        body: dict[str, Any] | None = None,
        submission: bool = False,
        no_content: bool = False,
    ) -> dict[str, Any]:
        url: str | URL = f"{self._server_url}/api/v1/{path.lstrip('/')}"
        if params:
            url = URL(f"{URL(url)}?{urlencode(params, quote_via=quote)}", encoded=True)
        try:
            async with self._session.request(
                method,
                url,
                json=body,
                headers={"X-Api-Key": self._api_key},
                timeout=_TIMEOUT,
                allow_redirects=False,
            ) as response:
                if response.status in (401, 403):
                    raise JellyseerrAuthenticationError(
                        "Jellyseerr rejected the API key"
                    )
                if response.status == 429:
                    raise JellyseerrRateLimitError("Jellyseerr rate limit reached")
                if response.status == 404:
                    raise JellyseerrNotFoundError("Jellyseerr item not found")
                if response.status >= 500:
                    if submission:
                        raise JellyseerrOutcomeUnknown(
                            "Jellyseerr submission outcome is unknown"
                        )
                    raise JellyseerrUnavailableError(
                        "Jellyseerr is temporarily unavailable"
                    )
                if no_content and response.status == 204:
                    return {}
                if response.status not in (200, 201):
                    raise JellyseerrResponseError("Jellyseerr rejected the request")
                payload = await response.json(content_type=None)
                if submission and not isinstance(payload, dict):
                    raise JellyseerrOutcomeUnknown(
                        "Jellyseerr submission outcome is unknown"
                    )
                return _object(payload)
        except JellyseerrError:
            raise
        except (aiohttp.ClientError, TimeoutError, OSError):
            if submission:
                raise JellyseerrOutcomeUnknown(
                    "Jellyseerr submission outcome is unknown"
                ) from None
            raise JellyseerrUnavailableError(
                "Jellyseerr could not be reached"
            ) from None
        except (ValueError, UnicodeError):
            if submission:
                raise JellyseerrOutcomeUnknown(
                    "Jellyseerr submission outcome is unknown"
                ) from None
            raise JellyseerrResponseError(
                "Jellyseerr returned an invalid response"
            ) from None

    async def async_validate_key(self) -> None:
        """Validate both connectivity and API-key authentication."""
        user = await self._request("GET", "auth/me")
        _positive_id(user.get("id"))

    async def async_search(self, query: str) -> tuple[JellyseerrSearchResult, ...]:
        if not isinstance(query, str) or not query.strip() or len(query) > 200:
            raise ValueError("Invalid Jellyseerr search query")
        payload = await self._request("GET", "search", params={"query": query.strip()})
        results = []
        for raw in _list(payload.get("results")):
            item = _object(raw)
            media_type = item.get("mediaType")
            if media_type not in {MediaType.MOVIE.value, MediaType.TV.value}:
                continue
            kind = MediaType(media_type)
            info = item.get("mediaInfo")
            library = RemoteLibraryStatus.NOT_FOUND
            request_status = None
            if info is not None:
                status = _parse_title_status(
                    {"mediaInfo": info}, kind, _positive_id(item.get("id"))
                )
                library = status.library_status
                request_status = status.request.status if status.request else None
            title = _text(item.get("title") or item.get("name"))
            if title is None:
                raise JellyseerrResponseError("Jellyseerr returned a missing title")
            release_date = item.get("releaseDate") or item.get("firstAirDate")
            results.append(
                JellyseerrSearchResult(
                    kind,
                    _positive_id(item.get("id")),
                    title,
                    _text(item.get("overview"), optional=True),
                    _text(release_date, optional=True),
                    _text(item.get("posterPath"), optional=True),
                    library,
                    request_status,
                )
            )
        return tuple(results)

    async def async_get_title_status(
        self, media_type: MediaType, tmdb_id: str
    ) -> JellyseerrTitleStatus:
        _validate_tmdb_id(tmdb_id)
        try:
            payload = await self._request("GET", f"{media_type.value}/{tmdb_id}")
        except JellyseerrNotFoundError:
            return JellyseerrTitleStatus(
                media_type, tmdb_id, RemoteLibraryStatus.NOT_FOUND, None, True
            )
        return _parse_title_status(payload, media_type, tmdb_id)

    async def async_get_request(self, request_id: str) -> JellyseerrRequest:
        _positive_id(request_id)
        return _parse_request(await self._request("GET", f"request/{request_id}"))

    async def async_delete_request(self, request_id: str) -> None:
        """Delete a specific Jellyseerr request."""
        _positive_id(request_id)
        await self._request("DELETE", f"request/{request_id}", no_content=True)

    async def async_create_request(
        self, media_type: MediaType, tmdb_id: str
    ) -> JellyseerrRequest:
        _validate_tmdb_id(tmdb_id)
        payload: dict[str, Any] = {
            "mediaType": media_type.value,
            "mediaId": int(tmdb_id),
            "is4k": False,
        }
        if media_type is MediaType.TV:
            payload["seasons"] = "all"
        response = await self._request("POST", "request", body=payload, submission=True)
        try:
            return _parse_request(response)
        except JellyseerrResponseError:
            raise JellyseerrOutcomeUnknown(
                "Jellyseerr submission outcome is unknown"
            ) from None


def _validate_tmdb_id(value: str) -> None:
    if (
        not isinstance(value, str)
        or not value.isascii()
        or not value.isdecimal()
        or value.startswith("0")
        or len(value) > 12
    ):
        raise ValueError("Invalid TMDB identifier")
