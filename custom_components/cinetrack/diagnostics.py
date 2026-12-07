"""Privacy-safe diagnostics for the CineTrack scaffold."""

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant, entry: ConfigEntry
) -> dict[str, str]:
    """Return no configuration or personal information."""
    return {"status": "scaffold"}
