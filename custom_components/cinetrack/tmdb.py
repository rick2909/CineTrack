"""TMDB v3 metadata client. Provider payloads never enter personal storage."""

import asyncio
from datetime import UTC, datetime
from typing import Any
from urllib.parse import urlsplit

import aiohttp

from .metadata import (
    AvailabilityCategory,
    Credit,
    Genre,
    MetadataAuthenticationError,
    MetadataDetails,
    MetadataNotFoundError,
    MetadataPage,
    MetadataRateLimitError,
    MetadataReference,
    MetadataResponseError,
    MetadataSummary,
    MetadataUnavailableError,
    ProviderAvailability,
    Season,
    WatchProvider,
    WatchProviderOption,
    validate_language,
    validate_region,
)
from .models import ExternalIdentifier, MediaType

_BASE_URL = "https://api.themoviedb.org/3"
_TIMEOUT = aiohttp.ClientTimeout(total=10)


def _object(value: Any) -> dict[str, Any]:
    if not isinstance(value, dict):
        raise MetadataResponseError("Invalid TMDB response")
    return value


def _list(value: Any) -> list[Any]:
    if not isinstance(value, list):
        raise MetadataResponseError("Invalid TMDB response")
    return value


def _optional_text(value: Any) -> str | None:
    if value is None or value == "":
        return None
    if not isinstance(value, str):
        raise MetadataResponseError("Invalid TMDB response")
    return value


def _positive_id(value: Any) -> int:
    if type(value) is not int or value < 1:
        raise MetadataResponseError("Invalid TMDB response")
    return value


def validate_external_id(value: str) -> str:
    """Require a canonical positive decimal TMDB identifier."""
    if (
        not isinstance(value, str)
        or not value.isascii()
        or not value.isdecimal()
        or len(value) > 12
        or value.startswith("0")
    ):
        raise ValueError("Invalid TMDB identifier")
    return value


def _summary(data: Any, media_type: MediaType) -> MetadataSummary:
    item = _object(data)
    title_key = "title" if media_type is MediaType.MOVIE else "name"
    original_key = (
        "original_title" if media_type is MediaType.MOVIE else "original_name"
    )
    title = _optional_text(item.get(title_key)) or _optional_text(
        item.get(original_key)
    )
    if title is None:
        raise MetadataResponseError("TMDB title is missing")
    reference = MetadataReference(
        media_type, ExternalIdentifier("tmdb", str(_positive_id(item.get("id"))))
    )
    return MetadataSummary(
        reference=reference,
        title=title,
        overview=_optional_text(item.get("overview")),
        release_date=_optional_text(
            item.get(
                "release_date" if media_type is MediaType.MOVIE else "first_air_date"
            )
        ),
        poster_path=_optional_text(item.get("poster_path")),
        backdrop_path=_optional_text(item.get("backdrop_path")),
    )


def _genres(value: Any) -> tuple[Genre, ...]:
    result = []
    for raw in _list(value):
        item = _object(raw)
        name = _optional_text(item.get("name"))
        if name is None:
            raise MetadataResponseError("Invalid TMDB genre")
        result.append(Genre(str(_positive_id(item.get("id"))), name))
    return tuple(result)


def _credits(value: Any, role_key: str) -> tuple[Credit, ...]:
    result = []
    for raw in _list(value):
        item = _object(raw)
        name = _optional_text(item.get("name"))
        if name is None:
            raise MetadataResponseError("Invalid TMDB credit")
        result.append(Credit(name, _optional_text(item.get(role_key))))
    return tuple(result)


def _seasons(value: Any) -> tuple[Season, ...]:
    result = []
    for raw in _list(value):
        item = _object(raw)
        season = item.get("season_number")
        count = item.get("episode_count")
        if type(season) is not int or season < 0 or type(count) is not int or count < 0:
            raise MetadataResponseError("Invalid TMDB season")
        result.append(Season(season, count))
    return tuple(result)


def _watch_link(value: Any) -> str | None:
    link = _optional_text(value)
    if link is None:
        return None
    try:
        parsed = urlsplit(link)
    except ValueError:
        raise MetadataResponseError("Invalid TMDB watch provider link") from None
    if (
        parsed.scheme != "https"
        or parsed.hostname != "www.themoviedb.org"
        or not parsed.path.startswith(("/movie/", "/tv/"))
    ):
        raise MetadataResponseError("Invalid TMDB watch provider link")
    return link


