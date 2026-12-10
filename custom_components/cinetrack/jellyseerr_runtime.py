"""Lifecycle registry for the optional entry-scoped Jellyseerr client."""

from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .const import DOMAIN
from .jellyseerr import JellyseerrClient, JellyseerrNotConfiguredError
from .request_service import RequestService
from .storage import LibraryRepository

_DATA_KEY = f"{DOMAIN}_jellyseerr"


def set_request_service(
    hass: HomeAssistant,
    entry_id: str,
    repository: LibraryRepository,
    server_url: str,
    api_key: str,
) -> None:
    """Create or replace the optional provider service for one entry."""
    client = JellyseerrClient(async_get_clientsession(hass), server_url, api_key)
    hass.data.setdefault(_DATA_KEY, {})[entry_id] = RequestService(repository, client)


def remove_request_service(hass: HomeAssistant, entry_id: str) -> None:
    """Remove an entry's provider and its in-memory synchronization lock."""
    hass.data.get(_DATA_KEY, {}).pop(entry_id, None)


def get_request_service(hass: HomeAssistant, entry_id: str) -> RequestService:
    """Return a configured request service or a safe unavailable error."""
    service = hass.data.get(_DATA_KEY, {}).get(entry_id)
    if not isinstance(service, RequestService):
        raise JellyseerrNotConfiguredError("Jellyseerr is not configured")
    return service
