"""CineTrack Home Assistant integration."""

from pathlib import Path

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.typing import ConfigType

from .const import DOMAIN, PANEL_COMPONENT, PANEL_URL, STATIC_URL
from .storage import LibraryRepository

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

type CineTrackConfigEntry = ConfigEntry[LibraryRepository]


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register public assets once for the lifetime of Home Assistant."""
    frontend_path = Path(__file__).parent / "frontend"
    await hass.http.async_register_static_paths(
        [StaticPathConfig(STATIC_URL, str(frontend_path), cache_headers=False)]
    )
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
        require_admin=True,
    )
    return True


async def async_unload_entry(hass: HomeAssistant, entry: CineTrackConfigEntry) -> bool:
    """Remove the sidebar panel when the entry is unloaded."""
    frontend.async_remove_panel(hass, PANEL_URL)
    return True
