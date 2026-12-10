"""CineTrack Home Assistant integration."""

from pathlib import Path

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.typing import ConfigType

from .const import (
    CONF_JELLYSEERR_API_KEY,
    CONF_JELLYSEERR_URL,
    CONF_TMDB_API_KEY,
    DOMAIN,
    PANEL_COMPONENT,
    PANEL_URL,
    STATIC_URL,
)
from .jellyseerr_runtime import remove_request_service, set_request_service
from .provider_runtime import remove_provider, set_provider
from .services import async_setup_services
from .storage import LibraryRepository
from .websocket import async_register_commands

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

type CineTrackConfigEntry = ConfigEntry[LibraryRepository]


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register public assets once for the lifetime of Home Assistant."""
    frontend_path = Path(__file__).parent / "frontend"
    await hass.http.async_register_static_paths(
        [StaticPathConfig(STATIC_URL, str(frontend_path), cache_headers=False)]
    )
    async_setup_services(hass)
    async_register_commands(hass)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: CineTrackConfigEntry) -> bool:
    """Load local data and register the CineTrack sidebar panel."""
    repository = LibraryRepository(hass)
    await repository.async_load()
    entry.runtime_data = repository
    await panel_custom.async_register_panel(
        hass,
        frontend_url_path=PANEL_URL,
        webcomponent_name=PANEL_COMPONENT,
        sidebar_title="CineTrack",
        sidebar_icon="mdi:movie-open",
        module_url=f"{STATIC_URL}/cinetrack-panel.js",
        config={"config_entry_id": entry.entry_id},
        require_admin=True,
    )
    forwarded = False
    try:
        set_provider(hass, entry.entry_id, entry.data[CONF_TMDB_API_KEY])
        jellyseerr_url = entry.data.get(CONF_JELLYSEERR_URL)
        jellyseerr_api_key = entry.data.get(CONF_JELLYSEERR_API_KEY)
        if jellyseerr_url and jellyseerr_api_key:
            set_request_service(
                hass,
                entry.entry_id,
                repository,
                jellyseerr_url,
                jellyseerr_api_key,
            )
        await hass.config_entries.async_forward_entry_setups(entry, [Platform.SENSOR])
        forwarded = True
    finally:
        if not forwarded:
            remove_provider(hass, entry.entry_id)
            remove_request_service(hass, entry.entry_id)
            await repository.async_close()
            frontend.async_remove_panel(hass, PANEL_URL)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: CineTrackConfigEntry) -> bool:
    """Remove the sidebar panel when the entry is unloaded."""
    if not await hass.config_entries.async_unload_platforms(entry, [Platform.SENSOR]):
        return False
    await entry.runtime_data.async_close()
    remove_provider(hass, entry.entry_id)
    remove_request_service(hass, entry.entry_id)
    frontend.async_remove_panel(hass, PANEL_URL)
    return True
