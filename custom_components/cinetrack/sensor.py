"""Aggregate local tracking sensors."""

from datetime import datetime

from homeassistant.components.sensor import SensorEntity
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.event import async_track_time_change
from homeassistant.util import dt as dt_util

from . import CineTrackConfigEntry
from .const import SIGNAL_LIBRARY_UPDATED
from .models import CollectionKind, Library, MediaType
from .storage import LibraryRepository


async def async_setup_entry(
    hass: HomeAssistant,
    entry: CineTrackConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    snapshot = await entry.runtime_data.async_load()
    async_add_entities(
        CineTrackSensor(entry.entry_id, key, snapshot, entry.runtime_data)
        for key in ("library", "watchlist", "watched", "viewings_this_year")
    )


class CineTrackSensor(SensorEntity):
    """A count computed from a committed library snapshot."""

    _attr_should_poll = False
    _attr_has_entity_name = True

    def __init__(
        self, entry_id: str, key: str, snapshot: Library, repository: LibraryRepository
    ) -> None:
        self._key = key
        self._snapshot = snapshot
        self._repository = repository
        self._attr_unique_id = f"{entry_id}_{key}"
        self._attr_translation_key = key
        self._attr_native_value = self._count()

    def _count(self) -> int:
        profile = self._snapshot.default_profile.id
        if self._key in ("library", "watchlist"):
            kind = CollectionKind(self._key)
            return sum(
                entry.profile_id == profile and entry.kind is kind
                for entry in self._snapshot.collections
            )
        if self._key == "watched":
            media_by_id = {media.id: media for media in self._snapshot.media}
            return len(
                {
                    viewing.media_id
                    for viewing in self._snapshot.viewings
                    if viewing.profile_id == profile
                    and (
                        media_by_id[viewing.media_id].media_type is MediaType.MOVIE
                        or viewing.season is None
                        and viewing.episode is None
                    )
                }
            )
        year = dt_util.now().year
        return sum(
            v.profile_id == profile and dt_util.as_local(v.watched_at).year == year
            for v in self._snapshot.viewings
        )

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        self.async_on_remove(
            async_dispatcher_connect(self.hass, SIGNAL_LIBRARY_UPDATED, self._updated)
        )
        self._snapshot = await self._repository.async_load()
        self._attr_native_value = self._count()
        if self._key == "viewings_this_year":
            self.async_on_remove(
                async_track_time_change(
                    self.hass, self._midnight, hour=0, minute=0, second=0
                )
            )

    @callback
    def _updated(self, snapshot: Library | None) -> None:
        if snapshot is None:
            if self.available:
                self._attr_available = False
                self.async_write_ha_state()
            return
        was_unavailable = not self.available
        self._attr_available = True
        self._snapshot = snapshot
        self._refresh(force=was_unavailable)

    @callback
    def _midnight(self, now: datetime) -> None:
        self._refresh()

    @callback
    def _refresh(self, *, force: bool = False) -> None:
        value = self._count()
        if force or value != self._attr_native_value:
            self._attr_native_value = value
            self.async_write_ha_state()
