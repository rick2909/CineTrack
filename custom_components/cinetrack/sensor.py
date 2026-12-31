"""Household and opt-in personal tracking sensors."""

from datetime import datetime

from homeassistant.auth import EVENT_USER_ADDED
from homeassistant.auth.models import User
from homeassistant.components.sensor import SensorEntity
from homeassistant.core import Event, HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.event import async_track_time_change
from homeassistant.util import dt as dt_util

from . import CineTrackConfigEntry
from .const import SIGNAL_LIBRARY_UPDATED
from .models import CollectionKind, Library, MediaType
from .storage import LibraryRepository

PERSONAL_KEYS = ("watched_movies", "watched_tv", "viewings", "viewings_this_year")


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
    added: set[str] = set()

    @callback
    def add_user(user: User) -> None:
        if user.system_generated or user.id in added:
            return
        added.add(user.id)
        async_add_entities(
            CineTrackSensor(entry.entry_id, key, snapshot, entry.runtime_data, user)
            for key in PERSONAL_KEYS
        )

    async def user_added(event: Event) -> None:
        user = await hass.auth.async_get_user(event.data["user_id"])
        if user is not None:
            add_user(user)

    entry.async_on_unload(hass.bus.async_listen(EVENT_USER_ADDED, user_added))
    for user in await hass.auth.async_get_users():
        add_user(user)


class CineTrackSensor(SensorEntity):
    """A count computed from a committed library snapshot."""

    _attr_should_poll = False
    _attr_has_entity_name = True

    def __init__(
        self,
        entry_id: str,
        key: str,
        snapshot: Library,
        repository: LibraryRepository,
        user: User | None = None,
    ) -> None:
        self._key = key
        self._snapshot = snapshot
        self._repository = repository
        self._user_id = user.id if user else None
        self._attr_unique_id = (
            f"{entry_id}_{user.id}_{key}" if user else f"{entry_id}_{key}"
        )
        self._attr_extra_state_attributes = {
            "scope": "personal" if user else "household"
        }
        if user:
            self._attr_entity_registry_enabled_default = False
            self._attr_translation_key = f"personal_{key}"
            self._attr_translation_placeholders = {"user": user.name or user.id}
        else:
            self._attr_translation_key = key
        self._attr_native_value = self._count()

    @property
    def suggested_object_id(self) -> str | None:
        if self._user_id is None:
            return {
                "library": "cinetrack_library_count",
                "watchlist": "cinetrack_watchlist_count",
                "watched": "cinetrack_watched_count",
                "viewings_this_year": "cinetrack_viewings_this_year",
            }[self._key]
        return f"cinetrack_{self._user_id}_{self._key}"

    def _count(self) -> int:
        if self._key in ("library", "watchlist"):
            kind = CollectionKind(self._key)
            return sum(entry.kind is kind for entry in self._snapshot.collections)
        profiles = {
            profile.id
            for profile in self._snapshot.profiles
            if self._user_id is None or profile.user_id == self._user_id
        }
        viewings = [v for v in self._snapshot.viewings if v.profile_id in profiles]
        if self._key in ("watched", "watched_movies", "watched_tv"):
            media_by_id = {media.id: media for media in self._snapshot.media}
            watched = {
                v.media_id
                for v in viewings
                if (
                    media_by_id[v.media_id].media_type is MediaType.MOVIE
                    or v.season is None
                    and v.episode is None
                )
                and (
                    self._key == "watched"
                    or self._key == "watched_movies"
                    and media_by_id[v.media_id].media_type is MediaType.MOVIE
                    or self._key == "watched_tv"
                    and media_by_id[v.media_id].media_type is MediaType.TV
                )
            }
            return len(watched)
        if self._key == "viewings":
            return len(viewings)
        year = dt_util.now().year
        return sum(dt_util.as_local(v.watched_at).year == year for v in viewings)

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
