"""Test configuration and credential changes."""

from unittest.mock import AsyncMock, patch

import pytest
from homeassistant import config_entries
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.cinetrack.const import (
    CONF_JELLYSEERR_API_KEY,
    CONF_JELLYSEERR_ENABLED,
    CONF_JELLYSEERR_URL,
    CONF_SUBSCRIPTION_PROVIDER_IDS,
    CONF_TMDB_API_KEY,
    CONF_WATCH_REGION,
    DEFAULT_WATCH_REGION,
    DOMAIN,
)
from custom_components.cinetrack.jellyseerr import (
    JellyseerrAuthenticationError,
    JellyseerrNotConfiguredError,
)
from custom_components.cinetrack.jellyseerr_runtime import get_request_service
from custom_components.cinetrack.diagnostics import async_get_config_entry_diagnostics
from custom_components.cinetrack.metadata import (
    MetadataAuthenticationError,
    MetadataRateLimitError,
    MetadataResponseError,
    MetadataUnavailableError,
    WatchProviderOption,
)
from custom_components.cinetrack.models import MediaType
from custom_components.cinetrack.provider_runtime import get_provider
from custom_components.cinetrack.storage import LibraryRepository
from custom_components.cinetrack.tracking import TrackingService

pytestmark = pytest.mark.usefixtures("enable_custom_integrations")


async def test_user_flow_requires_nonempty_key(hass: HomeAssistant) -> None:
    """Reject blank keys and validate a supplied key."""
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_TMDB_API_KEY: "  "}
    )
    assert result["type"] is FlowResultType.FORM
    assert result["errors"][CONF_TMDB_API_KEY] == "required"

    with patch(
        "custom_components.cinetrack.tmdb.TMDBClient.async_validate_key",
        new_callable=AsyncMock,
    ) as validate:
        result = await hass.config_entries.flow.async_configure(
            result["flow_id"], {CONF_TMDB_API_KEY: "test-key"}
        )
    validate.assert_awaited_once()
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["data"][CONF_TMDB_API_KEY] == "test-key"


async def test_user_flow_accepts_optional_valid_jellyseerr(hass: HomeAssistant) -> None:
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    with (
        patch(
            "custom_components.cinetrack.tmdb.TMDBClient.async_validate_key",
            new_callable=AsyncMock,
        ),
        patch(
            "custom_components.cinetrack.config_flow.JellyseerrClient.async_validate_key",
            new_callable=AsyncMock,
        ) as validate_jellyseerr,
    ):
        result = await hass.config_entries.flow.async_configure(
            result["flow_id"],
            {
                CONF_TMDB_API_KEY: "tmdb-private",
                CONF_JELLYSEERR_URL: "https://media.example/jellyseerr/",
                CONF_JELLYSEERR_API_KEY: "jelly-private",
            },
        )

    validate_jellyseerr.assert_awaited_once()
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["data"][CONF_JELLYSEERR_URL] == (
        "https://media.example/jellyseerr"
    )
    assert result["data"][CONF_JELLYSEERR_API_KEY] == "jelly-private"
    assert "jelly-private" not in str(result.get("errors", {}))


async def test_user_flow_redacts_jellyseerr_auth_failure(hass: HomeAssistant) -> None:
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    with (
        patch(
            "custom_components.cinetrack.tmdb.TMDBClient.async_validate_key",
            new_callable=AsyncMock,
        ),
        patch(
            "custom_components.cinetrack.config_flow.JellyseerrClient.async_validate_key",
            new_callable=AsyncMock,
            side_effect=JellyseerrAuthenticationError("jelly-private"),
        ),
    ):
        result = await hass.config_entries.flow.async_configure(
            result["flow_id"],
            {
                CONF_TMDB_API_KEY: "tmdb-private",
                CONF_JELLYSEERR_URL: "https://media.example",
                CONF_JELLYSEERR_API_KEY: "jelly-private",
            },
        )

    assert result["type"] is FlowResultType.FORM
    assert result["errors"]["base"] == "jellyseerr_invalid_auth"
    assert "jelly-private" not in str(result)


