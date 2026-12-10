"""Local request persistence and safe Jellyseerr submission workflows."""

import asyncio
from datetime import UTC, datetime
from unittest.mock import AsyncMock, patch

import pytest
from homeassistant.core import HomeAssistant

from custom_components.cinetrack.jellyseerr import (
    JellyseerrClient,
    JellyseerrNotFoundError,
    JellyseerrOutcomeUnknown,
    JellyseerrRequest,
    JellyseerrServerChangedError,
    JellyseerrTitleStatus,
    JellyseerrUnavailableError,
    RemoteLibraryStatus,
    RemoteRequestStatus,
)
from custom_components.cinetrack.jellyseerr_runtime import (
    get_request_service,
    remove_request_service,
    set_request_service,
)
from custom_components.cinetrack.models import (
    ExternalIdentifier,
    MediaType,
    RequestStatus,
)
from custom_components.cinetrack.request_service import RequestService
from custom_components.cinetrack.storage import LibraryRepository, RevisionConflict
from custom_components.cinetrack.tracking import TrackingService

pytestmark = pytest.mark.usefixtures("enable_custom_integrations")

_NOW = datetime(2026, 12, 10, 10, 0, tzinfo=UTC)


def _remote_title(
    media_type: MediaType,
    library_status: RemoteLibraryStatus = RemoteLibraryStatus.NOT_FOUND,
    request: JellyseerrRequest | None = None,
) -> JellyseerrTitleStatus:
    return JellyseerrTitleStatus(media_type, "42", library_status, request, True)


def _remote_request(
    status: RemoteRequestStatus = RemoteRequestStatus.PENDING,
    request_id: str = "81",
    library_status: RemoteLibraryStatus = RemoteLibraryStatus.UNKNOWN,
) -> JellyseerrRequest:
    return JellyseerrRequest(request_id, status, library_status, _NOW, _NOW)


async def _service(hass: HomeAssistant, media_type: MediaType = MediaType.MOVIE):
    repository = LibraryRepository(hass)
    profile_id = (await repository.async_load()).default_profile.id
    tracking = TrackingService(repository)
    media = await tracking.async_create_media(
        media_type,
        "Film",
        external_ids=(ExternalIdentifier("tmdb", "42"),),
        expected_revision=0,
    )
    provider = AsyncMock(spec=JellyseerrClient)
    provider.instance_id = "a" * 64
    provider.async_get_title_status.return_value = _remote_title(media_type)
    return (
        repository,
        profile_id,
        media.value,
        provider,
        RequestService(repository, provider),
    )


async def test_request_persists_intent_before_confirmed_submission(hass):
    repository, profile_id, media, provider, service = await _service(hass)

    async def create(_kind: MediaType, _tmdb_id: str) -> JellyseerrRequest:
        before_send = await repository.async_load()
        assert before_send.requests[0].status is RequestStatus.UNKNOWN
        return _remote_request(RemoteRequestStatus.APPROVED)

    provider.async_create_request.side_effect = create
    result = await service.async_create_request(
        profile_id, media.id, expected_revision=1
    )

    assert result.value.status is RequestStatus.APPROVED
    assert result.value.external_request_id == "81"
    assert result.value.request_type is MediaType.MOVIE
    assert result.revision == 3
    assert result.changed
    provider.async_create_request.assert_awaited_once_with(MediaType.MOVIE, "42")
    reloaded = await LibraryRepository(hass).async_load()
    assert reloaded.requests == (result.value,)


async def test_timeout_remains_unknown_and_reconciles_before_retry(hass):
    _, profile_id, media, provider, service = await _service(hass)
    provider.async_create_request.side_effect = JellyseerrOutcomeUnknown("unknown")

    first = await service.async_create_request(
        profile_id, media.id, expected_revision=1
    )
    assert first.value.status is RequestStatus.UNKNOWN
    assert first.value.external_request_id is None

    provider.async_get_title_status.return_value = _remote_title(
        MediaType.MOVIE,
        RemoteLibraryStatus.PROCESSING,
        _remote_request(RemoteRequestStatus.PENDING, "99"),
    )
    second = await service.async_create_request(
        profile_id, media.id, expected_revision=first.revision
    )

    assert second.value.id == first.value.id
    assert second.value.status is RequestStatus.PENDING
    assert second.value.external_request_id == "99"
    provider.async_create_request.assert_awaited_once()


