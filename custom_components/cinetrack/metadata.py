"""Provider-independent metadata contracts; never personal tracking data."""

import re
from dataclasses import dataclass
from datetime import datetime
from typing import Literal, Protocol

from .models import ExternalIdentifier, MediaType

_LANGUAGE = re.compile(r"^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$")
_REGION = re.compile(r"^[A-Z]{2}$")

AvailabilityCategory = Literal["subscription", "free", "free_with_ads", "rent", "buy"]


def validate_region(value: str) -> str:
    """Require an ISO 3166-1 alpha-2 region code."""
    if not isinstance(value, str) or not _REGION.fullmatch(value):
        raise ValueError("Invalid watch region")
    return value


def validate_language(value: str) -> str:
    if not isinstance(value, str) or len(value) > 35 or not _LANGUAGE.fullmatch(value):
        raise ValueError("Invalid metadata language")
    return value


class MetadataError(Exception):
    """A metadata operation failed."""


class MetadataAuthenticationError(MetadataError):
    """The provider rejected the credential."""


class MetadataUnavailableError(MetadataError):
    """The provider is unavailable or timed out."""


class MetadataRateLimitError(MetadataError):
    """The provider is rate-limiting requests."""


class MetadataNotFoundError(MetadataError):
    """The requested provider title does not exist."""


class MetadataResponseError(MetadataError):
    """The provider returned an invalid or unexpected response."""


@dataclass(frozen=True, slots=True)
class MetadataReference:
    """A provider reference, not a CineTrack media ID."""

    media_type: MediaType
    external_id: ExternalIdentifier


@dataclass(frozen=True, slots=True)
class Genre:
    """A provider genre."""

    id: str
    name: str


@dataclass(frozen=True, slots=True)
class Credit:
    """An actor or crew member and their role."""

    name: str
    role: str | None


@dataclass(frozen=True, slots=True)
class MetadataSummary:
    """Search or recommendation metadata."""

    reference: MetadataReference
    title: str
    overview: str | None
    release_date: str | None
    poster_path: str | None
    backdrop_path: str | None


@dataclass(frozen=True, slots=True)
class MetadataPage:
    """A page of provider results."""

    items: tuple[MetadataSummary, ...]
    page: int
    total_pages: int


@dataclass(frozen=True, slots=True)
class Season:
    """A TV season and its provider-reported episode count."""

    season_number: int
    episode_count: int


@dataclass(frozen=True, slots=True)
class MetadataDetails:
    """Detailed provider metadata, separate from local personal ratings."""

    summary: MetadataSummary
    genres: tuple[Genre, ...]
    cast: tuple[Credit, ...]
    crew: tuple[Credit, ...]
    recommendations: tuple[MetadataSummary, ...]
    fetched_at: datetime
    language: str
    seasons: tuple[Season, ...] = ()


@dataclass(frozen=True, slots=True)
class WatchProviderOption:
    """A provider available for subscription preference selection."""

    provider_id: int
    name: str
    logo_path: str | None


@dataclass(frozen=True, slots=True)
class WatchProvider:
    """A provider and its available viewing categories for one title."""

    provider_id: int
    name: str
    logo_path: str | None
    categories: tuple[AvailabilityCategory, ...]


@dataclass(frozen=True, slots=True)
class ProviderAvailability:
    """A region-specific snapshot supplied by the metadata provider."""

    region: str
    fetched_at: datetime
    link: str | None
    providers: tuple[WatchProvider, ...]


class MetadataProvider(Protocol):
    """Operations offered by a metadata provider."""

    async def async_discover(
        self, media_type: MediaType, language: str, page: int
    ) -> MetadataPage: ...

    async def async_search(
        self, media_type: MediaType, query: str, language: str, page: int
    ) -> MetadataPage: ...

    async def async_get(
        self, media_type: MediaType, external_id: str, language: str
    ) -> MetadataDetails: ...

    async def async_genres(
        self, media_type: MediaType, language: str
    ) -> tuple[Genre, ...]: ...

    async def async_get_availability(
        self, media_type: MediaType, external_id: str, region: str
    ) -> ProviderAvailability: ...

    async def async_watch_provider_options(
        self, region: str
    ) -> tuple[WatchProviderOption, ...]: ...
