"""Versioned Home Assistant WebSocket commands."""

from typing import Any

from homeassistant.components import websocket_api
from homeassistant.components.websocket_api import ActiveConnection, messages
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError, Unauthorized

from .api import COMMANDS, execute
from .jellyseerr import (
    JellyseerrAuthenticationError,
    JellyseerrNotConfiguredError,
    JellyseerrNotFoundError,
    JellyseerrOutcomeUnknown,
    JellyseerrRateLimitError,
    JellyseerrResponseError,
    JellyseerrServerChangedError,
    JellyseerrUnavailableError,
)
from .metadata import (
    MetadataAuthenticationError,
    MetadataNotFoundError,
    MetadataRateLimitError,
    MetadataResponseError,
    MetadataUnavailableError,
)
from .storage import RevisionConflict


@websocket_api.async_response
async def _handle(
    hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
) -> None:
    command = msg["type"].removeprefix("cinetrack/v1/")
    try:
        result = await execute(hass, command, msg, connection.context(msg))
    except RevisionConflict:
        connection.send_error(msg["id"], "conflict", "CineTrack revision has changed")
    except MetadataAuthenticationError:
        connection.send_error(msg["id"], "provider_auth", "TMDB API key was rejected")
    except MetadataRateLimitError:
        connection.send_error(msg["id"], "rate_limited", "TMDB rate limit reached")
    except MetadataNotFoundError:
        connection.send_error(msg["id"], "not_found", "TMDB title not found")
    except MetadataUnavailableError:
        connection.send_error(msg["id"], "provider_unavailable", "TMDB is unavailable")
    except MetadataResponseError:
        connection.send_error(
            msg["id"], "provider_error", "TMDB returned an invalid response"
        )
    except JellyseerrNotConfiguredError:
        connection.send_error(
            msg["id"], "provider_not_configured", "Jellyseerr is not configured"
        )
    except JellyseerrAuthenticationError:
        connection.send_error(
            msg["id"], "provider_auth", "Jellyseerr API key was rejected"
        )
    except JellyseerrRateLimitError:
        connection.send_error(
            msg["id"], "rate_limited", "Jellyseerr rate limit reached"
        )
    except JellyseerrUnavailableError:
        connection.send_error(
            msg["id"], "provider_unavailable", "Jellyseerr is unavailable"
        )
    except JellyseerrOutcomeUnknown:
        connection.send_error(
            msg["id"],
            "request_outcome_unknown",
            "Jellyseerr request outcome is unknown; refresh status before retrying",
        )
    except JellyseerrNotFoundError:
        connection.send_error(msg["id"], "not_found", "Jellyseerr request not found")
    except JellyseerrServerChangedError:
        connection.send_error(
            msg["id"],
            "provider_configuration_changed",
            "Request belongs to a different Jellyseerr server",
        )
    except JellyseerrResponseError:
        connection.send_error(
            msg["id"], "provider_error", "Jellyseerr returned an invalid response"
        )
    except Unauthorized:
        connection.send_error(msg["id"], "unauthorized", "Unauthorized")
    except HomeAssistantError:
        connection.send_error(
            msg["id"], "storage_error", "CineTrack storage is unavailable"
        )
    except LookupError:
        connection.send_error(
            msg["id"], "not_found", "CineTrack item or entry not found"
        )
    except ValueError:
        connection.send_error(msg["id"], "invalid_format", "Invalid CineTrack request")
    else:
        connection.send_result(msg["id"], result)


@callback
def async_register_commands(hass: HomeAssistant) -> None:
    for name, fields in COMMANDS.items():
        command = f"cinetrack/v1/{name}"
        schema = messages.BASE_COMMAND_MESSAGE_SCHEMA.extend(
            {"type": command, **fields}
        )
        websocket_api.async_register_command(hass, command, _handle, schema)
