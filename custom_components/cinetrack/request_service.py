"""Application operations coordinating local request records and Jellyseerr."""

import asyncio
from dataclasses import dataclass, replace
from datetime import UTC, datetime
from uuid import uuid4

from .jellyseerr import (
    JellyseerrClient,
    JellyseerrError,
    JellyseerrNotFoundError,
    JellyseerrOutcomeUnknown,
    JellyseerrRequest,
    JellyseerrSearchResult,
    JellyseerrServerChangedError,
    JellyseerrTitleStatus,
    RemoteLibraryStatus,
    RemoteRequestStatus,
)
from .models import (
    Library,
    Media,
    MediaRequest,
    MediaType,
    RequestStatus,
    validate_uuid,
)
from .storage import LibraryRepository, MutationResult, RevisionConflict

_ACTIVE_STATUSES = {
    RequestStatus.PENDING,
    RequestStatus.APPROVED,
    RequestStatus.AVAILABLE,
    RequestStatus.UNKNOWN,
}


@dataclass(frozen=True, slots=True)
class RequestRefreshResult:
    """A request observation, including confirmed removal."""

    value: MediaRequest
    revision: int
    changed: bool
    removed: bool


def _now() -> datetime:
    return datetime.now(UTC)


def _request_status(
    remote: JellyseerrRequest | None,
    library_status: RemoteLibraryStatus,
) -> RequestStatus:
    if (
        library_status
        in {
            RemoteLibraryStatus.AVAILABLE,
            RemoteLibraryStatus.PARTIALLY_AVAILABLE,
        }
        or remote is not None
        and remote.library_status
        in {
            RemoteLibraryStatus.AVAILABLE,
            RemoteLibraryStatus.PARTIALLY_AVAILABLE,
        }
    ):
        return RequestStatus.AVAILABLE
    if remote is None:
        return RequestStatus.UNKNOWN
    return {
        RemoteRequestStatus.PENDING: RequestStatus.PENDING,
        RemoteRequestStatus.APPROVED: RequestStatus.APPROVED,
        RemoteRequestStatus.DECLINED: RequestStatus.DECLINED,
        RemoteRequestStatus.UNKNOWN: RequestStatus.UNKNOWN,
    }[remote.status]


def _latest_request(
    library: Library, profile_id: str, media_id: str, provider_instance: str
) -> MediaRequest | None:
    return max(
        (
            request
            for request in library.requests
            if request.profile_id == profile_id
            and request.media_id == media_id
            and request.provider == "jellyseerr"
            and request.provider_instance == provider_instance
        ),
        key=lambda request: (request.created_at, request.id),
        default=None,
    )


def _media(library: Library, profile_id: str, media_id: str) -> Media:
    validate_uuid(profile_id)
    validate_uuid(media_id)
    if profile_id != library.household_profile.id:
        raise LookupError("Profile not found")
    media = next((item for item in library.media if item.id == media_id), None)
    if media is None:
        raise LookupError("Media not found")
    return media


def _tmdb_id(media: Media) -> str:
    reference = next(
        (item for item in media.external_ids if item.namespace == "tmdb"), None
    )
    if reference is None:
        raise ValueError("A TMDB identifier is required for Jellyseerr requests")
    return reference.value


