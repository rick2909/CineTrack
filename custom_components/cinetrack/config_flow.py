"""Configuration flows for CineTrack."""

from typing import Any

import voluptuous as vol
from homeassistant import config_entries
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import selector
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .const import CONF_TMDB_API_KEY, DOMAIN
from .metadata import (
    MetadataAuthenticationError,
    MetadataNotFoundError,
    MetadataRateLimitError,
    MetadataResponseError,
    MetadataUnavailableError,
)
from .provider_runtime import set_provider
from .tmdb import TMDBClient

_KEY_SELECTOR = selector.TextSelector(
    selector.TextSelectorConfig(type=selector.TextSelectorType.PASSWORD)
)


async def _credential_error(hass: HomeAssistant, key: str) -> str | None:
    try:
        await TMDBClient(async_get_clientsession(hass), key).async_validate_key()
    except MetadataAuthenticationError:
        return "invalid_auth"
    except MetadataRateLimitError:
        return "rate_limited"
    except MetadataUnavailableError:
        return "cannot_connect"
    except (MetadataNotFoundError, MetadataResponseError):
        return "provider_error"
    return None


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
    ) -> config_entries.ConfigFlowResult:
        """Validate the required TMDB key before creating an entry."""
        errors: dict[str, str] = {}
        if user_input is not None:
            key = user_input[CONF_TMDB_API_KEY].strip()
            if key:
                error = await _credential_error(self.hass, key)
                if error is None:
                    await self.async_set_unique_id(DOMAIN)
                    self._abort_if_unique_id_configured()
                    return self.async_create_entry(
                        title="CineTrack", data={CONF_TMDB_API_KEY: key}
                    )
                errors["base"] = error
            else:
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
    ) -> config_entries.ConfigFlowResult:
        """Replace the TMDB key if supplied."""
        errors: dict[str, str] = {}
        if user_input is not None:
            key = user_input.get(CONF_TMDB_API_KEY, "").strip()
            if key:
                error = await _credential_error(self.hass, key)
                if error is not None:
                    errors["base"] = error
                else:
                    self.hass.config_entries.async_update_entry(
                        self.config_entry,
                        data={**self.config_entry.data, CONF_TMDB_API_KEY: key},
                    )
                    if (
                        self.config_entry.state
                        is config_entries.ConfigEntryState.LOADED
                    ):
                        set_provider(self.hass, self.config_entry.entry_id, key)
            if not errors:
                return self.async_create_entry(data=dict(self.config_entry.options))

        return self.async_show_form(
            step_id="init",
            data_schema=vol.Schema({vol.Optional(CONF_TMDB_API_KEY): _KEY_SELECTOR}),
            errors=errors,
        )
