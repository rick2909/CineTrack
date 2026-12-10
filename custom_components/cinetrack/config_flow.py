"""Configuration flows for CineTrack."""

from typing import Any

import voluptuous as vol
from homeassistant import config_entries
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import selector
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .const import (
    CONF_SUBSCRIPTION_PROVIDER_IDS,
    CONF_TMDB_API_KEY,
    CONF_WATCH_REGION,
    DEFAULT_WATCH_REGION,
    DOMAIN,
)
from .metadata import (
    MetadataAuthenticationError,
    MetadataError,
    MetadataNotFoundError,
    MetadataRateLimitError,
    MetadataResponseError,
    MetadataUnavailableError,
    WatchProviderOption,
    validate_region,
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


def _provider_error(error: MetadataError) -> str:
    if isinstance(error, MetadataAuthenticationError):
        return "invalid_auth"
    if isinstance(error, MetadataRateLimitError):
        return "rate_limited"
    if isinstance(error, MetadataUnavailableError):
        return "cannot_connect"
    return "provider_error"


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
    """Configure the TMDB key, availability region, and subscriptions."""

    def __init__(self) -> None:
        self._provider_options: tuple[WatchProviderOption, ...] = ()
        self._pending_region = DEFAULT_WATCH_REGION
        self._pending_key: str | None = None

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.ConfigFlowResult:
        """Validate region and credentials, then load regional providers."""
        errors: dict[str, str] = {}
        if user_input is not None:
            key = user_input.get(CONF_TMDB_API_KEY, "").strip()
            region = user_input.get(
                CONF_WATCH_REGION,
                self.config_entry.options.get(CONF_WATCH_REGION, DEFAULT_WATCH_REGION),
            )
            try:
                region = validate_region(region.strip().upper())
            except (AttributeError, ValueError):
                errors[CONF_WATCH_REGION] = "invalid_region"
            if not errors and key:
                error = await _credential_error(self.hass, key)
                if error is not None:
                    errors["base"] = error
            active_key = key or self.config_entry.data[CONF_TMDB_API_KEY]
            if not errors:
                try:
                    client = TMDBClient(async_get_clientsession(self.hass), active_key)
                    self._provider_options = await client.async_watch_provider_options(
                        region
                    )
                    self._pending_region = region
                    self._pending_key = key or None
                except MetadataError as error:
                    errors["base"] = _provider_error(error)
                else:
                    return await self.async_step_subscriptions()

        region = self.config_entry.options.get(CONF_WATCH_REGION, DEFAULT_WATCH_REGION)
        try:
            region = validate_region(region.strip().upper())
        except (AttributeError, ValueError):
            region = DEFAULT_WATCH_REGION
        return self.async_show_form(
            step_id="init",
            data_schema=vol.Schema(
                {
                    vol.Optional(CONF_TMDB_API_KEY): _KEY_SELECTOR,
                    vol.Required(
                        CONF_WATCH_REGION, default=region
                    ): selector.TextSelector(
                        selector.TextSelectorConfig(type=selector.TextSelectorType.TEXT)
                    ),
                }
            ),
            errors=errors,
        )

    async def async_step_subscriptions(
        self, user_input: dict[str, Any] | None = None
    ) -> config_entries.ConfigFlowResult:
        """Select regional streaming services using TMDB's provider catalog."""
        options = self._provider_options
        available_ids = {str(option.provider_id) for option in options}
        errors: dict[str, str] = {}
        if user_input is not None:
            selected = user_input.get(CONF_SUBSCRIPTION_PROVIDER_IDS, [])
            if (
                not isinstance(selected, list)
                or any(
                    not isinstance(value, str) or value not in available_ids
                    for value in selected
                )
                or len(selected) != len(set(selected))
            ):
                errors[CONF_SUBSCRIPTION_PROVIDER_IDS] = "invalid_subscriptions"
            else:
                entry_options = {
                    **self.config_entry.options,
                    CONF_WATCH_REGION: self._pending_region,
                    CONF_SUBSCRIPTION_PROVIDER_IDS: selected,
                }
                if self._pending_key:
                    self.hass.config_entries.async_update_entry(
                        self.config_entry,
                        data={
                            **self.config_entry.data,
                            CONF_TMDB_API_KEY: self._pending_key,
                        },
                        options=entry_options,
                    )
                    if (
                        self.config_entry.state
                        is config_entries.ConfigEntryState.LOADED
                    ):
                        set_provider(
                            self.hass, self.config_entry.entry_id, self._pending_key
                        )
                else:
                    self.hass.config_entries.async_update_entry(
                        self.config_entry, options=entry_options
                    )
                return self.async_create_entry(data=entry_options)

        configured = self.config_entry.options.get(CONF_SUBSCRIPTION_PROVIDER_IDS, [])
        if not isinstance(configured, list):
            configured = []
        defaults = [
            value
            for value in configured
            if isinstance(value, str) and value in available_ids
        ]
        provider_options: list[selector.SelectOptionDict] = [
            {"value": str(option.provider_id), "label": option.name}
            for option in options
        ]
        provider_selector = selector.SelectSelector(
            selector.SelectSelectorConfig(
                options=provider_options,
                multiple=True,
                mode=selector.SelectSelectorMode.DROPDOWN,
                sort=True,
            )
        )
        return self.async_show_form(
            step_id="subscriptions",
            data_schema=vol.Schema(
                {
                    vol.Optional(
                        CONF_SUBSCRIPTION_PROVIDER_IDS, default=defaults
                    ): provider_selector
                }
            ),
            errors=errors,
        )