async def test_options_keep_or_replace_key(hass: HomeAssistant) -> None:
    """Blank input retains the key; a replacement updates the existing entry."""
    entry = MockConfigEntry(domain=DOMAIN, data={CONF_TMDB_API_KEY: "old-key"})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    original_provider = get_provider(hass, entry.entry_id)
    await TrackingService(entry.runtime_data).async_create_media(
        MediaType.MOVIE, "Film", expected_revision=0
    )
    saved = await entry.runtime_data.async_load()

    result = await hass.config_entries.options.async_init(entry.entry_id)
    with patch(
        "custom_components.cinetrack.tmdb.TMDBClient.async_watch_provider_options",
        new_callable=AsyncMock,
        return_value=(WatchProviderOption(8, "Stream", None),),
    ):
        result = await hass.config_entries.options.async_configure(
            result["flow_id"],
            {CONF_TMDB_API_KEY: "", CONF_WATCH_REGION: DEFAULT_WATCH_REGION},
        )
    assert result["type"] is FlowResultType.FORM
    assert result["step_id"] == "subscriptions"
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_SUBSCRIPTION_PROVIDER_IDS: ["8"]}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert entry.data[CONF_TMDB_API_KEY] == "old-key"
    assert entry.options[CONF_WATCH_REGION] == "NL"
    assert entry.options[CONF_SUBSCRIPTION_PROVIDER_IDS] == ["8"]

    result = await hass.config_entries.options.async_init(entry.entry_id)
    with (
        patch(
            "custom_components.cinetrack.tmdb.TMDBClient.async_validate_key",
            new_callable=AsyncMock,
        ),
        patch(
            "custom_components.cinetrack.tmdb.TMDBClient.async_watch_provider_options",
            new_callable=AsyncMock,
            return_value=(WatchProviderOption(8, "Stream", None),),
        ),
    ):
        result = await hass.config_entries.options.async_configure(
            result["flow_id"],
            {CONF_TMDB_API_KEY: "new-key", CONF_WATCH_REGION: "NL"},
        )
    assert result["type"] is FlowResultType.FORM
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_SUBSCRIPTION_PROVIDER_IDS: ["8"]}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert entry.data[CONF_TMDB_API_KEY] == "new-key"
    assert get_provider(hass, entry.entry_id) is not original_provider
    assert await LibraryRepository(hass).async_load() == saved
    assert await async_get_config_entry_diagnostics(hass, entry) == {
        "status": "configured"
    }


async def test_region_is_normalized_and_rejects_invalid_values(hass: HomeAssistant):
    entry = MockConfigEntry(domain=DOMAIN, data={CONF_TMDB_API_KEY: "old-key"})
    entry.add_to_hass(hass)
    result = await hass.config_entries.options.async_init(entry.entry_id)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_WATCH_REGION: "nld"}
    )
    assert result["type"] is FlowResultType.FORM
    assert result["errors"][CONF_WATCH_REGION] == "invalid_region"
    assert entry.options == {}

    with patch(
        "custom_components.cinetrack.tmdb.TMDBClient.async_watch_provider_options",
        new_callable=AsyncMock,
        return_value=(),
    ):
        result = await hass.config_entries.options.async_configure(
            result["flow_id"], {CONF_WATCH_REGION: "ca"}
        )
    assert result["type"] is FlowResultType.FORM
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_SUBSCRIPTION_PROVIDER_IDS: []}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert entry.options[CONF_WATCH_REGION] == "CA"


