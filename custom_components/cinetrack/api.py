"""Shared Home Assistant transport adapter for local tracking."""

from datetime import datetime
from typing import Any
from zoneinfo import ZoneInfo

import voluptuous as vol
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import Context, HomeAssistant
from homeassistant.exceptions import HomeAssistantError, Unauthorized

from .availability import AvailabilityProvider, AvailabilityResult, match_subscriptions
from .const import (
    CONF_JELLYSEERR_API_KEY,
    CONF_JELLYSEERR_URL,
    CONF_SUBSCRIPTION_PROVIDER_IDS,
    CONF_WATCH_REGION,
    DEFAULT_WATCH_REGION,
    DOMAIN,
)
from .jellyseerr import RemoteLibraryStatus
from .jellyseerr_runtime import get_request_service
from .letterboxd import (
    MAX_ROWS,
    parse_diary,
)
from .letterboxd import (
    commit as commit_diary,
)
from .letterboxd import (
    preview as preview_diary,
)
from .metadata import (
    Credit,
    Genre,
    MetadataDetails,
    MetadataPage,
    MetadataReference,
    MetadataSummary,
    ProviderAvailability,
    Season,
    WatchProvider,
    WatchProviderOption,
    validate_region,
)
from .models import (
    CollectionEntry,
    ExternalIdentifier,
    Media,
    MediaRequest,
    MediaType,
    Profile,
    Rating,
    TVProgress,
    Viewing,
    valid_personal_rating,
    validate_uuid,
)
from .provider_runtime import get_provider
from .storage import LibraryRepository, MutationResult
from .tracking import (
    RecentCollectionItem,
    RequestHistoryItem,
    TrackingService,
    ViewingHistoryItem,
)


def uuid_value(value: Any) -> str:
    try:
        validate_uuid(value)
    except ValueError:
        raise vol.Invalid("Expected a canonical UUID") from None
    return value


def aware_datetime(value: Any) -> datetime:
    if not isinstance(value, str):
        raise vol.Invalid("Expected an ISO 8601 timestamp")
    try:
        result = datetime.fromisoformat(value)
        if result.utcoffset() is None:
            raise ValueError
    except ValueError:
        raise vol.Invalid("Expected a timezone-aware ISO 8601 timestamp") from None
    return result


def strict_int(value: Any) -> int:
    if type(value) is not int:
        raise vol.Invalid("Expected an integer")
    return value


UUID = uuid_value
REVISION = vol.All(strict_int, vol.Range(min=0))


def personal_rating(value: Any) -> float:
    if not valid_personal_rating(value):
        raise vol.Invalid("Expected a rating from 1 to 10 in half-point increments")
    return value


RATING = personal_rating
SEASON = vol.All(strict_int, vol.Range(min=0))
EPISODE = vol.All(strict_int, vol.Range(min=1))
TEXT = vol.All(str, vol.Length(min=1, max=500))
COMMON = {vol.Required("config_entry_id"): TEXT, vol.Required("profile_id"): UUID}
MUTATION = {**COMMON, vol.Required("expected_revision"): REVISION}
MEDIA = {vol.Required("media_id"): UUID}
VIEWING = {vol.Required("viewing_id"): UUID}
POSITION = {
    vol.Optional("season"): vol.Any(None, SEASON),
    vol.Optional("episode"): vol.Any(None, EPISODE),
}
VIEW_FIELDS: dict[Any, Any] = {
    vol.Required("watched_at"): aware_datetime,
    vol.Optional("notes"): vol.Any(None, vol.All(str, vol.Length(max=5000))),
    **POSITION,
}
EXTERNAL_IDS = vol.All(
    [
        {
            vol.Required("namespace"): vol.All(
                str, vol.Match(r"^[a-z0-9][a-z0-9_.-]{0,63}$")
            ),
            vol.Required("value"): vol.All(str, vol.Length(min=1, max=200)),
        }
    ],
    vol.Length(max=16),
)
METADATA_COMMON = {
    vol.Required("config_entry_id"): TEXT,
    vol.Required("media_type"): vol.In(["movie", "tv"]),
    vol.Optional("language", default="en-US"): vol.All(str, vol.Length(min=2, max=35)),
}

