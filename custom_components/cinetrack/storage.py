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
from homeassistant.helpers.storage import Store
from homeassistant.util import json as json_util

from .const import STORAGE_KEY, STORAGE_VERSION
from .models import (
    CollectionEntry,
    CollectionKind,
    ExternalIdentifier,
    Library,
    Media,
    MediaType,
    Profile,
    Rating,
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
    except ValueError as err:
        raise StorageError("Invalid CineTrack profile ID; restore a backup") from err
    library = Library(revision, Profile(profile["id"], profile["name"]))
    try:
        validate_library(library)
    except ValueError as err:
        raise StorageError("Invalid CineTrack storage data; restore a backup") from err
    return library


def _record(data: Any, keys: set[str]) -> dict[str, Any]:
    if not isinstance(data, dict) or set(data) != keys:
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
            },
        )
        profile = _record(root["default_profile"], {"id", "name"})
        for key in ("media", "collections", "viewings", "ratings", "tv_progress"):
            if not isinstance(root[key], list):
                raise ValueError("Expected record list")
        media = []
        for item in root["media"]:
            item = _record(item, {"id", "media_type", "title", "external_ids"})
            if not isinstance(item["external_ids"], list):
                raise ValueError("Expected external identifier list")
            refs = tuple(
                ExternalIdentifier(**_record(ref, {"namespace", "value"}))
                for ref in item["external_ids"]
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
                    "notes",
                    "season",
                    "episode",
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
                    item["notes"],
                    item["season"],
                    item["episode"],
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
        library = Library(
            root["revision"],
            Profile(profile["id"], profile["name"]),
            tuple(media),
            tuple(collections),
            tuple(viewings),
            tuple(ratings),
            tuple(progress),
        )
        validate_library(library)
        return library
    except (ValueError, TypeError, KeyError) as err:
        raise StorageError("Invalid CineTrack storage data; restore a backup") from err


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


def _check_file(path: str) -> tuple[int | None, Library | None]:
    """Reject corrupt or unsupported envelopes before Store can replace them."""
    if not Path(path).exists():
        return None, None
    envelope = json_util.load_json(path)
    if not isinstance(envelope, dict) or not envelope:
        raise StorageError("Invalid CineTrack storage file; restore a backup")
    if (
        type(envelope.get("version")) is not int
        or envelope["version"] not in (1, STORAGE_VERSION)
        or type(envelope.get("minor_version", 1)) is not int
        or envelope.get("minor_version", 1) != 1
    ):
        raise StorageError(
            "Unsupported CineTrack storage version; use a compatible version "
            "or restore a backup"
        )
    if "data" not in envelope:
        raise StorageError("Invalid CineTrack storage file; restore a backup")
    if envelope["version"] == 1:
        return 1, _decode_legacy(envelope["data"])
    return STORAGE_VERSION, _decode(envelope["data"])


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

    def _new_store(self) -> Store[dict[str, Any]]:
        return _LibraryStore(
            self._hass,
            STORAGE_VERSION,
            STORAGE_KEY,
            private=True,
            atomic_writes=True,
        )

    async def _read(self, store: Store[dict[str, Any]]) -> Library | None:
        version, _ = await self._hass.async_add_executor_job(_check_file, store.path)
        if version == 1:
            raise StorageError("CineTrack storage migration could not be verified")
        data = await store.async_load()
        if version is not None and data is None:
            raise StorageError(
                "CineTrack storage could not be loaded; restore a backup"
            )
        return None if data is None else _decode(data)

    async def _persist(self, library: Library) -> None:
        if self._hass.state is CoreState.stopping:
            raise StorageError("Cannot save CineTrack data while Home Assistant stops")
        validate_library(library)
        # HA Store can log write failures without raising; verify a fresh read.
        self._healthy = False
        await self._store.async_save(_encode(library))
        if await self._read(self._new_store()) != library:
            raise StorageError("CineTrack data could not be verified after saving")
        self._library = library
        self._healthy = True

    async def async_load(self) -> Library:
        """Load the library or create the initial default profile."""
        async with self._lock:
            if not self._healthy:
                raise StorageError("CineTrack storage requires a reload")
            if self._library is not None:
                return self._library
            version, legacy = await self._hass.async_add_executor_job(
                _check_file, self._store.path
            )
            if version == 1:
                if legacy is None:
                    raise StorageError("CineTrack storage migration is invalid")
                await self._persist(legacy)
                return legacy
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
            if not self._healthy or self._library is None:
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
            return MutationResult(value, updated.revision, True)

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
