"""Test configuration and credential changes."""

import pytest
from homeassistant import config_entries
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.cinetrack.const import CONF_TMDB_API_KEY, DOMAIN
from custom_components.cinetrack.diagnostics import async_get_config_entry_diagnostics
from custom_components.cinetrack.models import MediaType
from custom_components.cinetrack.storage import LibraryRepository
from custom_components.cinetrack.tracking import TrackingService

pytestmark = pytest.mark.usefixtures("enable_custom_integrations")


async def test_user_flow_requires_nonempty_key(hass: HomeAssistant) -> None:
    """Reject blank keys and create an entry without provider calls."""
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_TMDB_API_KEY: "  "}
    )
    assert result["type"] is FlowResultType.FORM
    assert result["errors"][CONF_TMDB_API_KEY] == "required"

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_TMDB_API_KEY: "test-key"}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["data"][CONF_TMDB_API_KEY] == "test-key"


async def test_options_keep_or_replace_key(hass: HomeAssistant) -> None:
    """Blank input retains the key; a replacement updates the existing entry."""
    entry = MockConfigEntry(domain=DOMAIN, data={CONF_TMDB_API_KEY: "old-key"})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await TrackingService(entry.runtime_data).async_create_media(
        MediaType.MOVIE, "Film", expected_revision=0
    )
    saved = await entry.runtime_data.async_load()

    result = await hass.config_entries.options.async_init(entry.entry_id)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_TMDB_API_KEY: ""}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert entry.data[CONF_TMDB_API_KEY] == "old-key"

    result = await hass.config_entries.options.async_init(entry.entry_id)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_TMDB_API_KEY: "new-key"}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert entry.data[CONF_TMDB_API_KEY] == "new-key"
    assert await LibraryRepository(hass).async_load() == saved
    assert await async_get_config_entry_diagnostics(hass, entry) == {
        "status": "scaffold"
    }
