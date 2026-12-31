"""Versioned, installation-wide storage for CineTrack's local data."""

import asyncio
from collections.abc import Callable
from dataclasses import asdict, dataclass, replace
from datetime import UTC, datetime
from pathlib import Path
from typing import Any
from uuid import UUID, uuid4

from homeassistant.core import CoreState, HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.storage import Store
from homeassistant.util import json as json_util

from .const import (
    SIGNAL_LIBRARY_UPDATED,
    STORAGE_KEY,
    STORAGE_MINOR_VERSION,
    STORAGE_VERSION,
)
from .models import (
    CollectionEntry,
    CollectionKind,
    ExternalIdentifier,
    Library,
    Media,
    MediaRequest,
    MediaType,
    Profile,
    Rating,
    RequestStatus,
    TVProgress,
    Viewing,
    validate_library,
)


class StorageError(HomeAssistantError):
    """Local data cannot be safely loaded or persisted."""


class RevisionConflict(StorageError):
    """A write was based on an outdated library revision."""


def _decode_legacy(data: Any) -> Library:
    """Validate the original profile-only schema."""
    if not isinstance(data, dict) or set(data) != {"revision", "default_profile"}:
        raise StorageError("Invalid CineTrack storage data; restore a backup")
    revision = data["revision"]
    profile = data["default_profile"]
    if (
        type(revision) is not int
        or revision < 0
        or not isinstance(profile, dict)
        or set(profile) != {"id", "name"}
        or not isinstance(profile["id"], str)
        or not isinstance(profile["name"], str)
        or not profile["name"].strip()
    ):
        raise StorageError("Invalid CineTrack storage data; restore a backup")
    try:
        UUID(profile["id"])
    except ValueError:
        raise StorageError("Invalid CineTrack profile ID; restore a backup") from None
    library = Library(revision, Profile(profile["id"], profile["name"]))
    try:
        validate_library(library)
    except ValueError:
        raise StorageError("Invalid CineTrack storage data; restore a backup") from None
    return library


def _record(
    data: Any, keys: set[str], optional: set[str] | None = None
) -> dict[str, Any]:
    optional = optional or set()
    if (
        not isinstance(data, dict)
        or not keys <= data.keys()
        or data.keys() - keys - optional
    ):
        raise ValueError("Invalid record fields")
    return data


def _timestamp(value: str) -> datetime:
    result = datetime.fromisoformat(value)
    if result.utcoffset() is None:
        raise ValueError("Timestamp must be timezone-aware")
    return result.astimezone(UTC)


def _decode(data: Any) -> Library:
    """Decode and validate the current storage schema."""
    try:
        root = _record(
            data,
            {
                "revision",
                "default_profile",
                "media",
                "collections",
                "viewings",
                "ratings",
                "tv_progress",
                "requests",
            },
        )
        profile = _record(root["default_profile"], {"id", "name"})
        for key in (
            "media",
            "collections",
            "viewings",
            "ratings",
            "tv_progress",
            "requests",
        ):
            if not isinstance(root[key], list):
                raise ValueError("Expected record list")
        media = []
        for item in root["media"]:
            item = _record(item, {"id", "media_type", "title"}, {"external_ids"})
            external_ids = item.get("external_ids", [])
            if not isinstance(external_ids, list):
                raise ValueError("Expected external identifier list")
            refs = tuple(
                ExternalIdentifier(**_record(ref, {"namespace", "value"}))
                for ref in external_ids
            )
            media.append(
                Media(item["id"], MediaType(item["media_type"]), item["title"], refs)
            )
        collections = []
        for item in root["collections"]:
            item = _record(item, {"id", "profile_id", "media_id", "kind", "added_at"})
            collections.append(
                CollectionEntry(
                    item["id"],
                    item["profile_id"],
                    item["media_id"],
                    CollectionKind(item["kind"]),
                    _timestamp(item["added_at"]),
                )
            )
        viewings = []
        for item in root["viewings"]:
            item = _record(
                item,
                {
                    "id",
                    "profile_id",
                    "media_id",
                    "watched_at",
                    "created_at",
                    "updated_at",
                },
                {
                    "notes",
                    "season",
                    "episode",
                    "diary_date",
                    "diary_rating",
                    "diary_url",
                    "diary_year",
                },
            )
            viewings.append(
                Viewing(
                    item["id"],
                    item["profile_id"],
                    item["media_id"],
                    _timestamp(item["watched_at"]),
                    _timestamp(item["created_at"]),
                    _timestamp(item["updated_at"]),
                    item.get("notes"),
                    item.get("season"),
                    item.get("episode"),
                    item.get("diary_date"),
                    item.get("diary_rating"),
                    item.get("diary_url"),
                    item.get("diary_year"),
                )
            )
        ratings = []
        for item in root["ratings"]:
            item = _record(item, {"profile_id", "media_id", "value", "updated_at"})
            ratings.append(
                Rating(
                    item["profile_id"],
                    item["media_id"],
                    item["value"],
                    _timestamp(item["updated_at"]),
                )
            )
        progress = []
        for item in root["tv_progress"]:
            item = _record(
                item, {"profile_id", "media_id", "season", "episode", "updated_at"}
            )
            progress.append(
                TVProgress(
                    item["profile_id"],
                    item["media_id"],
                    item["season"],
                    item["episode"],
                    _timestamp(item["updated_at"]),
                )
            )
        requests = []
        for item in root["requests"]:
            item = _record(
                item,
                {
                    "id",
                    "profile_id",
                    "media_id",
                    "request_type",
                    "provider",
                    "provider_instance",
                    "external_request_id",
                    "status",
                    "created_at",
                    "updated_at",
                },
            )
            requests.append(
                MediaRequest(
                    item["id"],
                    item["profile_id"],
                    item["media_id"],
                    MediaType(item["request_type"]),
                    item["provider"],
                    item["provider_instance"],
                    item["external_request_id"],
                    RequestStatus(item["status"]),
                    _timestamp(item["created_at"]),
                    _timestamp(item["updated_at"]),
                )
            )
        library = Library(
            root["revision"],
            Profile(profile["id"], profile["name"]),
            tuple(media),
            tuple(collections),
            tuple(viewings),
            tuple(ratings),
            tuple(progress),
            tuple(requests),
        )
        validate_library(library)
        return library
    except (ValueError, TypeError, KeyError):
        raise StorageError("Invalid CineTrack storage data; restore a backup") from None