async def test_unknown_outcome_can_retry_only_after_confirmed_absence(hass):
    _, profile_id, media, provider, service = await _service(hass)
    provider.async_create_request.side_effect = [
        JellyseerrOutcomeUnknown("unknown"),
        _remote_request(RemoteRequestStatus.PENDING),
    ]
    first = await service.async_create_request(
        profile_id, media.id, expected_revision=1
    )
    provider.async_get_title_status.return_value = _remote_title(MediaType.MOVIE)

    second = await service.async_create_request(
        profile_id, media.id, expected_revision=first.revision
    )

    assert second.value.id != first.value.id
    assert second.value.status is RequestStatus.PENDING
    library = await service._repository.async_load()
    assert [item.status for item in library.requests] == [
        RequestStatus.FAILED,
        RequestStatus.PENDING,
    ]
    assert provider.async_create_request.await_count == 2


@pytest.mark.parametrize(
    ("library_status", "request_status", "expected_status"),
    [
        (RemoteLibraryStatus.AVAILABLE, None, RequestStatus.AVAILABLE),
        (
            RemoteLibraryStatus.PROCESSING,
            RemoteRequestStatus.PENDING,
            RequestStatus.PENDING,
        ),
    ],
)
async def test_preexisting_library_or_remote_request_prevents_submission(
    hass, library_status, request_status, expected_status
):
    _, profile_id, media, provider, service = await _service(hass)
    remote_request = (
        _remote_request(request_status) if request_status is not None else None
    )
    provider.async_get_title_status.return_value = _remote_title(
        MediaType.MOVIE, library_status, remote_request
    )

    result = await service.async_create_request(
        profile_id, media.id, expected_revision=1
    )

    assert result.value.status is expected_status
    provider.async_create_request.assert_not_awaited()


async def test_duplicate_requests_are_serialized_and_not_resubmitted(hass):
    _, profile_id, media, provider, service = await _service(hass)
    provider.async_create_request.return_value = _remote_request()
    first = await service.async_create_request(
        profile_id, media.id, expected_revision=1
    )

    duplicate = await service.async_create_request(
        profile_id, media.id, expected_revision=first.revision
    )

    assert duplicate.value.id == first.value.id
    assert not duplicate.changed
    provider.async_create_request.assert_awaited_once()


async def test_requests_are_scoped_to_jellyseerr_server_instance(hass):
    repository, profile_id, media, provider_a, service_a = await _service(hass)
    provider_a.async_create_request.return_value = _remote_request()
    request_a = await service_a.async_create_request(
        profile_id, media.id, expected_revision=1
    )

    provider_b = AsyncMock(spec=JellyseerrClient)
    provider_b.instance_id = "b" * 64
    provider_b.async_get_title_status.return_value = _remote_title(MediaType.MOVIE)
    provider_b.async_create_request.return_value = _remote_request(request_id="92")
    service_b = RequestService(repository, provider_b)
    request_b = await service_b.async_create_request(
        profile_id, media.id, expected_revision=request_a.revision
    )

    assert request_b.value.id != request_a.value.id
    assert request_a.value.provider_instance == "a" * 64
    assert request_b.value.provider_instance == "b" * 64
    assert len((await repository.async_load()).requests) == 2
    with pytest.raises(JellyseerrServerChangedError):
        await service_b.async_refresh_request(profile_id, request_a.value.id)
    provider_b.async_get_request.assert_not_awaited()


async def test_concurrent_submission_cannot_create_two_requests(hass):
    _, profile_id, media, provider, service = await _service(hass)
    provider.async_create_request.return_value = _remote_request()
    results = await asyncio.gather(
        service.async_create_request(profile_id, media.id, expected_revision=1),
        service.async_create_request(profile_id, media.id, expected_revision=1),
        return_exceptions=True,
    )

    assert provider.async_create_request.await_count == 1
    assert sum(isinstance(item, RevisionConflict) for item in results) == 1