async def test_rejected_replacement_preserves_key_and_provider(
    hass: HomeAssistant,
) -> None:
    entry = MockConfigEntry(domain=DOMAIN, data={CONF_TMDB_API_KEY: "old-key"})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    provider = get_provider(hass, entry.entry_id)
    result = await hass.config_entries.options.async_init(entry.entry_id)
    with patch(
        "custom_components.cinetrack.tmdb.TMDBClient.async_validate_key",
        new_callable=AsyncMock,
        side_effect=MetadataAuthenticationError("secret"),
    ):
        result = await hass.config_entries.options.async_configure(
            result["flow_id"], {CONF_TMDB_API_KEY: "bad-key"}
        )
    assert result["errors"]["base"] == "invalid_auth"
    assert entry.data[CONF_TMDB_API_KEY] == "old-key"
    assert get_provider(hass, entry.entry_id) is provider
    assert "secret" not in str(result)


async def test_options_enable_and_disable_jellyseerr_without_touching_library(
    hass: HomeAssistant,
) -> None:
    entry = MockConfigEntry(domain=DOMAIN, data={CONF_TMDB_API_KEY: "old-key"})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    saved = await entry.runtime_data.async_load()

    flow = await hass.config_entries.options.async_init(entry.entry_id)
    with (
        patch(
            "custom_components.cinetrack.config_flow.JellyseerrClient.async_validate_key",
            new_callable=AsyncMock,
        ) as validate,
        patch(
            "custom_components.cinetrack.tmdb.TMDBClient.async_watch_provider_options",
            new_callable=AsyncMock,
            return_value=(),
        ),
    ):
        flow = await hass.config_entries.options.async_configure(
            flow["flow_id"],
            {
                CONF_WATCH_REGION: "NL",
                CONF_JELLYSEERR_ENABLED: True,
                CONF_JELLYSEERR_URL: "https://media.example",
                CONF_JELLYSEERR_API_KEY: "jelly-private",
            },
        )
    validate.assert_awaited_once()
    flow = await hass.config_entries.options.async_configure(
        flow["flow_id"], {CONF_SUBSCRIPTION_PROVIDER_IDS: []}
    )
    assert flow["type"] is FlowResultType.CREATE_ENTRY
    assert entry.data[CONF_JELLYSEERR_URL] == "https://media.example"
    assert entry.data[CONF_JELLYSEERR_API_KEY] == "jelly-private"
    assert "jelly-private" not in str(entry.options)
    assert get_request_service(hass, entry.entry_id)
    assert await LibraryRepository(hass).async_load() == saved

    flow = await hass.config_entries.options.async_init(entry.entry_id)
    with patch(
        "custom_components.cinetrack.tmdb.TMDBClient.async_watch_provider_options",
        new_callable=AsyncMock,
        return_value=(),
    ):
        flow = await hass.config_entries.options.async_configure(
            flow["flow_id"],
            {
                CONF_WATCH_REGION: "NL",
                CONF_JELLYSEERR_ENABLED: False,
            },
        )
    flow = await hass.config_entries.options.async_configure(
        flow["flow_id"], {CONF_SUBSCRIPTION_PROVIDER_IDS: []}
    )
    assert flow["type"] is FlowResultType.CREATE_ENTRY
    assert CONF_JELLYSEERR_URL not in entry.data
    assert CONF_JELLYSEERR_API_KEY not in entry.data
    with pytest.raises(JellyseerrNotConfiguredError):
        get_request_service(hass, entry.entry_id)


@pytest.mark.parametrize(
    ("failure", "error"),
    [
        (MetadataAuthenticationError, "invalid_auth"),
        (MetadataRateLimitError, "rate_limited"),
        (MetadataUnavailableError, "cannot_connect"),
        (MetadataResponseError, "provider_error"),
    ],
)
async def test_user_flow_provider_errors(hass: HomeAssistant, failure, error) -> None:
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    with patch(
        "custom_components.cinetrack.tmdb.TMDBClient.async_validate_key",
        new_callable=AsyncMock,
        side_effect=failure("private-key"),
    ):
        result = await hass.config_entries.flow.async_configure(
            result["flow_id"], {CONF_TMDB_API_KEY: "private-key"}
        )
    assert result["errors"]["base"] == error
    assert "private-key" not in str(result)
