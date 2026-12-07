"""Configuration flows for CineTrack."""

from typing import Any

import voluptuous as vol
from homeassistant import config_entries
from homeassistant.core import callback
from homeassistant.data_entry_flow import FlowResult
from homeassistant.helpers import selector

from .const import CONF_TMDB_API_KEY, DOMAIN

_KEY_SELECTOR = selector.TextSelector(
    selector.TextSelectorConfig(type=selector.TextSelectorType.PASSWORD)
)


class CineTrackConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    """Set up a CineTrack entry."""

    VERSION = 1

    @staticmethod
    @callback
    def async_get_options_flow(
        config_entry: config_entries.ConfigEntry,
    ) -> "CineTrackOptionsFlow":
        """Create the options flow."""
        return CineTrackOptionsFlow()

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Collect the required TMDB key without contacting the provider."""
        errors: dict[str, str] = {}
        if user_input is not None:
            key = user_input[CONF_TMDB_API_KEY].strip()
            if key:
                await self.async_set_unique_id(DOMAIN)
                self._abort_if_unique_id_configured()
                return self.async_create_entry(
                    title="CineTrack", data={CONF_TMDB_API_KEY: key}
                )
            errors[CONF_TMDB_API_KEY] = "required"

        return self.async_show_form(
            step_id="user",
            data_schema=vol.Schema({vol.Required(CONF_TMDB_API_KEY): _KEY_SELECTOR}),
            errors=errors,
        )


class CineTrackOptionsFlow(config_entries.OptionsFlow):
    """Allow replacing the stored key without displaying its current value."""

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Replace the TMDB key if supplied."""
        if user_input is not None:
            key = user_input.get(CONF_TMDB_API_KEY, "").strip()
            if key:
                self.hass.config_entries.async_update_entry(
                    self.config_entry,
                    data={**self.config_entry.data, CONF_TMDB_API_KEY: key},
                )
            return self.async_create_entry(data=dict(self.config_entry.options))

        return self.async_show_form(
            step_id="init",
            data_schema=vol.Schema({vol.Optional(CONF_TMDB_API_KEY): _KEY_SELECTOR}),
        )
