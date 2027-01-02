"""Provider-independent data owned by CineTrack."""

from dataclasses import dataclass
from datetime import date, datetime
from enum import StrEnum
from uuid import UUID


class MediaType(StrEnum):
    """Kinds of locally registered media."""

    MOVIE = "movie"
    TV = "tv"


class CollectionKind(StrEnum):
    """Independent personal relationships with a title."""

    LIBRARY = "library"
    WATCHLIST = "watchlist"


class RequestStatus(StrEnum):
    """Last known provider-independent request state."""

    PENDING = "pending"
    APPROVED = "approved"
    DECLINED = "declined"
    AVAILABLE = "available"
    FAILED = "failed"
    UNKNOWN = "unknown"


@dataclass(frozen=True, slots=True)
class ExternalIdentifier:
    """An optional provider-neutral reference, never a primary key."""

    namespace: str
    value: str


@dataclass(frozen=True, slots=True)
class Media:
    """A local identity and user-provided display title."""

    id: str
    media_type: MediaType
    title: str
    external_ids: tuple[ExternalIdentifier, ...] = ()


@dataclass(frozen=True, slots=True)
class Profile:
    """A local profile, optionally associated with a Home Assistant user."""

    id: str
    name: str
    user_id: str | None = None


@dataclass(frozen=True, slots=True)
class CollectionEntry:
    """A profile's library or watchlist membership."""

    id: str
    profile_id: str
    media_id: str
    kind: CollectionKind
    added_at: datetime


@dataclass(frozen=True, slots=True)
class Viewing:
    """One independently editable viewing session."""

    id: str
    profile_id: str
    media_id: str
    watched_at: datetime
    created_at: datetime
    updated_at: datetime
    notes: str | None = None
    season: int | None = None
    episode: int | None = None
    diary_date: str | None = None
    diary_rating: int | None = None
    diary_url: str | None = None
    diary_year: int | None = None


@dataclass(frozen=True, slots=True)
class Rating:
    """A profile's current rating, independent of viewings."""

    profile_id: str
    media_id: str
    value: float
    updated_at: datetime


@dataclass(frozen=True, slots=True)
class TVProgress:
    """The latest position chosen by a profile for a TV show."""

    profile_id: str
    media_id: str
    season: int
    episode: int
    updated_at: datetime


@dataclass(frozen=True, slots=True)
class MediaRequest:
    """A profile's request and the latest observation from its provider."""

    id: str
    profile_id: str
    media_id: str
    request_type: MediaType
    provider: str
    provider_instance: str | None
    external_request_id: str | None
    status: RequestStatus
    created_at: datetime
    updated_at: datetime


@dataclass(frozen=True, slots=True)
class Library:
    """A consistent snapshot of local data."""

    revision: int
    household_profile: Profile
    media: tuple[Media, ...] = ()
    collections: tuple[CollectionEntry, ...] = ()
    viewings: tuple[Viewing, ...] = ()
    ratings: tuple[Rating, ...] = ()
    tv_progress: tuple[TVProgress, ...] = ()
    requests: tuple[MediaRequest, ...] = ()
    profiles: tuple[Profile, ...] = ()


def valid_personal_rating(value: object) -> bool:
    """Accept numeric CineScores without accepting booleans or off-step values."""
    return (
        isinstance(value, int | float)
        and not isinstance(value, bool)
        and 1 <= value <= 10
        and value * 2 % 1 == 0
    )


def validate_uuid(value: str) -> None:
    """Require a canonical, locally generated UUID string."""
    if not isinstance(value, str):
        raise ValueError("ID must be a UUID string")
    try:
        parsed = UUID(value)
    except ValueError as err:
        raise ValueError("ID must be a UUID string") from err
    if str(parsed) != value:
        raise ValueError("ID must be a canonical UUID string")


def validate_timestamp(value: datetime) -> None:
    """Require a timezone-aware timestamp."""
    if not isinstance(value, datetime) or value.utcoffset() is None:
        raise ValueError("Timestamp must be timezone-aware")


