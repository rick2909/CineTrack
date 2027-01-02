"""Local application operations for CineTrack tracking."""

from dataclasses import dataclass, replace
from datetime import UTC, datetime
from enum import Enum
from uuid import uuid4

from .models import (
    CollectionEntry,
    CollectionKind,
    ExternalIdentifier,
    Library,
    Media,
    MediaRequest,
    MediaType,
    Rating,
    TVProgress,
    Viewing,
    valid_personal_rating,
    validate_position,
    validate_timestamp,
    validate_uuid,
)
from .storage import LibraryRepository, MutationResult


@dataclass(frozen=True, slots=True)
class RecentCollectionItem:
    """A collection membership and its local media projection."""

    media: Media
    added_at: datetime


@dataclass(frozen=True, slots=True)
class ViewingHistoryItem:
    """A viewing joined to its local title and current personal rating."""

    viewing: Viewing
    media: Media
    rating: Rating | None


@dataclass(frozen=True, slots=True)
class RequestHistoryItem:
    """A local request joined to the media it references."""

    request: MediaRequest
    media: Media


class _Unset(Enum):
    VALUE = 0


def _now() -> datetime:
    return datetime.now(UTC)


def _utc(value: datetime) -> datetime:
    validate_timestamp(value)
    return value.astimezone(UTC)


def _profile(library: Library, profile_id: str) -> None:
    validate_uuid(profile_id)
    if profile_id != library.household_profile.id and not any(
        profile.id == profile_id for profile in library.profiles
    ):
        raise LookupError("Profile not found")


def _media(library: Library, media_id: str) -> Media:
    validate_uuid(media_id)
    for media in library.media:
        if media.id == media_id:
            return media
    raise LookupError("Media not found")


def _viewing(library: Library, profile_id: str, viewing_id: str) -> Viewing:
    validate_uuid(viewing_id)
    for viewing in library.viewings:
        if viewing.id == viewing_id and viewing.profile_id == profile_id:
            return viewing
    raise LookupError("Viewing not found")


def _membership(
    library: Library, profile_id: str, kind: CollectionKind
) -> tuple[Media, ...]:
    ids = {
        e.media_id
        for e in library.collections
        if e.profile_id == library.household_profile.id and e.kind is kind
    }
    return tuple(media for media in library.media if media.id in ids)


def _history(library: Library, profile_id: str) -> tuple[Viewing, ...]:
    return tuple(
        sorted(
            (v for v in library.viewings if v.profile_id == profile_id),
            key=lambda v: (v.watched_at, v.id),
            reverse=True,
        )
    )


def _watched(library: Library, profile_id: str, watched: bool) -> tuple[Media, ...]:
    media_by_id = {media.id: media for media in library.media}
    ids = {
        viewing.media_id
        for viewing in library.viewings
        if viewing.profile_id == profile_id
        and (
            media_by_id[viewing.media_id].media_type is MediaType.MOVIE
            or viewing.season is None
            and viewing.episode is None
        )
    }
    return tuple(media for media in library.media if (media.id in ids) == watched)


