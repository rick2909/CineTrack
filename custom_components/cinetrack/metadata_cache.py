"""Bounded in-memory cache for replaceable provider metadata."""

import asyncio
import time
from collections import OrderedDict
from collections.abc import Awaitable, Callable
from typing import Any, cast

from .metadata import (
    Genre,
    MetadataDetails,
    MetadataPage,
    MetadataProvider,
    ProviderAvailability,
    WatchProviderOption,
    validate_language,
    validate_region,
)
from .models import MediaType

_MAX_ENTRIES = 256


class CachedMetadataProvider:
    """Cache successful metadata, never credentials or personal data."""

    def __init__(self, provider: MetadataProvider) -> None:
        self._provider = provider
        self._entries: OrderedDict[tuple[Any, ...], tuple[float, Any]] = OrderedDict()
        self._locks: dict[tuple[Any, ...], tuple[asyncio.Lock, int]] = {}

    async def _cached[T](
        self,
        key: tuple[Any, ...],
        ttl: int,
        fetch: Callable[[], Awaitable[T]],
        *,
        refresh: bool = False,
    ) -> T:
        lock, users = self._locks.get(key, (asyncio.Lock(), 0))
        self._locks[key] = (lock, users + 1)
        try:
            async with lock:
                cached = self._entries.get(key)
                if not refresh and cached is not None and cached[0] > time.monotonic():
                    self._entries.move_to_end(key)
                    return cast(T, cached[1])
                value = await fetch()
                self._entries[key] = (time.monotonic() + ttl, value)
                self._entries.move_to_end(key)
                if len(self._entries) > _MAX_ENTRIES:
                    self._entries.popitem(last=False)
                return value
        finally:
            _, users = self._locks[key]
            if users == 1:
                del self._locks[key]
            else:
                self._locks[key] = (lock, users - 1)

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
        query = query.strip()
        return await self._cached(
            ("search", media_type, query, language, page),
            15 * 60,
            lambda: self._provider.async_search(media_type, query, language, page),
        )

    async def async_discover(
        self, media_type: MediaType, language: str, page: int
    ) -> MetadataPage:
        if not isinstance(media_type, MediaType):
            raise ValueError("Invalid media type")
        if type(page) is not int or not 1 <= page <= 500:
            raise ValueError("Invalid search page")
        validate_language(language)
        return await self._cached(
            ("discover", media_type, language, page),
            15 * 60,
            lambda: self._provider.async_discover(media_type, language, page),
        )

    async def async_get(
        self,
        media_type: MediaType,
        external_id: str,
        language: str,
        *,
        refresh: bool = False,
    ) -> MetadataDetails:
        if not isinstance(media_type, MediaType):
            raise ValueError("Invalid media type")
        if not isinstance(external_id, str) or not external_id:
            raise ValueError("Invalid external identifier")
        validate_language(language)
        return await self._cached(
            ("details", media_type, external_id, language),
            6 * 60 * 60,
            lambda: self._provider.async_get(media_type, external_id, language),
            refresh=refresh,
        )

    async def async_genres(
        self, media_type: MediaType, language: str
    ) -> tuple[Genre, ...]:
        if not isinstance(media_type, MediaType):
            raise ValueError("Invalid media type")
        validate_language(language)
        return await self._cached(
            ("genres", media_type, language),
            24 * 60 * 60,
            lambda: self._provider.async_genres(media_type, language),
        )

    async def async_get_availability(
        self,
        media_type: MediaType,
        external_id: str,
        region: str,
        *,
        refresh: bool = False,
    ) -> ProviderAvailability:
        if not isinstance(media_type, MediaType):
            raise ValueError("Invalid media type")
        if not isinstance(external_id, str) or not external_id:
            raise ValueError("Invalid external identifier")
        validate_region(region)
        return await self._cached(
            ("availability", media_type, external_id, region),
            12 * 60 * 60,
            lambda: self._provider.async_get_availability(
                media_type, external_id, region
            ),
            refresh=refresh,
        )

    async def async_watch_provider_options(
        self, region: str
    ) -> tuple[WatchProviderOption, ...]:
        validate_region(region)
        return await self._provider.async_watch_provider_options(region)
