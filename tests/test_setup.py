"""Test the CineTrack integration lifecycle."""

from collections.abc import Awaitable, Callable

import pytest
from aiohttp.test_utils import TestClient
from homeassistant.components.frontend import DATA_PANELS
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.cinetrack.const import CONF_TMDB_API_KEY, DOMAIN, STORAGE_KEY


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_setup_unload_and_reload(
    hass: HomeAssistant, hass_client: Callable[[], Awaitable[TestClient]]
) -> None:
    """The panel is registered again after unloading without duplicate routes."""
    entry = MockConfigEntry(domain=DOMAIN, data={CONF_TMDB_API_KEY: "test-key"})
    entry.add_to_hass(hass)

    assert await hass.config_entries.async_setup(entry.entry_id)
    panel = hass.data[DATA_PANELS][DOMAIN]
    assert panel.require_admin
    assert panel.config["config_entry_id"] == entry.entry_id
    assert panel.config["_panel_custom"]["module_url"] == (
        "/cinetrack_static/cinetrack-panel.js"
    )
    assert await hass.config_entries.async_unload(entry.entry_id)
    assert DOMAIN not in hass.data[DATA_PANELS]
    assert await hass.config_entries.async_setup(entry.entry_id)
    assert DOMAIN in hass.data[DATA_PANELS]

    client = await hass_client()
    response = await client.get("/cinetrack_static/cinetrack-panel.js")
    assert response.status == 200
    assert "cinetrack-panel" in await response.text()
    cards = await client.get("/cinetrack_static/cinetrack-cards.js")
    assert cards.status == 200
    assert "cinetrack-watchlist-card" in await cards.text()


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_dashboard_entry_discovery(hass: HomeAssistant, hass_ws_client) -> None:
    """The dashboard can discover a loaded entry using HA's websocket API."""
    entry = MockConfigEntry(domain=DOMAIN, data={CONF_TMDB_API_KEY: "private-key"})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)

    ws = await hass_ws_client()
    await ws.send_json_auto_id({"type": "config_entries/get", "domain": DOMAIN})
    result = await ws.receive_json()
    assert result["success"]
    assert any(
        item["entry_id"] == entry.entry_id and item["state"] == "loaded"
        for item in result["result"]
    )
    assert "private-key" not in str(result)


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_data_survives_removal_and_reinstallation(
    hass: HomeAssistant, hass_storage: dict
) -> None:
    """A new config entry reuses the same credential-independent local data."""
    entry = MockConfigEntry(domain=DOMAIN, data={CONF_TMDB_API_KEY: "first-key"})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    saved = await entry.runtime_data.async_set_profile_name(
        "Household", expected_revision=0
    )
    assert await hass.config_entries.async_unload(entry.entry_id)
    assert await hass.config_entries.async_setup(entry.entry_id)
    assert await entry.runtime_data.async_load() == saved

    await hass.config_entries.async_remove(entry.entry_id)
    replacement = MockConfigEntry(domain=DOMAIN, data={CONF_TMDB_API_KEY: "second-key"})
    replacement.add_to_hass(hass)
    assert await hass.config_entries.async_setup(replacement.entry_id)
    assert await replacement.runtime_data.async_load() == saved
    stored = str(hass_storage[STORAGE_KEY])
    assert "first-key" not in stored
    assert "second-key" not in stored


@pytest.mark.usefixtures("enable_custom_integrations")
async def test_invalid_storage_fails_setup_without_reset(
    hass: HomeAssistant, hass_storage: dict
) -> None:
    """Do not show a usable panel or overwrite invalid local data."""
    data = {"version": 1, "minor_version": 1, "data": {"revision": -1}}
    hass_storage[STORAGE_KEY] = data
    entry = MockConfigEntry(domain=DOMAIN, data={CONF_TMDB_API_KEY: "test-key"})
    entry.add_to_hass(hass)

    assert not await hass.config_entries.async_setup(entry.entry_id)
    assert DOMAIN not in hass.data.get(DATA_PANELS, {})
    assert hass_storage[STORAGE_KEY] == data