# Each command schema excludes unknown fields.
COMMANDS: dict[str, dict] = {
    "overview": {vol.Required("config_entry_id"): TEXT},
    "search": {**COMMON, vol.Required("query"): TEXT},
    "library": COMMON,
    "watchlist": COMMON,
    "history": COMMON,
    "history/detailed": COMMON,
    "media/list": COMMON,
    "collection/recent": {
        **COMMON,
        vol.Required("kind"): vol.In(["library", "watchlist"]),
    },
    "media/lookup": {
        **COMMON,
        vol.Required("media_type"): vol.In(["movie", "tv"]),
        vol.Required("namespace"): vol.All(
            str, vol.Match(r"^[a-z0-9][a-z0-9_.-]{0,63}$")
        ),
        vol.Required("external_id"): vol.All(str, vol.Length(min=1, max=200)),
    },
    "details": {**COMMON, **MEDIA},
    "media/create": {
        **MUTATION,
        vol.Required("title"): TEXT,
        vol.Required("media_type"): vol.In(["movie", "tv"]),
        vol.Optional("external_ids"): EXTERNAL_IDS,
    },
    "library/add": {**MUTATION, **MEDIA},
    "watchlist/add": {**MUTATION, **MEDIA},
    "collection/remove": {
        **MUTATION,
        **MEDIA,
        vol.Required("kind"): vol.In(["library", "watchlist"]),
    },
    "viewing/record": {**MUTATION, **MEDIA, **VIEW_FIELDS},
    "viewing/update": {**MUTATION, **VIEWING, **VIEW_FIELDS},
    "viewing/remove": {**MUTATION, **VIEWING},
    "rating/set": {**MUTATION, **MEDIA, vol.Required("value"): RATING},
    "rating/update": {**MUTATION, **MEDIA, vol.Required("value"): RATING},
    "rating/remove": {**MUTATION, **MEDIA},
    "progress/set": {
        **MUTATION,
        **MEDIA,
        vol.Required("season"): SEASON,
        vol.Required("episode"): EPISODE,
    },
    "requests": COMMON,
    "jellyseerr/search": {
        vol.Required("config_entry_id"): TEXT,
        vol.Required("query"): vol.All(str, vol.Length(min=1, max=200)),
    },
    "jellyseerr/status": {
        vol.Required("config_entry_id"): TEXT,
        vol.Required("profile_id"): UUID,
        vol.Required("media_type"): vol.In(["movie", "tv"]),
        vol.Required("external_id"): vol.All(str, vol.Length(min=1, max=12)),
    },
    "request/create": {**MUTATION, **MEDIA},
    "requests/refresh": {**COMMON, vol.Required("request_id"): UUID},
    "requests/remove": {**MUTATION, vol.Required("request_id"): UUID},
    "letterboxd/preview": {
        **COMMON,
        vol.Required("csv"): vol.All(str, vol.Length(min=1, max=1_000_000)),
    },
    "letterboxd/import": {
        **MUTATION,
        vol.Required("csv"): vol.All(str, vol.Length(min=1, max=1_000_000)),
        vol.Required("selections"): vol.All(
            [
                {
                    vol.Required("index"): vol.All(
                        strict_int, vol.Range(min=0, max=MAX_ROWS - 1)
                    ),
                    vol.Required("media_id"): vol.Any("new", UUID),
                }
            ],
            vol.Length(max=MAX_ROWS),
        ),
    },
    "movie/watched": {**MUTATION, **MEDIA, vol.Required("watched_at"): aware_datetime},
    "metadata/search": {
        **METADATA_COMMON,
        vol.Required("query"): TEXT,
        vol.Optional("page", default=1): vol.All(strict_int, vol.Range(min=1, max=500)),
    },
    "metadata/discover": {
        **METADATA_COMMON,
        vol.Optional("page", default=1): vol.All(strict_int, vol.Range(min=1, max=500)),
    },
    "metadata/details": {
        **METADATA_COMMON,
        vol.Required("external_id"): vol.All(str, vol.Length(min=1, max=12)),
        vol.Optional("refresh", default=False): bool,
    },
    "metadata/genres": METADATA_COMMON,
    "metadata/availability": {
        vol.Required("config_entry_id"): TEXT,
        vol.Required("media_type"): vol.In(["movie", "tv"]),
        vol.Required("external_id"): vol.All(str, vol.Length(min=1, max=12)),
        vol.Optional("refresh", default=False): bool,
    },
}


