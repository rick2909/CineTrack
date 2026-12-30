"""Home Assistant actions backed by CineTrack tracking operations."""

import voluptuous as vol
from homeassistant.core import (
    HomeAssistant,
    ServiceCall,
    ServiceResponse,
    SupportsResponse,
    callback,
)
from homeassistant.exceptions import (
    HomeAssistantError,
    ServiceValidationError,
    Unauthorized,
)
from homeassistant.helpers import service

from .api import COMMANDS, execute
from .const import DOMAIN
from .metadata import MetadataError
from .storage import RevisionConflict

SERVICES = {
    "add_media": "media/create",
    "add_to_library": "library/add",
    "add_to_watchlist": "watchlist/add",
    "remove_collection_entry": "collection/remove",
    "mark_watched": "movie/watched",
    "record_viewing": "viewing/record",
    "set_rating": "rating/set",
    "update_rating": "rating/update",
    "refresh_metadata": "metadata/details",
}


@callback
def async_setup_services(hass: HomeAssistant) -> None:
    async def handle(call: ServiceCall) -> ServiceResponse:
        if not call.context.user_id:
            raise Unauthorized(context=call.context)
        try:
            data = dict(call.data)
            if call.service == "refresh_metadata":
                data["refresh"] = True
            result = await execute(hass, SERVICES[call.service], data, call.context)
        except RevisionConflict:
            raise ServiceValidationError(
                translation_domain=DOMAIN, translation_key="revision_changed"
            ) from None
        except HomeAssistantError:
            raise HomeAssistantError(
                translation_domain=DOMAIN, translation_key="storage_unavailable"
            ) from None
        except MetadataError:
            raise HomeAssistantError(
                translation_domain=DOMAIN, translation_key="metadata_refresh_failed"
            ) from None
        except (ValueError, LookupError):
            raise ServiceValidationError(
                translation_domain=DOMAIN, translation_key="invalid_item"
            ) from None
        return result if call.return_response else None

    for name, command in SERVICES.items():
        service.async_register_admin_service(
            hass,
            DOMAIN,
            name,
            handle,
            schema=vol.Schema(COMMANDS[command]),
            supports_response=SupportsResponse.OPTIONAL,
        )
