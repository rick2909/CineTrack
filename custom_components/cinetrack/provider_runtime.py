"""Lifecycle helpers for the entry-scoped TMDB metadata provider."""

from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .const import DOMAIN
from .metadata_cache import CachedMetadataProvider
from .tmdb import TMDBClient


def make_provider(hass: HomeAssistant, key: str) -> CachedMetadataProvider:
    return CachedMetadataProvider(TMDBClient(async_get_clientsession(hass), key))


def set_provider(hass: HomeAssistant, entry_id: str, key: str) -> None:
    hass.data.setdefault(DOMAIN, {})[entry_id] = make_provider(hass, key)


def remove_provider(hass: HomeAssistant, entry_id: str) -> None:
    hass.data.get(DOMAIN, {}).pop(entry_id, None)


def get_provider(hass: HomeAssistant, entry_id: str) -> CachedMetadataProvider:
    provider = hass.data.get(DOMAIN, {}).get(entry_id)
    if not isinstance(provider, CachedMetadataProvider):
        raise LookupError("CineTrack metadata provider is not available")
    return provider