def _encode(library: Library) -> dict[str, Any]:
    def convert(value: Any) -> Any:
        if isinstance(value, datetime):
            return value.astimezone(UTC).isoformat()
        if isinstance(value, dict):
            return {key: convert(item) for key, item in value.items()}
        if isinstance(value, list | tuple):
            return [convert(item) for item in value]
        return value

    return convert(asdict(library))


type SchemaVersion = tuple[int, int]
_CURRENT_SCHEMA: SchemaVersion = (STORAGE_VERSION, STORAGE_MINOR_VERSION)


def _migrate_1_1_to_2_1(data: Any) -> dict[str, Any]:
    """Convert the validated profile-only schema to tracking schema 2.1."""
    encoded = _encode(_decode_legacy(data))
    encoded.pop("requests")
    return encoded


def _migrate_2_1_to_2_2(data: Any) -> dict[str, Any]:
    """Add the empty request collection while validating existing records."""
    root = _record(
        data,
        {
            "revision",
            "default_profile",
            "media",
            "collections",
            "viewings",
            "ratings",
            "tv_progress",
        },
    )
    return _encode(_decode({**root, "requests": []}))


def _migrate_2_2_to_2_3(data: Any) -> dict[str, Any]:
    """Associate existing request observations with no specific server."""
    root = _record(
        data,
        {
            "revision",
            "default_profile",
            "media",
            "collections",
            "viewings",
            "ratings",
            "tv_progress",
            "requests",
        },
    )
    requests = []
    for item in root["requests"]:
        record = _record(
            item,
            {
                "id",
                "profile_id",
                "media_id",
                "request_type",
                "provider",
                "external_request_id",
                "status",
                "created_at",
                "updated_at",
            },
        )
        requests.append({**record, "provider_instance": None})
    return _encode(_decode({**root, "requests": requests}))


_MIGRATIONS: dict[
    SchemaVersion, tuple[SchemaVersion, Callable[[Any], dict[str, Any]]]
] = {
    (1, 1): ((2, 1), _migrate_1_1_to_2_1),
    (2, 1): ((2, 2), _migrate_2_1_to_2_2),
    (2, 2): ((2, 3), _migrate_2_2_to_2_3),
    (2, 3): ((2, 4), lambda data: _encode(_decode(data))),
}


def _migrate(version: SchemaVersion, data: Any) -> Library:
    """Apply each defined transition in memory before any Store write."""
    seen: set[SchemaVersion] = set()
    while version != _CURRENT_SCHEMA:
        if version in seen or version not in _MIGRATIONS:
            raise StorageError("Unsupported CineTrack storage migration")
        seen.add(version)
        next_version, migrate = _MIGRATIONS[version]
        try:
            data = migrate(data)
        except (StorageError, ValueError, TypeError, KeyError):
            raise StorageError(
                "CineTrack storage migration failed; restore a backup"
            ) from None
        version = next_version
    try:
        return _decode(data)
    except StorageError:
        if seen:
            raise StorageError(
                "CineTrack storage migration failed; restore a backup"
            ) from None
        raise


def _check_file(path: str) -> tuple[SchemaVersion | None, Library | None]:
    """Reject corrupt or unsupported envelopes before Store can replace them."""
    if not Path(path).exists():
        return None, None
    envelope = json_util.load_json(path)
    if not isinstance(envelope, dict) or not envelope:
        raise StorageError("Invalid CineTrack storage file; restore a backup")
    major, minor = envelope.get("version"), envelope.get("minor_version", 1)
    if type(major) is not int or type(minor) is not int:
        raise StorageError(
            "Unsupported CineTrack storage version; use a compatible version "
            "or restore a backup"
        )
    version = (major, minor)
    if version != _CURRENT_SCHEMA and version not in _MIGRATIONS:
        raise StorageError(
            "Unsupported CineTrack storage version; use a compatible version "
            "or restore a backup"
        )
    if (
        "data" not in envelope
        or envelope.keys() - {"version", "minor_version", "key", "data"}
        or ("key" in envelope and envelope["key"] != STORAGE_KEY)
    ):
        raise StorageError("Invalid CineTrack storage file; restore a backup")
    return version, _migrate(version, envelope["data"])


