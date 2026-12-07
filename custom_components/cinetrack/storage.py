"""Versioned, installation-wide storage for CineTrack's local data."""

import asyncio
from pathlib import Path
from typing import Any
from uuid import UUID, uuid4

from homeassistant.core import CoreState, HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.storage import Store
from homeassistant.util import json as json_util

from .const import STORAGE_KEY, STORAGE_VERSION
from .models import Library, Profile


class StorageError(HomeAssistantError):
    """Local data cannot be safely loaded or persisted."""


class RevisionConflict(StorageError):
    """A write was based on an outdated library revision."""


def _decode(data: Any) -> Library:
    """Validate persisted data without accepting unknown fields."""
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
    return Library(revision, Profile(profile["id"], profile["name"]))


def _encode(library: Library) -> dict[str, Any]:
    return {
        "revision": library.revision,
        "default_profile": {
            "id": library.default_profile.id,
            "name": library.default_profile.name,
        },
    }


def _check_file(path: str) -> bool:
    """Reject corrupt or unsupported envelopes before Store can replace them."""
    if not Path(path).exists():
        return False
    envelope = json_util.load_json(path)
    if not isinstance(envelope, dict) or not envelope:
        raise StorageError("Invalid CineTrack storage file; restore a backup")
    if (
        type(envelope.get("version")) is not int
        or envelope["version"] != STORAGE_VERSION
        or type(envelope.get("minor_version", 1)) is not int
        or envelope.get("minor_version", 1) != 1
    ):
        raise StorageError(
            "Unsupported CineTrack storage version; use a compatible version "
            "or restore a backup"
        )
    if "data" not in envelope:
        raise StorageError("Invalid CineTrack storage file; restore a backup")
    _decode(envelope["data"])
    return True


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
        return Store(
            self._hass,
            STORAGE_VERSION,
            STORAGE_KEY,
            private=True,
            atomic_writes=True,
        )

    async def _read(self, store: Store[dict[str, Any]]) -> Library | None:
        exists = await self._hass.async_add_executor_job(_check_file, store.path)
        data = await store.async_load()
        if exists and data is None:
            raise StorageError(
                "CineTrack storage could not be loaded; restore a backup"
            )
        return None if data is None else _decode(data)

    async def _persist(self, library: Library) -> None:
        if self._hass.state is CoreState.stopping:
            raise StorageError("Cannot save CineTrack data while Home Assistant stops")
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
            if self._library is None:
                library = await self._read(self._store)
                if library is None:
                    library = Library(0, Profile(str(uuid4()), "Default"))
                    await self._persist(library)
                else:
                    self._library = library
            return self._library

    async def async_set_profile_name(
        self, name: str, *, expected_revision: int
    ) -> Library:
        """Save a default-profile name using optimistic revision checking."""
        if not isinstance(name, str) or not name.strip():
            raise ValueError("Profile name must not be empty")
        async with self._lock:
            if not self._healthy or self._library is None:
                raise StorageError("CineTrack storage is not available; reload it")
            current = self._library
            if (
                type(expected_revision) is not int
                or expected_revision != current.revision
            ):
                raise RevisionConflict("CineTrack library revision has changed")
            updated = Library(
                current.revision + 1,
                Profile(current.default_profile.id, name.strip()),
            )
            await self._persist(updated)
            return updated