def validate_position(season: int | None, episode: int | None) -> None:
    """Validate a complete season and episode position."""
    if type(season) is not int or season < 0 or type(episode) is not int or episode < 1:
        raise ValueError("Season must be non-negative and episode must be positive")


def validate_library(library: Library) -> None:
    """Enforce identity, ownership, uniqueness and reference invariants."""
    if type(library.revision) is not int or library.revision < 0:
        raise ValueError("Revision must be a non-negative integer")
    validate_uuid(library.household_profile.id)
    if (
        not isinstance(library.household_profile.name, str)
        or not library.household_profile.name.strip()
    ):
        raise ValueError("Profile name must not be empty")
    if library.household_profile.user_id is not None:
        raise ValueError("The household profile cannot belong to a user")
    profile_ids = {library.household_profile.id}
    user_ids: set[str] = set()
    for profile in library.profiles:
        validate_uuid(profile.id)
        if (
            profile.id in profile_ids
            or not isinstance(profile.name, str)
            or not profile.name.strip()
            or not isinstance(profile.user_id, str)
            or not profile.user_id
            or profile.user_id in user_ids
        ):
            raise ValueError("Duplicate or invalid personal profile")
        profile_ids.add(profile.id)
        user_ids.add(profile.user_id)

    media_by_id: dict[str, Media] = {}
    external_keys: set[tuple[MediaType, str, str]] = set()
    for media in library.media:
        validate_uuid(media.id)
        if media.id in media_by_id or not isinstance(media.media_type, MediaType):
            raise ValueError("Duplicate or invalid media")
        if not isinstance(media.title, str) or not media.title.strip():
            raise ValueError("Media title must not be empty")
        for ref in media.external_ids:
            if (
                not isinstance(ref, ExternalIdentifier)
                or not isinstance(ref.namespace, str)
                or not ref.namespace.strip()
                or ref.namespace != ref.namespace.strip().lower()
                or not isinstance(ref.value, str)
                or not ref.value.strip()
                or ref.value != ref.value.strip()
            ):
                raise ValueError("Invalid external identifier")
            external_key = (media.media_type, ref.namespace, ref.value)
            if external_key in external_keys:
                raise ValueError("Duplicate external identifier")
            external_keys.add(external_key)
        media_by_id[media.id] = media

    membership_keys: set[tuple[str, str, CollectionKind]] = set()
    record_ids: set[str] = set()

    def check_owner(profile_id: str, media_id: str) -> Media:
        if profile_id not in profile_ids or media_id not in media_by_id:
            raise ValueError("Unknown profile or media")
        return media_by_id[media_id]

    def check_personal_owner(profile_id: str, media_id: str) -> Media:
        media = check_owner(profile_id, media_id)
        if profile_id == library.household_profile.id:
            raise ValueError("Personal tracking requires a user profile")
        return media

    for entry in library.collections:
        validate_uuid(entry.id)
        if entry.id in record_ids or not isinstance(entry.kind, CollectionKind):
            raise ValueError("Duplicate or invalid collection entry")
        record_ids.add(entry.id)
        check_owner(entry.profile_id, entry.media_id)
        if entry.profile_id != library.household_profile.id:
            raise ValueError("Collections require the household profile")
        validate_timestamp(entry.added_at)
        membership_key = (entry.profile_id, entry.media_id, entry.kind)
        if membership_key in membership_keys:
            raise ValueError("Duplicate collection membership")
        membership_keys.add(membership_key)

    for viewing in library.viewings:
        validate_uuid(viewing.id)
        if viewing.id in record_ids:
            raise ValueError("Duplicate record ID")
        record_ids.add(viewing.id)
        media = check_personal_owner(viewing.profile_id, viewing.media_id)
        for timestamp in (viewing.watched_at, viewing.created_at, viewing.updated_at):
            validate_timestamp(timestamp)
        if viewing.notes is not None and not isinstance(viewing.notes, str):
            raise ValueError("Viewing notes must be text")
        if viewing.diary_date is not None:
            if not isinstance(viewing.diary_date, str):
                raise ValueError("Invalid diary date")
            try:
                parsed_date = date.fromisoformat(viewing.diary_date)
            except ValueError:
                raise ValueError("Invalid diary date") from None
            if parsed_date.isoformat() != viewing.diary_date:
                raise ValueError("Invalid diary date")
        if viewing.diary_rating is not None and (
            type(viewing.diary_rating) is not int or not 1 <= viewing.diary_rating <= 10
        ):
            raise ValueError("Invalid diary rating")
        if viewing.diary_year is not None and (
            type(viewing.diary_year) is not int
            or not 1800 <= viewing.diary_year <= 9999
        ):
            raise ValueError("Invalid diary year")
        if viewing.diary_url is not None and (
            not isinstance(viewing.diary_url, str) or len(viewing.diary_url) > 500
        ):
            raise ValueError("Invalid diary URL")
        if viewing.season is not None or viewing.episode is not None:
            validate_position(viewing.season, viewing.episode)
            if media.media_type is not MediaType.TV:
                raise ValueError("Episodes can only be recorded for TV shows")

    rating_keys: set[tuple[str, str]] = set()
    for rating in library.ratings:
        check_personal_owner(rating.profile_id, rating.media_id)
        if not valid_personal_rating(rating.value):
            raise ValueError("Rating must be from 1 to 10 in half-point increments")
        validate_timestamp(rating.updated_at)
        rating_key = (rating.profile_id, rating.media_id)
        if rating_key in rating_keys:
            raise ValueError("Duplicate rating")
        rating_keys.add(rating_key)

    progress_keys: set[tuple[str, str]] = set()
    for progress in library.tv_progress:
        media = check_personal_owner(progress.profile_id, progress.media_id)
        if media.media_type is not MediaType.TV:
            raise ValueError("TV progress requires a TV show")
        validate_position(progress.season, progress.episode)
        validate_timestamp(progress.updated_at)
        progress_key = (progress.profile_id, progress.media_id)
        if progress_key in progress_keys:
            raise ValueError("Duplicate TV progress")
        progress_keys.add(progress_key)

    request_ids: set[str] = set()
    request_keys: set[tuple[str, str, str, str | None]] = set()
    external_request_keys: set[tuple[str, str, str | None]] = set()
    for request in library.requests:
        validate_uuid(request.id)
        if request.id in record_ids or request.id in request_ids:
            raise ValueError("Duplicate request record ID")
        request_ids.add(request.id)
        record_ids.add(request.id)
        media = check_owner(request.profile_id, request.media_id)
        if request.profile_id != library.household_profile.id:
            raise ValueError("Requests require the household profile")
        if (
            not isinstance(request.request_type, MediaType)
            or request.request_type is not media.media_type
            or not isinstance(request.provider, str)
            or not request.provider.strip()
            or (
                request.provider_instance is not None
                and (
                    not isinstance(request.provider_instance, str)
                    or len(request.provider_instance) != 64
                    or any(
                        character not in "0123456789abcdef"
                        for character in request.provider_instance
                    )
                )
            )
            or not isinstance(request.status, RequestStatus)
        ):
            raise ValueError("Invalid media request")
        if request.external_request_id is not None:
            if (
                not isinstance(request.external_request_id, str)
                or not request.external_request_id.isascii()
                or not request.external_request_id.isdecimal()
                or request.external_request_id.startswith("0")
            ):
                raise ValueError("Invalid external request ID")
            external_key = (
                request.provider,
                request.external_request_id,
                request.provider_instance,
            )
            if external_key in external_request_keys:
                raise ValueError("Duplicate external request ID")
            external_request_keys.add(external_key)
        for timestamp in (request.created_at, request.updated_at):
            validate_timestamp(timestamp)
        if request.status in {
            RequestStatus.PENDING,
            RequestStatus.APPROVED,
            RequestStatus.AVAILABLE,
            RequestStatus.UNKNOWN,
        }:
            request_key = (
                request.profile_id,
                request.media_id,
                request.provider,
                request.provider_instance,
            )
            if request_key in request_keys:
                raise ValueError("Duplicate active media request")
            request_keys.add(request_key)