class TMDBClient:
    """Access TMDB with an injected HA-managed aiohttp session."""

    def __init__(self, session: aiohttp.ClientSession, api_key: str) -> None:
        if not isinstance(api_key, str) or not api_key.strip():
            raise ValueError("A TMDB API key is required")
        self._session = session
        self._api_key = api_key.strip()

    async def _request(
        self, path: str, params: dict[str, str | int] | None = None
    ) -> dict[str, Any]:
        try:
            async with self._session.get(
                f"{_BASE_URL}{path}",
                params={**(params or {}), "api_key": self._api_key},
                timeout=_TIMEOUT,
                allow_redirects=False,
            ) as response:
                if response.status in (401, 403):
                    raise MetadataAuthenticationError("TMDB rejected the API key")
                if response.status == 429:
                    raise MetadataRateLimitError("TMDB rate limit reached")
                if response.status == 404:
                    raise MetadataNotFoundError("TMDB title not found")
                if response.status >= 500:
                    raise MetadataUnavailableError("TMDB is temporarily unavailable")
                if response.status != 200:
                    raise MetadataResponseError("Unexpected TMDB response")
                return _object(await response.json(content_type=None))
        except (aiohttp.ClientError, TimeoutError, OSError):
            raise MetadataUnavailableError("TMDB could not be reached") from None
        except (ValueError, UnicodeError):
            raise MetadataResponseError("Invalid TMDB response") from None

    async def async_validate_key(self) -> None:
        """Check credentials using TMDB's configuration endpoint."""
        data = await self._request("/configuration")
        _object(data.get("images"))

    async def async_discover(
        self, media_type: MediaType, language: str, page: int
    ) -> MetadataPage:
        if not isinstance(media_type, MediaType):
            raise ValueError("Invalid media type")
        if type(page) is not int or not 1 <= page <= 500:
            raise ValueError("Invalid search page")
        validate_language(language)
        data = await self._request(
            f"/discover/{media_type}",
            {"language": language, "page": page, "sort_by": "popularity.desc"},
        )
        total_pages = data.get("total_pages")
        response_page = data.get("page")
        if (
            type(total_pages) is not int
            or total_pages < 0
            or type(response_page) is not int
            or response_page != page
        ):
            raise MetadataResponseError("Invalid TMDB discover response")
        return MetadataPage(
            tuple(_summary(item, media_type) for item in _list(data.get("results"))),
            response_page,
            total_pages,
        )

    async def async_search(
        self, media_type: MediaType, query: str, language: str, page: int
    ) -> MetadataPage:
        if not isinstance(media_type, MediaType):
            raise ValueError("Invalid media type")
        if not isinstance(query, str) or not query.strip() or len(query) > 500:
            raise ValueError("Invalid search query")
        if type(page) is not int or not 1 <= page <= 500:
            raise ValueError("Invalid search page")
        validate_language(language)
        data = await self._request(
            f"/search/{media_type}",
            {"query": query.strip(), "language": language, "page": page},
        )
        total_pages = data.get("total_pages")
        response_page = data.get("page")
        if (
            type(total_pages) is not int
            or total_pages < 0
            or type(response_page) is not int
            or response_page != page
        ):
            raise MetadataResponseError("Invalid TMDB search response")
        return MetadataPage(
            tuple(_summary(item, media_type) for item in _list(data.get("results"))),
            response_page,
            total_pages,
        )

    async def async_get(
        self, media_type: MediaType, external_id: str, language: str
    ) -> MetadataDetails:
        if not isinstance(media_type, MediaType):
            raise ValueError("Invalid media type")
        validate_language(language)
        validate_external_id(external_id)
        data = await self._request(
            f"/{media_type}/{external_id}",
            {"language": language, "append_to_response": "credits,recommendations"},
        )
        summary = _summary(data, media_type)
        if summary.reference.external_id.value != external_id:
            raise MetadataResponseError("TMDB returned a different title")
        credits = _object(data.get("credits", {}))
        recommendations = _object(data.get("recommendations", {}))
        return MetadataDetails(
            summary=summary,
            genres=_genres(data.get("genres", [])),
            cast=_credits(credits.get("cast", []), "character"),
            crew=_credits(credits.get("crew", []), "job"),
            recommendations=tuple(
                _summary(item, media_type)
                for item in _list(recommendations.get("results", []))
            ),
            fetched_at=datetime.now(UTC),
            language=language,
            seasons=_seasons(data.get("seasons", []))
            if media_type is MediaType.TV
            else (),
        )

    async def async_genres(
        self, media_type: MediaType, language: str
    ) -> tuple[Genre, ...]:
        if not isinstance(media_type, MediaType):
            raise ValueError("Invalid media type")
        validate_language(language)
        data = await self._request(f"/genre/{media_type}/list", {"language": language})
        return _genres(data.get("genres"))

    async def async_get_availability(
        self, media_type: MediaType, external_id: str, region: str
    ) -> ProviderAvailability:
        """Return TMDB's JustWatch-powered watch-provider data for a title."""
        if not isinstance(media_type, MediaType):
            raise ValueError("Invalid media type")
        validate_external_id(external_id)
        validate_region(region)
        data = await self._request(f"/{media_type}/{external_id}/watch/providers")
        if _positive_id(data.get("id")) != int(external_id):
            raise MetadataResponseError("TMDB returned a different title")
        regions = _object(data.get("results"))
        region_data = regions.get(region)
        providers: dict[int, tuple[str, str | None, list[AvailabilityCategory]]] = {}
        link = None
        if region_data is not None:
            region_result = _object(region_data)
            link = _watch_link(region_result.get("link"))
            categories: dict[str, AvailabilityCategory] = {
                "flatrate": "subscription",
                "free": "free",
                "ads": "free_with_ads",
                "rent": "rent",
                "buy": "buy",
            }
            for source_category, category in categories.items():
                entries = region_result.get(source_category, [])
                if entries is None:
                    entries = []
                for raw in _list(entries):
                    provider = _object(raw)
                    provider_id = _positive_id(provider.get("provider_id"))
                    name = _optional_text(provider.get("provider_name"))
                    if name is None:
                        raise MetadataResponseError("TMDB provider name is missing")
                    logo_path = _optional_text(provider.get("logo_path"))
                    if provider_id not in providers:
                        providers[provider_id] = (name, logo_path, [])
                    (
                        current_name,
                        current_logo,
                        current_categories,
                    ) = providers[provider_id]
                    if current_name != name:
                        raise MetadataResponseError("Inconsistent TMDB provider data")
                    if category not in current_categories:
                        current_categories.append(category)
                    if current_logo is None and logo_path is not None:
                        providers[provider_id] = (
                            current_name,
                            logo_path,
                            current_categories,
                        )
        return ProviderAvailability(
            region=region,
            fetched_at=datetime.now(UTC),
            link=link,
            providers=tuple(
                WatchProvider(provider_id, name, logo_path, tuple(categories))
                for provider_id, (name, logo_path, categories) in sorted(
                    providers.items(), key=lambda item: item[1][0].casefold()
                )
            ),
        )

    async def async_watch_provider_options(
        self, region: str
    ) -> tuple[WatchProviderOption, ...]:
        """List TMDB provider names available in a region for OptionsFlow."""
        validate_region(region)
        responses = await asyncio.gather(
            *(
                self._request(
                    f"/watch/providers/{media_type}", {"watch_region": region}
                )
                for media_type in ("movie", "tv")
            )
        )
        options: dict[int, WatchProviderOption] = {}
        for response in responses:
            for raw in _list(response.get("results")):
                provider = _object(raw)
                provider_id = _positive_id(provider.get("provider_id"))
                name = _optional_text(provider.get("provider_name"))
                if name is None:
                    raise MetadataResponseError("TMDB provider name is missing")
                logo_path = _optional_text(provider.get("logo_path"))
                current = options.get(provider_id)
                if current is not None and current.name != name:
                    raise MetadataResponseError("Inconsistent TMDB provider data")
                options[provider_id] = WatchProviderOption(
                    provider_id,
                    name,
                    current.logo_path if current and current.logo_path else logo_path,
                )
        return tuple(
            sorted(options.values(), key=lambda option: option.name.casefold())
        )