class _LibraryStore(Store[dict[str, Any]]):
    """Prevent implicit Store migrations based on stale cached data."""

    async def _async_migrate_func(
        self, old_major_version: int, old_minor_version: int, old_data: Any
    ) -> dict[str, Any]:
        raise StorageError("CineTrack storage requires an explicit migration or reload")


@dataclass(frozen=True, slots=True)
class MutationResult[T]:
    """A mutation's result and committed library revision."""

    value: T
    revision: int
    changed: bool


class LibraryRepository:
    """Serialize access to one installation-wide library."""

    def __init__(self, hass: HomeAssistant) -> None:
        """Create a repository without loading data."""
        self._hass = hass
        self._lock = asyncio.Lock()
        self._store = self._new_store()
        self._library: Library | None = None
        self._healthy = True
        self._closed = False

    def _new_store(self) -> Store[dict[str, Any]]:
        return _LibraryStore(
            self._hass,
            STORAGE_VERSION,
            STORAGE_KEY,
            private=True,
            atomic_writes=True,
            minor_version=STORAGE_MINOR_VERSION,
        )

    async def _read(self, store: Store[dict[str, Any]]) -> Library | None:
        version, disk_library = await self._hass.async_add_executor_job(
            _check_file, store.path
        )
        if version is not None and version != _CURRENT_SCHEMA:
            raise StorageError("CineTrack storage migration could not be verified")
        data = await store.async_load()
        if version is not None and data is None:
            raise StorageError(
                "CineTrack storage could not be loaded; restore a backup"
            )
        library = None if data is None else _decode(data)
        if version is not None and library != disk_library:
            raise StorageError("CineTrack storage cache does not match disk; reload")
        return library

    async def _persist(self, library: Library) -> None:
        if self._hass.state is CoreState.stopping:
            raise StorageError("Cannot save CineTrack data while Home Assistant stops")
        validate_library(library)
        # HA Store can log write failures without raising; verify a fresh read.
        self._healthy = False
        try:
            await self._store.async_save(_encode(library))
            if await self._read(self._new_store()) != library:
                raise StorageError("CineTrack data could not be verified after saving")
            self._library = library
            self._healthy = True
        finally:
            if not self._healthy:
                async_dispatcher_send(self._hass, SIGNAL_LIBRARY_UPDATED, None)

    async def async_load(self) -> Library:
        """Load the library or create the initial default profile."""
        async with self._lock:
            if self._closed or not self._healthy:
                raise StorageError("CineTrack storage requires a reload")
            if self._library is not None:
                return self._library
            version, migrated = await self._hass.async_add_executor_job(
                _check_file, self._store.path
            )
            if version is not None and version != _CURRENT_SCHEMA:
                if migrated is None:
                    raise StorageError("CineTrack storage migration is invalid")
                await self._persist(migrated)
                return migrated
            library = await self._read(self._store)
            if library is None:
                library = Library(0, Profile(str(uuid4()), "Default"))
                await self._persist(library)
            else:
                self._library = library
            return library

    async def async_apply[T](
        self,
        change: Callable[[Library], tuple[Library, T]],
        *,
        expected_revision: int,
    ) -> MutationResult[T]:
        """Validate and atomically commit a revision-checked domain change."""
        async with self._lock:
            if self._closed or not self._healthy or self._library is None:
                raise StorageError("CineTrack storage is not available; reload it")
            current = self._library
            if (
                type(expected_revision) is not int
                or expected_revision != current.revision
            ):
                raise RevisionConflict("CineTrack library revision has changed")
            updated, value = change(current)
            if updated.revision != current.revision:
                raise ValueError("Domain changes cannot set the revision")
            validate_library(updated)
            if updated == current:
                return MutationResult(value, current.revision, False)
            updated = replace(updated, revision=current.revision + 1)
            await self._persist(updated)
            async_dispatcher_send(self._hass, SIGNAL_LIBRARY_UPDATED, updated)
            return MutationResult(value, updated.revision, True)

    async def async_close(self) -> None:
        """Wait for in-flight operations and prevent use after entry unload."""
        async with self._lock:
            self._closed = True

    async def async_set_profile_name(
        self, name: str, *, expected_revision: int
    ) -> Library:
        """Save a default-profile name using optimistic revision checking."""
        if not isinstance(name, str) or not name.strip():
            raise ValueError("Profile name must not be empty")

        def change(library: Library) -> tuple[Library, Library]:
            updated = replace(
                library,
                default_profile=Profile(library.default_profile.id, name.strip()),
            )
            return updated, updated

        result = await self.async_apply(change, expected_revision=expected_revision)
        return replace(result.value, revision=result.revision)