async def test_reconfiguration_keeps_inflight_submissions_serialized(hass):
    repository, profile_id, media, provider, _ = await _service(hass)
    started = asyncio.Event()
    release = asyncio.Event()

    async def submit(*_args):
        started.set()
        await release.wait()
        return _remote_request()

    provider.async_create_request.side_effect = submit
    with patch(
        "custom_components.cinetrack.jellyseerr_runtime.JellyseerrClient",
        return_value=provider,
    ):
        set_request_service(hass, "entry", repository, "https://example.com", "key")
        first_service = get_request_service(hass, "entry")
        first = asyncio.create_task(
            first_service.async_create_request(
                profile_id, media.id, expected_revision=1
            )
        )
        await asyncio.wait_for(started.wait(), timeout=1)
        remove_request_service(hass, "entry")
        set_request_service(hass, "entry", repository, "https://example.com", "new-key")
        second_service = get_request_service(hass, "entry")
        second = asyncio.create_task(
            second_service.async_create_request(
                profile_id, media.id, expected_revision=2
            )
        )
        await asyncio.sleep(0)
        release.set()
        results = await asyncio.gather(first, second, return_exceptions=True)

    assert provider.async_create_request.await_count == 1
    assert sum(isinstance(result, RevisionConflict) for result in results) == 1


async def test_missing_tmdb_id_and_wrong_profile_are_rejected(hass):
    repository = LibraryRepository(hass)
    profile_id = (await repository.async_load()).default_profile.id
    tracking = TrackingService(repository)
    media = await tracking.async_create_media(
        MediaType.MOVIE, "No provider reference", expected_revision=0
    )
    provider = AsyncMock(spec=JellyseerrClient)
    provider.instance_id = "a" * 64
    service = RequestService(repository, provider)
    with pytest.raises(ValueError, match="TMDB"):
        await service.async_create_request(
            profile_id, media.value.id, expected_revision=1
        )
    with pytest.raises(LookupError):
        await service.async_create_request(
            "00000000-0000-0000-0000-000000000000",
            media.value.id,
            expected_revision=1,
        )


async def test_refresh_removes_missing_id_without_adopting_another_request(hass):
    repository, profile_id, media, provider, service = await _service(hass)
    provider.async_create_request.return_value = _remote_request()
    created = await service.async_create_request(
        profile_id, media.id, expected_revision=1
    )
    provider.async_get_title_status.return_value = _remote_title(
        MediaType.MOVIE, request=_remote_request(request_id="99")
    )
    provider.async_get_request.side_effect = JellyseerrNotFoundError("missing")

    refreshed = await service.async_refresh_request(profile_id, created.value.id)

    assert refreshed.removed
    assert refreshed.value.external_request_id == "81"
    snapshot = await repository.async_load()
    assert snapshot.requests == ()
    assert snapshot.media == (media,)


@pytest.mark.parametrize(
    ("known", "status", "removed"),
    [
        (False, RemoteLibraryStatus.NOT_FOUND, False),
        (True, RemoteLibraryStatus.PENDING, False),
        (True, RemoteLibraryStatus.UNKNOWN, False),
        (True, RemoteLibraryStatus.NOT_FOUND, True),
    ],
)
async def test_refresh_unknown_intent_requires_confirmed_absence(
    hass, known, status, removed
):
    repository, profile_id, media, provider, service = await _service(hass)
    provider.async_create_request.side_effect = JellyseerrOutcomeUnknown("unknown")
    created = await service.async_create_request(
        profile_id, media.id, expected_revision=1
    )
    provider.async_get_title_status.return_value = JellyseerrTitleStatus(
        MediaType.MOVIE, "42", status, None, known
    )

    refreshed = await service.async_refresh_request(profile_id, created.value.id)

    assert refreshed.removed is removed
    snapshot = await repository.async_load()
    assert len(snapshot.requests) == (0 if removed else 1)
    if not removed:
        assert snapshot.requests[0].status is RequestStatus.UNKNOWN