_DTO_FIELDS = {
    Profile: ("id", "name"),
    ExternalIdentifier: ("namespace", "value"),
    Media: ("id", "media_type", "title", "external_ids"),
    CollectionEntry: ("id", "profile_id", "media_id", "kind", "added_at"),
    Viewing: (
        "id",
        "profile_id",
        "media_id",
        "watched_at",
        "created_at",
        "updated_at",
        "notes",
        "season",
        "episode",
        "diary_date",
        "diary_rating",
        "diary_url",
        "diary_year",
    ),
    Rating: ("profile_id", "media_id", "value", "updated_at"),
    TVProgress: ("profile_id", "media_id", "season", "episode", "updated_at"),
    MediaRequest: (
        "id",
        "profile_id",
        "media_id",
        "request_type",
        "provider",
        "external_request_id",
        "status",
        "created_at",
        "updated_at",
    ),
    RequestHistoryItem: ("request", "media"),
    RecentCollectionItem: ("media", "added_at"),
    ViewingHistoryItem: ("viewing", "media", "rating"),
    MetadataReference: ("media_type", "external_id"),
    Genre: ("id", "name"),
    Credit: ("name", "role"),
    MetadataSummary: (
        "reference",
        "title",
        "overview",
        "release_date",
        "poster_path",
        "backdrop_path",
    ),
    MetadataPage: ("items", "page", "total_pages"),
    Season: ("season_number", "episode_count"),
    WatchProviderOption: ("provider_id", "name", "logo_path"),
    WatchProvider: ("provider_id", "name", "logo_path", "categories"),
    ProviderAvailability: ("region", "fetched_at", "link", "providers"),
    AvailabilityProvider: (
        "provider_id",
        "name",
        "logo_path",
        "categories",
        "included_in_subscription",
    ),
    AvailabilityResult: ("region", "fetched_at", "link", "providers"),
    MetadataDetails: (
        "summary",
        "genres",
        "cast",
        "crew",
        "recommendations",
        "fetched_at",
        "language",
        "seasons",
    ),
}


def serialize(value: Any) -> Any:
    """Convert domain values to JSON-compatible API objects."""
    if isinstance(value, datetime):
        return value.isoformat()
    if fields := _DTO_FIELDS.get(type(value)):
        return {field: serialize(getattr(value, field)) for field in fields}
    if isinstance(value, dict):
        return {key: serialize(item) for key, item in value.items()}
    if isinstance(value, tuple | list):
        return [serialize(item) for item in value]
    return value


def repository_for(hass: HomeAssistant, entry_id: str) -> LibraryRepository:
    entry = hass.config_entries.async_get_entry(entry_id)
    if (
        entry is None
        or entry.domain != DOMAIN
        or entry.state is not ConfigEntryState.LOADED
    ):
        raise LookupError("CineTrack entry is not loaded")
    return entry.runtime_data