class RequestService:
    """Prevent duplicate submissions and reconcile uncertain remote outcomes."""

    def __init__(
        self,
        repository: LibraryRepository,
        provider: JellyseerrClient,
        *,
        lock: asyncio.Lock | None = None,
    ) -> None:
        self._repository = repository
        self._provider = provider
        self._lock = lock if lock is not None else asyncio.Lock()

    @property
    def provider_instance(self) -> str:
        """Return the configured Jellyseerr server fingerprint."""
        return self._provider.instance_id

    async def async_search(self, query: str) -> tuple[JellyseerrSearchResult, ...]:
        return await self._provider.async_search(query)

    async def async_get_title_status(
        self, media_type: MediaType, tmdb_id: str
    ) -> JellyseerrTitleStatus:
        return await self._provider.async_get_title_status(media_type, tmdb_id)

    async def _update(
        self,
        record: MediaRequest,
        status: RequestStatus,
        external_request_id: str | None,
        updated_at: datetime | None = None,
    ) -> MutationResult[MediaRequest]:
        for attempt in range(3):
            library = await self._repository.async_load()
            current = next(
                (request for request in library.requests if request.id == record.id),
                None,
            )
            if current is None:
                raise LookupError("Request record not found")
            timestamp = updated_at or (
                current.updated_at
                if current.status is status
                and current.external_request_id == external_request_id
                else _now()
            )
            if (
                current.status is status
                and current.external_request_id == external_request_id
                and current.updated_at == timestamp
            ):
                return MutationResult(current, library.revision, False)
            changed = replace(
                current,
                status=status,
                external_request_id=external_request_id,
                updated_at=timestamp,
            )

            def change(snapshot: Library) -> tuple[Library, MediaRequest]:
                if not any(item.id == changed.id for item in snapshot.requests):
                    raise LookupError("Request record not found")
                return (
                    replace(
                        snapshot,
                        requests=tuple(
                            changed if item.id == changed.id else item
                            for item in snapshot.requests
                        ),
                    ),
                    changed,
                )

            try:
                return await self._repository.async_apply(
                    change, expected_revision=library.revision
                )
            except RevisionConflict:
                if attempt == 2:
                    raise
        raise AssertionError("unreachable")

    async def _append(
        self,
        profile_id: str,
        media: Media,
        status: RequestStatus,
        external_request_id: str | None,
        created_at: datetime | None,
        updated_at: datetime | None,
        *,
        expected_revision: int,
    ) -> MutationResult[MediaRequest]:
        timestamp = _now()
        record = MediaRequest(
            id=str(uuid4()),
            profile_id=profile_id,
            media_id=media.id,
            request_type=media.media_type,
            provider="jellyseerr",
            provider_instance=self.provider_instance,
            external_request_id=external_request_id,
            status=status,
            created_at=created_at or timestamp,
            updated_at=updated_at or timestamp,
        )

        def change(library: Library) -> tuple[Library, MediaRequest]:
            _media(library, profile_id, media.id)
            active = next(
                (
                    request
                    for request in library.requests
                    if request.profile_id == profile_id
                    and request.media_id == media.id
                    and request.provider == "jellyseerr"
                    and request.provider_instance == self.provider_instance
                    and request.status in _ACTIVE_STATUSES
                ),
                None,
            )
            if active is not None:
                return library, active
            return replace(library, requests=(*library.requests, record)), record

        return await self._repository.async_apply(
            change, expected_revision=expected_revision
        )

    async def _remove(self, record: MediaRequest) -> MutationResult[MediaRequest]:
        for attempt in range(3):
            library = await self._repository.async_load()
            current = next(
                (item for item in library.requests if item.id == record.id), None
            )
            if current is None:
                raise LookupError("Request record not found")
            if current != record:
                raise RevisionConflict("CineTrack request has changed")

            def change(snapshot: Library) -> tuple[Library, MediaRequest]:
                return (
                    replace(
                        snapshot,
                        requests=tuple(
                            item for item in snapshot.requests if item.id != record.id
                        ),
                    ),
                    record,
                )

            try:
                return await self._repository.async_apply(
                    change, expected_revision=library.revision
                )
            except RevisionConflict:
                if attempt == 2:
                    raise
        raise AssertionError("unreachable")

    async def _reconcile(
        self, record: MediaRequest, media: Media, *, remove_absent: bool = False
    ) -> RequestRefreshResult:
        if (
            record.provider != "jellyseerr"
            or record.provider_instance != self.provider_instance
        ):
            raise JellyseerrServerChangedError(
                "Request belongs to a different Jellyseerr server"
            )
        remote_title = await self._provider.async_get_title_status(
            media.media_type, _tmdb_id(media)
        )
        remote_request = remote_title.request
        missing_id = False
        if record.external_request_id:
            try:
                remote_request = await self._provider.async_get_request(
                    record.external_request_id
                )
            except JellyseerrNotFoundError:
                missing_id = True
                remote_request = None
        confirmed_absent = missing_id or (
            record.external_request_id is None
            and remote_request is None
            and remote_title.requests_known
            and remote_title.library_status
            not in {
                RemoteLibraryStatus.PENDING,
                RemoteLibraryStatus.PROCESSING,
                RemoteLibraryStatus.UNKNOWN,
            }
        )
        if remove_absent and confirmed_absent:
            removed = await self._remove(record)
            return RequestRefreshResult(
                removed.value, removed.revision, removed.changed, True
            )
        status = _request_status(remote_request, remote_title.library_status)
        if (
            status is RequestStatus.UNKNOWN
            and remote_request is None
            and confirmed_absent
            and remote_title.library_status
            not in {
                RemoteLibraryStatus.PENDING,
                RemoteLibraryStatus.PROCESSING,
                RemoteLibraryStatus.UNKNOWN,
            }
        ):
            status = RequestStatus.FAILED
        updated = await self._update(
            record,
            status,
            remote_request.id if remote_request else record.external_request_id,
            (remote_request.updated_at or remote_request.created_at)
            if remote_request
            else None,
        )
        return RequestRefreshResult(
            updated.value, updated.revision, updated.changed, False
        )

    async def async_create_request(
        self,
        profile_id: str,
        media_id: str,
        *,
        expected_revision: int,
    ) -> MutationResult[MediaRequest]:
        """Check provider state, persist intent, and submit at most once."""
        async with self._lock:
            library = await self._repository.async_load()
            if (
                type(expected_revision) is not int
                or expected_revision != library.revision
            ):
                raise RevisionConflict("CineTrack library revision has changed")
            media = _media(library, profile_id, media_id)
            tmdb_id = _tmdb_id(media)
            latest = _latest_request(
                library, profile_id, media_id, self.provider_instance
            )
            if latest is not None and latest.status in _ACTIVE_STATUSES:
                if latest.status is not RequestStatus.UNKNOWN:
                    return MutationResult(latest, library.revision, False)
                reconciled = await self._reconcile(latest, media)
                if reconciled.value.status in _ACTIVE_STATUSES:
                    return MutationResult(
                        reconciled.value, reconciled.revision, reconciled.changed
                    )
                library = await self._repository.async_load()

            remote = await self._provider.async_get_title_status(
                media.media_type, tmdb_id
            )
            remote_request = remote.request
            if remote.library_status in {
                RemoteLibraryStatus.AVAILABLE,
                RemoteLibraryStatus.PARTIALLY_AVAILABLE,
            }:
                return await self._append(
                    profile_id,
                    media,
                    RequestStatus.AVAILABLE,
                    remote_request.id if remote_request else None,
                    remote_request.created_at if remote_request else None,
                    remote_request.updated_at if remote_request else None,
                    expected_revision=library.revision,
                )
            if (
                remote_request
                and remote_request.status is not RemoteRequestStatus.DECLINED
            ):
                return await self._append(
                    profile_id,
                    media,
                    _request_status(remote_request, remote.library_status),
                    remote_request.id,
                    remote_request.created_at,
                    remote_request.updated_at,
                    expected_revision=library.revision,
                )
            if (
                remote.library_status
                in {RemoteLibraryStatus.PENDING, RemoteLibraryStatus.PROCESSING}
                and remote_request is None
            ):
                return await self._append(
                    profile_id,
                    media,
                    RequestStatus.UNKNOWN,
                    None,
                    None,
                    None,
                    expected_revision=library.revision,
                )

            intent = await self._append(
                profile_id,
                media,
                RequestStatus.UNKNOWN,
                None,
                None,
                None,
                expected_revision=library.revision,
            )
            if intent.value.status is not RequestStatus.UNKNOWN:
                return intent
            try:
                remote_request = await self._provider.async_create_request(
                    media.media_type, tmdb_id
                )
            except JellyseerrOutcomeUnknown:
                return MutationResult(
                    intent.value,
                    (await self._repository.async_load()).revision,
                    True,
                )
            except JellyseerrError:
                await self._update(intent.value, RequestStatus.FAILED, None)
                raise

            updated = await self._update(
                intent.value,
                _request_status(remote_request, remote_request.library_status),
                remote_request.id,
                remote_request.updated_at or remote_request.created_at,
            )
            return MutationResult(
                updated.value,
                (await self._repository.async_load()).revision,
                True,
            )

    async def async_refresh_request(
        self, profile_id: str, request_id: str
    ) -> RequestRefreshResult:
        """Refresh one local request and reconcile uncertain remote outcomes."""
        validate_uuid(profile_id)
        validate_uuid(request_id)
        async with self._lock:
            library = await self._repository.async_load()
            if profile_id != library.household_profile.id:
                raise LookupError("Profile not found")
            record = next(
                (
                    request
                    for request in library.requests
                    if request.id == request_id and request.profile_id == profile_id
                ),
                None,
            )
            if record is None:
                raise LookupError("Request not found")
            media = _media(library, profile_id, record.media_id)
            return await self._reconcile(record, media, remove_absent=True)

    async def async_delete_request(
        self, profile_id: str, request_id: str, *, expected_revision: int
    ) -> MutationResult[MediaRequest]:
        """Cancel a specific remote request before removing its local record."""
        validate_uuid(profile_id)
        validate_uuid(request_id)
        async with self._lock:
            library = await self._repository.async_load()
            if (
                type(expected_revision) is not int
                or expected_revision != library.revision
            ):
                raise RevisionConflict("CineTrack library revision has changed")
            if profile_id != library.household_profile.id:
                raise LookupError("Profile not found")
            record = next(
                (
                    item
                    for item in library.requests
                    if item.id == request_id and item.profile_id == profile_id
                ),
                None,
            )
            if record is None:
                raise LookupError("Request not found")
            if (
                record.provider != "jellyseerr"
                or record.provider_instance != self.provider_instance
            ):
                raise JellyseerrServerChangedError(
                    "Request belongs to a different Jellyseerr server"
                )
            if record.external_request_id:
                try:
                    await self._provider.async_delete_request(
                        record.external_request_id
                    )
                except JellyseerrNotFoundError:
                    pass
            else:
                media = _media(library, profile_id, record.media_id)
                status = await self._provider.async_get_title_status(
                    media.media_type, _tmdb_id(media)
                )
                if (
                    status.request is not None
                    or not status.requests_known
                    or status.library_status
                    in {
                        RemoteLibraryStatus.PENDING,
                        RemoteLibraryStatus.PROCESSING,
                        RemoteLibraryStatus.UNKNOWN,
                    }
                ):
                    raise JellyseerrOutcomeUnknown(
                        "Request cannot be identified; refresh before deleting"
                    )
            return await self._remove(record)