@pytest.mark.parametrize("already_missing", [False, True])
async def test_delete_cancels_remote_then_removes_only_request(hass, already_missing):
    repository, profile_id, media, provider, service = await _service(hass)
    tracking = TrackingService(repository)
    saved = await tracking.async_add_to_watchlist(
        profile_id, media.id, expected_revision=1
    )
    provider.async_create_request.return_value = _remote_request()
    created = await service.async_create_request(
        profile_id, media.id, expected_revision=saved.revision
    )
    if already_missing:
        provider.async_delete_request.side_effect = JellyseerrNotFoundError("missing")

    removed = await service.async_delete_request(
        profile_id, created.value.id, expected_revision=created.revision
    )

    provider.async_delete_request.assert_awaited_once_with("81")
    snapshot = await repository.async_load()
    assert removed.changed and snapshot.requests == ()
    assert snapshot.media == (media,)
    assert snapshot.collections == (saved.value,)


async def test_delete_retains_local_record_on_failure_or_conflict(hass):
    repository, profile_id, media, provider, service = await _service(hass)
    provider.async_create_request.return_value = _remote_request()
    created = await service.async_create_request(
        profile_id, media.id, expected_revision=1
    )
    with pytest.raises(RevisionConflict):
        await service.async_delete_request(
            profile_id, created.value.id, expected_revision=created.revision - 1
        )
    provider.async_delete_request.assert_not_awaited()
    provider.async_delete_request.side_effect = JellyseerrUnavailableError("offline")
    with pytest.raises(JellyseerrUnavailableError):
        await service.async_delete_request(
            profile_id, created.value.id, expected_revision=created.revision
        )
    assert (await repository.async_load()).requests == (created.value,)


async def test_delete_unknown_intent_refuses_unconfirmed_or_other_request(hass):
    repository, profile_id, media, provider, service = await _service(hass)
    provider.async_create_request.side_effect = JellyseerrOutcomeUnknown("unknown")
    created = await service.async_create_request(
        profile_id, media.id, expected_revision=1
    )
    for status in (
        JellyseerrTitleStatus(
            MediaType.MOVIE, "42", RemoteLibraryStatus.NOT_FOUND, None
        ),
        _remote_title(MediaType.MOVIE, request=_remote_request()),
        _remote_title(MediaType.MOVIE, RemoteLibraryStatus.PENDING),
    ):
        provider.async_get_title_status.return_value = status
        with pytest.raises(JellyseerrOutcomeUnknown):
            await service.async_delete_request(
                profile_id, created.value.id, expected_revision=created.revision
            )
    provider.async_delete_request.assert_not_awaited()
    assert (await repository.async_load()).requests == (created.value,)


async def test_delete_rejects_different_provider_instance(hass):
    repository, profile_id, media, provider, service = await _service(hass)
    provider.async_create_request.return_value = _remote_request()
    created = await service.async_create_request(
        profile_id, media.id, expected_revision=1
    )
    provider.instance_id = "b" * 64
    with pytest.raises(JellyseerrServerChangedError):
        await service.async_delete_request(
            profile_id, created.value.id, expected_revision=created.revision
        )
    provider.async_delete_request.assert_not_awaited()
    assert (await repository.async_load()).requests == (created.value,)


async def test_uncertain_intent_is_not_retried_with_incomplete_provider_data(hass):
    _, profile_id, media, provider, service = await _service(hass)
    provider.async_create_request.side_effect = JellyseerrOutcomeUnknown("unknown")
    created = await service.async_create_request(
        profile_id, media.id, expected_revision=1
    )
    provider.async_get_title_status.return_value = JellyseerrTitleStatus(
        MediaType.MOVIE, "42", RemoteLibraryStatus.NOT_FOUND, None
    )
    result = await service.async_create_request(
        profile_id, media.id, expected_revision=created.revision
    )
    assert result.value.status is RequestStatus.UNKNOWN
    provider.async_create_request.assert_awaited_once()