async def execute(
    hass: HomeAssistant, command: str, data: dict[str, Any], context: Context
) -> dict[str, Any]:
    """Execute a validated request and emit events only after a changed commit."""
    if not context.user_id:
        raise Unauthorized(context=context)
    user = await hass.auth.async_get_user(context.user_id)
    if user is None or not user.is_active:
        raise Unauthorized(context=context)
    repository = repository_for(hass, data["config_entry_id"])
    profile = await repository.async_profile_for_user(user.id, user.name or "User")
    supplied_profile = data.get("profile_id")
    if supplied_profile is not None and supplied_profile != profile.id:
        raise Unauthorized(context=context)
    if (
        command in {"request/create", "requests/remove", "requests/refresh"}
        and not user.is_admin
    ):
        raise Unauthorized(context=context)
    data = dict(data)
    data["profile_id"] = profile.id
    service = TrackingService(repository)
    if command in {"letterboxd/preview", "letterboxd/import"}:
        rows = await hass.async_add_executor_job(parse_diary, data["csv"])
        profile = data["profile_id"]
        timezone = ZoneInfo(hass.config.time_zone)
        if command == "letterboxd/preview":
            snapshot = await service.async_snapshot(profile)
            rows_preview = await hass.async_add_executor_job(
                preview_diary, snapshot, profile, rows, timezone
            )
            return {
                "revision": snapshot.revision,
                "rows": rows_preview,
                "media": serialize(
                    [
                        media
                        for media in snapshot.media
                        if media.media_type is MediaType.MOVIE
                    ]
                ),
            }
        selected = data["selections"]
        selections = {item["index"]: item["media_id"] for item in selected}
        if len(selections) != len(selected):
            raise ValueError("Duplicate diary selection")
        result = await commit_diary(
            repository_for(hass, data["config_entry_id"]),
            profile,
            rows,
            selections,
            timezone,
            data["expected_revision"],
        )
        return {
            "revision": result.revision,
            "changed": result.changed,
            "count": result.value,
        }
    if command == "jellyseerr/search":
        entry = hass.config_entries.async_get_entry(data["config_entry_id"])
        if entry is None:
            raise LookupError("CineTrack entry is not loaded")
        if not (
            entry.data.get(CONF_JELLYSEERR_URL)
            and entry.data.get(CONF_JELLYSEERR_API_KEY)
        ):
            return {"configured": False, "items": []}
        results = await get_request_service(hass, data["config_entry_id"]).async_search(
            data["query"]
        )
        return {
            "configured": True,
            "items": [
                {
                    "media_type": item.media_type,
                    "external_id": item.tmdb_id,
                    "title": item.title,
                    "overview": item.overview,
                    "release_date": item.release_date,
                    "poster_path": item.poster_path,
                    "library_status": item.library_status,
                    "request_status": item.request_status,
                }
                for item in results
            ],
        }
    if command == "jellyseerr/status":
        entry = hass.config_entries.async_get_entry(data["config_entry_id"])
        if entry is None:
            raise LookupError("CineTrack entry is not loaded")
        if not (
            entry.data.get(CONF_JELLYSEERR_URL)
            and entry.data.get(CONF_JELLYSEERR_API_KEY)
        ):
            return {"status": {"configured": False}}
        request_service = get_request_service(hass, data["config_entry_id"])
        status = await request_service.async_get_title_status(
            MediaType(data["media_type"]), data["external_id"]
        )
        _, media = await service.async_find_media_by_external_id(
            data["profile_id"],
            MediaType(data["media_type"]),
            "tmdb",
            data["external_id"],
        )
        local_request = None
        if media is not None:
            snapshot = await service.async_snapshot(data["profile_id"])
            local_request = max(
                (
                    request
                    for request in snapshot.requests
                    if request.profile_id == snapshot.household_profile.id
                    and request.media_id == media.id
                    and request.provider == "jellyseerr"
                    and request.provider_instance == request_service.provider_instance
                ),
                key=lambda request: (request.created_at, request.id),
                default=None,
            )
        return {
            "status": {
                "configured": True,
                "local_request_status": (
                    local_request.status if local_request else None
                ),
                "local_request_id": local_request.id if local_request else None,
                "library_status": status.library_status,
                "already_in_library": status.library_status
                in {
                    RemoteLibraryStatus.PARTIALLY_AVAILABLE,
                    RemoteLibraryStatus.AVAILABLE,
                },
                "request_status": status.request.status if status.request else None,
            }
        }
    if command == "metadata/availability":
        entry = hass.config_entries.async_get_entry(data["config_entry_id"])
        if entry is None:
            raise LookupError("CineTrack entry is not loaded")
        region = validate_region(
            entry.options.get(CONF_WATCH_REGION, DEFAULT_WATCH_REGION)
        )
        configured_ids = entry.options.get(CONF_SUBSCRIPTION_PROVIDER_IDS, [])
        if not isinstance(configured_ids, list) or any(
            not isinstance(value, str)
            or not value.isascii()
            or not value.isdecimal()
            or len(value) > 12
            for value in configured_ids
        ):
            raise ValueError("Invalid subscription settings")
        availability = await get_provider(
            hass, data["config_entry_id"]
        ).async_get_availability(
            MediaType(data["media_type"]),
            data["external_id"],
            region,
            refresh=data["refresh"],
        )
        availability_result = match_subscriptions(
            availability, frozenset(int(value) for value in configured_ids)
        )
        return {"availability": serialize(availability_result)}
    if command.startswith("metadata/"):
        provider = get_provider(hass, data["config_entry_id"])
        kind = MediaType(data["media_type"])
        language = data["language"]
        metadata_value: MetadataPage | MetadataDetails | tuple[Genre, ...]
        if command == "metadata/discover":
            metadata_value = await provider.async_discover(kind, language, data["page"])
        elif command == "metadata/search":
            metadata_value = await provider.async_search(
                kind, data["query"], language, data["page"]
            )
        elif command == "metadata/details":
            metadata_value = await provider.async_get(
                kind, data["external_id"], language, refresh=data["refresh"]
            )
        elif command == "metadata/genres":
            metadata_value = await provider.async_genres(kind, language)
        else:
            raise HomeAssistantError("Unsupported CineTrack metadata operation")
        return {"metadata": serialize(metadata_value)}
    if command == "media/lookup":
        revision, media = await service.async_find_media_by_external_id(
            data["profile_id"],
            MediaType(data["media_type"]),
            data["namespace"],
            data["external_id"],
        )
        return {"revision": revision, "media": serialize(media)}
    if command in {
        "overview",
        "search",
        "library",
        "watchlist",
        "history",
        "history/detailed",
        "media/list",
        "requests",
        "collection/recent",
        "details",
    }:
        revision, value = await service.async_query(
            command,
            data.get("profile_id"),
            data.get("kind", data.get("query", data.get("media_id", ""))),
        )
        if command in {"overview", "details"}:
            result = {"revision": revision, **serialize(value)}
            if command == "overview":
                result["role"] = "admin" if user.is_admin else "user"
            return result
        return {"revision": revision, "items": serialize(value)}

    if command in {"requests/refresh", "requests/remove"}:
        profile = (await repository.async_load()).household_profile.id
        requests = get_request_service(hass, data["config_entry_id"])
        if command == "requests/refresh":
            result = await requests.async_refresh_request(profile, data["request_id"])
            removed = result.removed
        else:
            result = await requests.async_delete_request(
                profile, data["request_id"], expected_revision=data["expected_revision"]
            )
            removed = True
        if result.changed:
            hass.bus.async_fire(
                "cinetrack_request_changed",
                {
                    "profile_id": profile,
                    "media_id": result.value.media_id,
                    "request_id": result.value.id,
                    "status": "removed" if removed else result.value.status,
                },
                context=context,
            )
        return {
            "revision": result.revision,
            "changed": result.changed,
            "value": serialize(result.value),
            "removed": removed,
        }

    profile = data["profile_id"]
    revision = data["expected_revision"]
    media_id: str = data.get("media_id", "")
    event: str | None = None
    extra: dict[str, Any] = {}
    result: MutationResult[Any]
    if command == "media/create":
        await service.async_snapshot(profile)
        result = await service.async_create_media(
            MediaType(data["media_type"]),
            data["title"],
            external_ids=tuple(
                ExternalIdentifier(**item) for item in data.get("external_ids", [])
            ),
            expected_revision=revision,
        )
        event, media_id = "media_added", result.value.id
    elif command == "request/create":
        profile = (await repository.async_load()).household_profile.id
        result = await get_request_service(
            hass, data["config_entry_id"]
        ).async_create_request(profile, media_id, expected_revision=revision)
        event = "request_changed"
        extra = {"request_id": result.value.id, "status": result.value.status}
    elif command in {"library/add", "watchlist/add"}:
        membership_method = (
            service.async_add_to_library
            if command == "library/add"
            else service.async_add_to_watchlist
        )
        result = await membership_method(profile, media_id, expected_revision=revision)
        event, extra = "media_added", {"kind": command.split("/")[0]}
    elif command == "collection/remove":
        removal_method = (
            service.async_remove_from_library
            if data["kind"] == "library"
            else service.async_remove_from_watchlist
        )
        result = await removal_method(profile, media_id, expected_revision=revision)
        event, extra = "collection_removed", {"kind": data["kind"]}
    elif command == "viewing/record":
        fields = {
            key: data[key] for key in ("notes", "season", "episode") if key in data
        }
        result = await service.async_record_viewing(
            profile, media_id, data["watched_at"], expected_revision=revision, **fields
        )
        event, extra = "viewing_recorded", {"viewing_id": result.value.id}
    elif command == "movie/watched":
        result = await service.async_mark_movie_watched(
            profile, media_id, data["watched_at"], expected_revision=revision
        )
        event, extra = "media_watched", {"viewing_id": result.value.id}
    elif command == "viewing/update":
        fields = {
            key: data[key] for key in ("notes", "season", "episode") if key in data
        }
        result = await service.async_update_viewing(
            profile,
            data["viewing_id"],
            data["watched_at"],
            expected_revision=revision,
            **fields,
        )
    elif command == "viewing/remove":
        result = await service.async_remove_viewing(
            profile, data["viewing_id"], expected_revision=revision
        )
    elif command in {"rating/set", "rating/update"}:
        rating_method = (
            service.async_set_rating
            if command == "rating/set"
            else service.async_update_rating
        )
        result = await rating_method(
            profile, media_id, data["value"], expected_revision=revision
        )
        event = "rating_changed"
    elif command == "rating/remove":
        result = await service.async_remove_rating(
            profile, media_id, expected_revision=revision
        )
        event = "rating_changed"
    elif command == "progress/set":
        result = await service.async_set_tv_progress(
            profile,
            media_id,
            data["season"],
            data["episode"],
            expected_revision=revision,
        )
        event = "tv_progress_changed"
    else:
        raise HomeAssistantError("Unsupported CineTrack operation")
    if result.changed and event is not None:
        hass.bus.async_fire(
            f"cinetrack_{event}",
            {"profile_id": profile, "media_id": media_id, **extra},
            context=context,
        )
    return {
        "revision": result.revision,
        "changed": result.changed,
        "value": serialize(result.value),
    }