class TrackingService:
    """Apply validated local tracking operations to the existing repository."""

    def __init__(self, repository: LibraryRepository) -> None:
        self._repository = repository

    async def async_snapshot(self, profile_id: str | None = None) -> Library:
        """Return one consistent snapshot, validating an optional profile."""
        library = await self._repository.async_load()
        if profile_id is not None:
            _profile(library, profile_id)
        return library

    async def async_query(
        self, command: str, profile_id: str | None = None, argument: str = ""
    ) -> tuple[int, object]:
        """Read a projection and its revision from the same immutable snapshot."""
        library = await self.async_snapshot(profile_id)
        profile = library.household_profile.id if profile_id is None else profile_id
        if command == "overview":
            selected_profile = next(
                (item for item in library.profiles if item.id == profile),
                library.household_profile,
            )
            value: object = {
                "profile": selected_profile,
                "counts": {
                    "library": len(
                        _membership(library, profile, CollectionKind.LIBRARY)
                    ),
                    "watchlist": len(
                        _membership(library, profile, CollectionKind.WATCHLIST)
                    ),
                    "watched": len(_watched(library, profile, True)),
                    "viewings": len(_history(library, profile)),
                },
            }
        elif command == "search":
            value = tuple(
                m for m in library.media if argument.casefold() in m.title.casefold()
            )
        elif command in {"library", "watchlist"}:
            value = _membership(library, profile, CollectionKind(command))
        elif command == "history":
            value = _history(library, profile)
        elif command == "history/detailed":
            media_by_id = {media.id: media for media in library.media}
            ratings_by_media = {
                rating.media_id: rating
                for rating in library.ratings
                if rating.profile_id == profile
            }
            value = tuple(
                ViewingHistoryItem(
                    viewing,
                    media_by_id[viewing.media_id],
                    ratings_by_media.get(viewing.media_id),
                )
                for viewing in _history(library, profile)
            )
        elif command == "media/list":
            value = library.media
        elif command == "requests":
            media_by_id = {media.id: media for media in library.media}
            requests = sorted(
                (
                    request
                    for request in library.requests
                    if request.profile_id == library.household_profile.id
                ),
                key=lambda request: (request.created_at, request.id),
                reverse=True,
            )
            value = tuple(
                RequestHistoryItem(request, media_by_id[request.media_id])
                for request in requests
            )
        elif command == "collection/recent":
            kind = CollectionKind(argument)
            media_by_id = {media.id: media for media in library.media}
            entries = sorted(
                (
                    entry
                    for entry in library.collections
                    if entry.profile_id == library.household_profile.id
                    and entry.kind is kind
                ),
                key=lambda entry: (entry.added_at, entry.id),
                reverse=True,
            )
            value = tuple(
                RecentCollectionItem(media_by_id[entry.media_id], entry.added_at)
                for entry in entries
            )
        elif command == "details":
            media = _media(library, argument)
            value = {
                "media": media,
                "rating": next(
                    (
                        r
                        for r in library.ratings
                        if r.profile_id == profile and r.media_id == media.id
                    ),
                    None,
                ),
                "progress": next(
                    (
                        p
                        for p in library.tv_progress
                        if p.profile_id == profile and p.media_id == media.id
                    ),
                    None,
                ),
                "in_library": any(
                    entry.profile_id == library.household_profile.id
                    and entry.media_id == media.id
                    and entry.kind is CollectionKind.LIBRARY
                    for entry in library.collections
                ),
                "in_watchlist": any(
                    entry.profile_id == library.household_profile.id
                    and entry.media_id == media.id
                    and entry.kind is CollectionKind.WATCHLIST
                    for entry in library.collections
                ),
                "viewings": tuple(
                    viewing
                    for viewing in _history(library, profile)
                    if viewing.media_id == media.id
                ),
            }
        else:
            raise ValueError("Invalid query")
        return library.revision, value

    async def async_find_media_by_external_id(
        self, profile_id: str, media_type: MediaType, namespace: str, value: str
    ) -> tuple[int, Media | None]:
        """Find a locally registered title by one provider-neutral reference."""
        library = await self.async_snapshot(profile_id)
        if not isinstance(media_type, MediaType):
            raise ValueError("Invalid media type")
        if not isinstance(namespace, str) or not namespace.strip():
            raise ValueError("Invalid external identifier namespace")
        if not isinstance(value, str) or not value.strip():
            raise ValueError("Invalid external identifier value")
        media = next(
            (
                media
                for media in library.media
                if media.media_type is media_type
                and any(
                    identifier.namespace == namespace and identifier.value == value
                    for identifier in media.external_ids
                )
            ),
            None,
        )
        return library.revision, media

    async def async_create_media(
        self,
        media_type: MediaType,
        title: str,
        *,
        external_ids: tuple[ExternalIdentifier, ...] = (),
        expected_revision: int,
    ) -> MutationResult[Media]:
        """Register a local media identity, without creating personal records."""
        if not isinstance(media_type, MediaType):
            raise ValueError("Invalid media type")
        if not isinstance(title, str) or not title.strip():
            raise ValueError("Media title must not be empty")
        if not isinstance(external_ids, tuple):
            raise ValueError("External identifiers must be a tuple")
        media = Media(str(uuid4()), media_type, title.strip(), external_ids)

        def change(library: Library) -> tuple[Library, Media]:
            return replace(library, media=(*library.media, media)), media

        return await self._repository.async_apply(
            change, expected_revision=expected_revision
        )

    async def async_get_media(self, media_id: str) -> Media:
        """Look up media by its local ID."""
        return _media(await self._repository.async_load(), media_id)

    async def _set_membership(
        self,
        profile_id: str,
        media_id: str,
        kind: CollectionKind,
        present: bool,
        expected_revision: int,
    ) -> MutationResult[CollectionEntry | None]:
        def change(library: Library) -> tuple[Library, CollectionEntry | None]:
            _profile(library, profile_id)
            _media(library, media_id)
            household = library.household_profile.id
            existing = next(
                (
                    entry
                    for entry in library.collections
                    if entry.profile_id == household
                    and entry.media_id == media_id
                    and entry.kind is kind
                ),
                None,
            )
            if present and existing is None:
                entry = CollectionEntry(str(uuid4()), household, media_id, kind, _now())
                return replace(
                    library, collections=(*library.collections, entry)
                ), entry
            if not present and existing is not None:
                return replace(
                    library,
                    collections=tuple(
                        entry
                        for entry in library.collections
                        if entry.id != existing.id
                    ),
                ), None
            return library, existing if present else None

        return await self._repository.async_apply(
            change, expected_revision=expected_revision
        )

    async def async_add_to_library(
        self, profile_id: str, media_id: str, *, expected_revision: int
    ) -> MutationResult[CollectionEntry | None]:
        return await self._set_membership(
            profile_id, media_id, CollectionKind.LIBRARY, True, expected_revision
        )

    async def async_remove_from_library(
        self, profile_id: str, media_id: str, *, expected_revision: int
    ) -> MutationResult[CollectionEntry | None]:
        return await self._set_membership(
            profile_id, media_id, CollectionKind.LIBRARY, False, expected_revision
        )

    async def async_add_to_watchlist(
        self, profile_id: str, media_id: str, *, expected_revision: int
    ) -> MutationResult[CollectionEntry | None]:
        return await self._set_membership(
            profile_id, media_id, CollectionKind.WATCHLIST, True, expected_revision
        )

    async def async_remove_from_watchlist(
        self, profile_id: str, media_id: str, *, expected_revision: int
    ) -> MutationResult[CollectionEntry | None]:
        return await self._set_membership(
            profile_id, media_id, CollectionKind.WATCHLIST, False, expected_revision
        )

    async def async_record_viewing(
        self,
        profile_id: str,
        media_id: str,
        watched_at: datetime,
        *,
        notes: str | None = None,
        season: int | None = None,
        episode: int | None = None,
        expected_revision: int,
    ) -> MutationResult[Viewing]:
        watched_at = _utc(watched_at)

        def change(library: Library) -> tuple[Library, Viewing]:
            _profile(library, profile_id)
            _media(library, media_id)
            now = _now()
            viewing = Viewing(
                str(uuid4()),
                profile_id,
                media_id,
                watched_at,
                now,
                now,
                notes,
                season,
                episode,
            )
            return replace(library, viewings=(*library.viewings, viewing)), viewing

        return await self._repository.async_apply(
            change, expected_revision=expected_revision
        )

    async def async_mark_movie_watched(
        self,
        profile_id: str,
        media_id: str,
        watched_at: datetime,
        *,
        expected_revision: int,
    ) -> MutationResult[Viewing]:
        """Create a first viewing only; use record_viewing for rewatches."""
        watched_at = _utc(watched_at)

        def change(library: Library) -> tuple[Library, Viewing]:
            _profile(library, profile_id)
            if _media(library, media_id).media_type is not MediaType.MOVIE:
                raise ValueError("Mark movie watched requires a movie")
            existing = next(
                (
                    v
                    for v in library.viewings
                    if v.profile_id == profile_id and v.media_id == media_id
                ),
                None,
            )
            if existing is not None:
                return library, existing
            now = _now()
            viewing = Viewing(str(uuid4()), profile_id, media_id, watched_at, now, now)
            return replace(library, viewings=(*library.viewings, viewing)), viewing

        return await self._repository.async_apply(
            change, expected_revision=expected_revision
        )

    async def async_update_viewing(
        self,
        profile_id: str,
        viewing_id: str,
        watched_at: datetime,
        *,
        notes: str | None | _Unset = _Unset.VALUE,
        season: int | None | _Unset = _Unset.VALUE,
        episode: int | None | _Unset = _Unset.VALUE,
        expected_revision: int,
    ) -> MutationResult[Viewing]:
        """Change supplied fields, preserving omitted optional fields."""
        watched_at = _utc(watched_at)

        def change(library: Library) -> tuple[Library, Viewing]:
            _profile(library, profile_id)
            old = _viewing(library, profile_id, viewing_id)
            new_notes = old.notes if notes is _Unset.VALUE else notes
            new_season = old.season if season is _Unset.VALUE else season
            new_episode = old.episode if episode is _Unset.VALUE else episode
            if (old.watched_at, old.notes, old.season, old.episode) == (
                watched_at,
                new_notes,
                new_season,
                new_episode,
            ):
                return library, old
            updated = replace(
                old,
                watched_at=watched_at,
                notes=new_notes,
                season=new_season,
                episode=new_episode,
                updated_at=_now(),
            )
            return replace(
                library,
                viewings=tuple(
                    updated if v.id == viewing_id else v for v in library.viewings
                ),
            ), updated

        return await self._repository.async_apply(
            change, expected_revision=expected_revision
        )

    async def async_remove_viewing(
        self, profile_id: str, viewing_id: str, *, expected_revision: int
    ) -> MutationResult[None]:
        def change(library: Library) -> tuple[Library, None]:
            _profile(library, profile_id)
            _viewing(library, profile_id, viewing_id)
            return replace(
                library,
                viewings=tuple(v for v in library.viewings if v.id != viewing_id),
            ), None

        return await self._repository.async_apply(
            change, expected_revision=expected_revision
        )

    async def _write_rating(
        self,
        profile_id: str,
        media_id: str,
        value: float,
        update: bool,
        expected_revision: int,
    ) -> MutationResult[Rating]:
        if not valid_personal_rating(value):
            raise ValueError("Rating must be from 1 to 10 in half-point increments")

        def change(library: Library) -> tuple[Library, Rating]:
            _profile(library, profile_id)
            _media(library, media_id)
            old = next(
                (
                    r
                    for r in library.ratings
                    if r.profile_id == profile_id and r.media_id == media_id
                ),
                None,
            )
            if old is not None and not update and old.value != value:
                raise ValueError("Rating already exists; use update_rating")
            if old is None and update:
                raise LookupError("Rating not found")
            if old is not None and old.value == value:
                return library, old
            rating = Rating(profile_id, media_id, value, _now())
            return replace(
                library,
                ratings=tuple(r for r in library.ratings if r != old) + (rating,),
            ), rating

        return await self._repository.async_apply(
            change, expected_revision=expected_revision
        )

    async def async_set_rating(
        self, profile_id: str, media_id: str, value: float, *, expected_revision: int
    ) -> MutationResult[Rating]:
        return await self._write_rating(
            profile_id, media_id, value, False, expected_revision
        )

    async def async_update_rating(
        self, profile_id: str, media_id: str, value: float, *, expected_revision: int
    ) -> MutationResult[Rating]:
        return await self._write_rating(
            profile_id, media_id, value, True, expected_revision
        )

    async def async_remove_rating(
        self, profile_id: str, media_id: str, *, expected_revision: int
    ) -> MutationResult[None]:
        def change(library: Library) -> tuple[Library, None]:
            _profile(library, profile_id)
            _media(library, media_id)
            return replace(
                library,
                ratings=tuple(
                    r
                    for r in library.ratings
                    if (r.profile_id, r.media_id) != (profile_id, media_id)
                ),
            ), None

        return await self._repository.async_apply(
            change, expected_revision=expected_revision
        )

    async def async_set_tv_progress(
        self,
        profile_id: str,
        media_id: str,
        season: int,
        episode: int,
        *,
        expected_revision: int,
    ) -> MutationResult[TVProgress]:
        validate_position(season, episode)

        def change(library: Library) -> tuple[Library, TVProgress]:
            _profile(library, profile_id)
            if _media(library, media_id).media_type is not MediaType.TV:
                raise ValueError("TV progress requires a TV show")
            old = next(
                (
                    p
                    for p in library.tv_progress
                    if p.profile_id == profile_id and p.media_id == media_id
                ),
                None,
            )
            if old is not None and (old.season, old.episode) == (season, episode):
                return library, old
            progress = TVProgress(profile_id, media_id, season, episode, _now())
            return replace(
                library,
                tv_progress=tuple(p for p in library.tv_progress if p != old)
                + (progress,),
            ), progress

        return await self._repository.async_apply(
            change, expected_revision=expected_revision
        )

    async def _list_membership(
        self, profile_id: str, kind: CollectionKind
    ) -> tuple[Media, ...]:
        library = await self._repository.async_load()
        _profile(library, profile_id)
        return _membership(library, profile_id, kind)

    async def async_get_library(self, profile_id: str) -> tuple[Media, ...]:
        return await self._list_membership(profile_id, CollectionKind.LIBRARY)

    async def async_get_watchlist(self, profile_id: str) -> tuple[Media, ...]:
        return await self._list_membership(profile_id, CollectionKind.WATCHLIST)

    async def async_get_viewing_history(self, profile_id: str) -> tuple[Viewing, ...]:
        library = await self._repository.async_load()
        _profile(library, profile_id)
        return _history(library, profile_id)

    async def _watched(self, profile_id: str, watched: bool) -> tuple[Media, ...]:
        library = await self._repository.async_load()
        _profile(library, profile_id)
        return _watched(library, profile_id, watched)

    async def async_get_watched(self, profile_id: str) -> tuple[Media, ...]:
        return await self._watched(profile_id, True)

    async def async_get_unwatched(self, profile_id: str) -> tuple[Media, ...]:
        return await self._watched(profile_id, False)

    async def async_get_rating(self, profile_id: str, media_id: str) -> Rating | None:
        library = await self._repository.async_load()
        _profile(library, profile_id)
        _media(library, media_id)
        return next(
            (
                r
                for r in library.ratings
                if r.profile_id == profile_id and r.media_id == media_id
            ),
            None,
        )

    async def async_get_tv_progress(
        self, profile_id: str, media_id: str
    ) -> TVProgress | None:
        library = await self._repository.async_load()
        _profile(library, profile_id)
        if _media(library, media_id).media_type is not MediaType.TV:
            raise ValueError("TV progress requires a TV show")
        return next(
            (
                p
                for p in library.tv_progress
                if p.profile_id == profile_id and p.media_id == media_id
            ),
            None,
        )
