# CineTrack technical architecture

Status: M0–M8 and five M9 cards are implemented, including local tracking, HA interfaces, TMDB
metadata and watch availability, the panel, optional Jellyseerr requests,
assisted Letterboxd links and diary import, and optional Lovelace cards.
Additional models remain proposals. See the [README](../README.md).

## 1. System architecture

CineTrack is a Home Assistant (HA) custom integration and a locally hosted
frontend. It is a modular monolith: one deployment, one process, and explicit
module boundaries, not independent services.

```text
 HA sidebar panel / optional dashboard cards (Lit + TypeScript)
                 | HA authenticated WebSocket / HA actions
                 v
 HA adapter: config flows, WebSocket, actions, entities, diagnostics
                 | typed commands and queries + caller context
                 v
 Application: catalog, tracking, profiles, requests, import/export
           |                         |
           v                         v
 Domain models/rules          Provider ports (protocols)
           |                         |
           v                         v
 HA Store repository          TMDB / Jellyseerr / optional Letterboxd adapters
```

Dependencies point inward: the domain knows neither HA nor HTTP nor provider
schemas; application services use domain objects and repository/provider
interfaces. HA and provider adapters translate at the boundaries. Transport
DTOs are not persistence models. All clients share the same application
services, validation, and authorization policy.

**Ownership invariant:** CineTrack owns personal tracking data and its stable
IDs. Provider metadata, identifiers, requests, and statuses are references or
observations, never the identity or source of truth of a user's watchlist,
history, collection, or ratings. Refreshes, outages, switching credentials, or
removing a provider must not delete or overwrite personal records. Local
tracking and locally stored titles remain available when providers are offline;
expired provider metadata is not served.

### Proposed layout

```text
custom_components/cinetrack/
  manifest.json, __init__.py, config_flow.py, const.py
  strings.json, translations/, services.yaml, services.py
  websocket.py, sensor.py, diagnostics.py
  domain/             # value objects, aggregates, invariants
  application/        # commands, queries, policies, ports
  infrastructure/     # Store repository, migrations, cache, HTTP adapters
  frontend/           # released Vite build artifacts
frontend/
  src/api/            # typed HA transport
  src/components/     # shared Lit UI
  src/panel/          # panel shell and views
  src/cards/          # optional dashboard entry point
tests/                # domain, integration, provider and frontend tests
docs/architecture.md
```

Files and packages can be consolidated until needed; the boundaries matter
more than this sketch. Avoid importing frontend or HA code into the domain.

### HA lifecycle and deployment

- One config entry per HA instance (`single_config_entry`); shared household
  records and HA-user-bound personal profiles. ConfigFlow requires a user-supplied TMDB key; optional
  Jellyseerr settings are separate. OptionsFlow supports TMDB key updates,
  ISO country region, and subscription-provider preferences.
- Manifest declares custom-integration version, `config_flow`, required
  dependencies and a verified integration type and IoT class. Pin any external
  Python requirements; prefer HA's shared asynchronous HTTP session.
- In `async_setup`, register domain actions and WebSocket commands once.
  Resolve the explicitly supplied `config_entry_id` at call time; return a
  clear error when no matching entry is loaded. Register actions in
  `services.py` and describe them in `services.yaml` and translations.
- `async_setup_entry` loads and validates local Store data, constructs typed
  entry `runtime_data`, starts optional provider facilities, registers the
  panel and forwards entity platforms. Do not block local startup on a
  transient provider outage. Unrecoverable local storage errors must fail
  visibly instead of creating an empty library.
- Register a custom panel via HA's `panel_custom` integration, serve built
  static files using `async_register_static_paths`, and remove the panel on
  unload. Respect global registration lifetime: register static paths once per
  HA process, avoid duplicates on reload, and keep only public build assets
  under them. Unload platforms, subscriptions, timers and owned tasks; avoid
  closing HA's shared HTTP session. Keep persisted data on reload/disable.
- Optional cards ship as a separate JavaScript module and manually registered
  dashboard resource; panel registration does not register that resource.
  The README documents UI/YAML setup and cache busting. The card and panel
  modules guard their custom-element registrations. HA safe mode does not
  load dashboard resources.
- Run all I/O asynchronously; move genuinely blocking work to HA's executor.
  Poll only when needed, with bounded timeouts, concurrency, backoff and
  cancellation. A coordinator is appropriate for shared provider-backed
  entity data, not as the source of truth for local tracking.

## 2. Domain models and relationships

Local media, profile, collection entry, and viewing IDs are generated UUIDs,
serialized as strings. M1 accepts timezone-aware timestamps and persists them
in UTC as ISO 8601 strings. Date-only viewing support and public DTO schemas
remain future design work.

| Model | Key fields and relationships | Rules |
| --- | --- | --- |
| `Profile` | ID, name, optional HA user ID | The household profile owns shared collections and requests. Each personal profile maps uniquely to an HA user. |
| `Media` | ID, type (`movie` or `tv`), locally supplied title, optional `ExternalIdentifier` values | References are provider-neutral and unique per `(type, namespace, value)`; they are never primary IDs. The provider metadata cache is separate and in-memory. |
| `CollectionEntry` | ID, profile ID, media ID, kind (`library` or `watchlist`), added time | At most one entry per profile/media/kind; memberships are independent. |
| `Viewing` | ID, profile ID, media ID, watched/created/updated timestamps, optional notes, TV season/episode, and imported diary date, rating, URI and year | Multiple distinct viewings and rewatches are valid, including on the same date. Imported ratings are source observations, not the profile's current rating. A TV episode requires both season and episode. |
| `Rating` | profile ID, media ID, value, updated time | At most one per profile/media; CineScore 1–10 in 0.5 increments. Absence means unrated. Independent of viewings. |
| `TVProgress` | profile ID, media ID, season, episode, updated time | Latest user-selected position for a show; season is non-negative, episode is positive. It does not create a viewing. |
| Metadata details | provider reference, metadata, fetched time and language | Replaceable in-memory provider cache, separate from personal records. |
| Availability snapshot | region, provider IDs, offer categories, TMDB watch link and fetch time | Region-specific, cached provider observation; never a local playback guarantee or personal tracking record. |
| `MediaRequest` | ID, profile ID, media ID, request type, provider, server fingerprint, optional external request ID, status, created/updated timestamps | Local provider observation, not a viewing or availability guarantee. The fingerprint isolates server histories and is omitted from API DTOs. Approval and availability are separate. |
| Diary import preview | transient parsed CSV rows, suggestions and library revision | User confirms selections; no persistent import job or external access. |

One media item can have multiple external references and personal records.
Removing an entry does not
delete media, viewings, ratings, or progress. Explicit media deletion,
merge/split semantics, and retention need the decisions in section 11. No
provider refresh can alter personal fields.

## 3. Application services

Commands resolve the authenticated HA user server-side; an asserted profile ID
must match that user's profile. User-less action contexts are rejected. The
overview returns the user's administrator or normal-user role. Jellyseerr
request mutations remain administrator-only.

| Service | Responsibilities |
| --- | --- |
| Catalog | Search and resolve metadata through provider ports; selected references can be attached to a new local media ID. Search results are transient; stale fallback is not implemented. |
| Tracking (implemented internally) | Create/read media; manage library/watchlist membership, viewing sessions, ratings and TV progress; query memberships, history and watched/unwatched media. Validate invariants and commit without provider calls. |
| Profiles | Create a profile for the HA owner at initial startup and resolve or create profiles for authenticated users. |
| Requests | Check provider capability, require an explicit user action, send a request and reconcile remote status. Do not mutate personal tracking on provider success/failure. |
| Import/export | Stage a user-provided export, validate and preview matches; commit only confirmed records, with deduplication and per-item errors. Export local personal data in a versioned portable format. |
| Query/subscription | Read projections with bounded pagination; publish invalidations only after successful commits. |

Tracking mutations require the current revision and return a value, resulting
revision, and changed flag. Duplicate membership and identical values are
no-ops. Setting a different existing rating fails; explicit update is required.
Marking a movie watched is idempotent when any viewing exists; record a
viewing explicitly for a rewatch. Viewing updates preserve omitted optional
fields; explicit `None` clears them. Watched and unwatched queries cover all
registered local media. A TV viewing with an episode position records that
episode but does not mark the entire show watched; a title-wide TV viewing
without an episode position does. The model has no completed, paused, or
abandoned state, nor episode-count data to infer completion from progress.
The TV viewing forms suggest the episode after the most recently watched
episode, or S1 E1 when none is logged. When TMDB season counts are available,
the suggestion moves to the next season after its last episode if that season
has episodes. Otherwise it increments within the current season and can be
corrected manually. Users can clear both fields to log the whole show; the
independent TV progress position is not changed by logging.

Letterboxd logging is manual: open the exported film URI when available,
otherwise the public title search, then complete the diary entry on Letterboxd.
The user can upload the diary CSV, preview suggestions, and explicitly select
existing or new movie identities before a single atomic import. The CSV's
`Watched Date` is a calendar date, retained separately; the timestamp is noon
in the HA configured timezone converted to UTC. The per-row diary rating is
preserved with the viewing and never replaces the profile's current rating.
Exact URI and title matching are hints; year narrows title matches only when
previously imported year evidence exists. Duplicate checks reject same-movie
same-calendar-date viewings, including within a batch. There is no automatic
login, scraping, private API, diary write, RSS feed, or export.

## 4. Storage and migrations

- Use one installation-wide HA `Store` key, independent of config-entry IDs.
  It stores the household and personal profiles, revision, media identities, and personal
  tracking records. Provider snapshots must remain separate from personal
  records; credentials stay in config-entry data. Store files are internal,
  not a public editing interface.
- Serialize updates under one async repository lock: read current in-memory
  snapshot, validate, construct the new snapshot, persist it, then expose it
  and emit invalidations. Use `async_save` for personal mutations and report
  success only after it completes; delayed cache writes may be coalesced.
  M1 enables atomic writes, checks the file before loading, compares a Store
  read with the validated disk snapshot, and reads back each save: HA 2025.7's
  `Store` can otherwise use stale cached data, log a write failure without
  raising, or replace corrupt JSON with an empty state. A failed or uncertain
  write disables the repository until the integration reloads; the next load
  reconciles from disk. The design assumes one HA process and one active
  repository, not cross-process transactions.
- Include a monotonically increasing library `revision` in the authoritative
  document. M1 rejects a stale `expected_revision` for all mutations and does
  not increment the revision or write for a no-op. A future client-facing
  create operation needs a reviewed retry/idempotency design; M1 does not
  implement an operation ledger.
- Version Store data independently of HA ConfigFlow `VERSION` and
  `MINOR_VERSION`, using the HA Store envelope's `version` and
  `minor_version` (an absent minor version means 1). The current schema is
  3.2. Required data fields are `revision`, `household_profile`, `profiles`, `media`,
  `collections`, `viewings`, `ratings`, `tv_progress`, and `requests`.
  Records require their identity, relationship, and timestamp fields;
  `external_ids` on media and `notes`, `season`, `episode`, and diary fields
  on viewings may be omitted and default to empty or null. Unknown fields, invalid
  records, and missing required fields fail closed rather than being
  discarded.
- Schema 3.1 is validated and atomically rewritten as 3.2 on load, retaining
  personal rating numbers and all other records unchanged; the write is read
  back and verified before use. Imported viewing diary ratings remain half-star
  units and are not converted. Older CineTrack versions cannot read 3.2, even if
  no half-point score has been saved. Back up HA before upgrading; downgrade
  requires restoring a pre-upgrade backup and loses later changes. Earlier
  development schemas are not migrated. Store does not provide cross-file
  transactions.
- HA backups are the primary disaster recovery path; document how the config
  and `.storage` are backed up and restored together. A future portable export
  must include stable IDs, relationships, provenance, and version, exclude
  credentials, and validate before a user-confirmed import. It is not a
  substitute for backup until restore is tested.
- Reload, disable, integration removal and reinstallation retain data. A new
  entry automatically reopens the installation-wide Store; no entry ID or
  credentials are needed to identify it. No purge operation is implemented.
  This assumes one CineTrack installation per HA configuration and does not
  imply data survives deleting that configuration or restoring a backup that
  omits the Store.
- Establish size/performance budgets with representative libraries. Store is
  appropriate initially; if whole-document writes or memory become excessive,
  design a separately migrated backend rather than silently changing format.

## 5. Provider interfaces

The metadata protocol returns typed normalized values and typed failures, not
raw HTTP responses. The adapter owns provider-specific
schemas, authentication, rate limiting, and error mapping.

| Port / adapter | Operations | Semantics |
| --- | --- | --- |
| `MetadataProvider` | search, details, genres | Typed references, metadata and errors; no personal fields. Details include fetch time and language. |
| TMDB watch-provider adapter (implemented) | movie/TV watch providers by external ID and region | Maps subscription, free, ad-supported, rent and buy categories; exposes the TMDB-supplied watch link. Provider data is advisory, not proof of playability. |
| `AvailabilityProvider` port | `get_availability(reference, region)` | Future provider-neutral port for additional availability sources; no second source is implemented. |
| `RequestProvider` | `create_request(reference, selection)`, `get_request(reference)` | Explicitly distinguish accepted, rejected and unknown outcomes; normalize remote status without inventing a mapping. |
| `ImportSource` | `parse` and `match_candidates` for a verified format | Only stages candidates; no automatic commit or provider-controlled changes to records. |

TMDB supplies search, details, genres, credits, artwork paths and recommendations
through its v3 API. TV credits are latest-season credits. Key validation occurs
on setup and replacement, not each startup. The key stays in the HA config
entry and is not encrypted by CineTrack. The options flow stores the
ISO 3166-1 alpha-2 watch region and selected TMDB provider IDs in config-entry
options, separate from the tracking Store; the initial region is `NL`. Metadata
uses a separate bounded in-memory cache: search 15 minutes, details six hours,
genres 24 hours and availability 12 hours. Availability cache keys include
media type, TMDB ID and region; explicit refresh bypasses the cache. Unload,
restart and key replacement discard the cache. Expired or stale data is never
presented as current availability. Concurrent lookups for the same key are
coalesced; unrelated keys do not block one another. No images are downloaded or proxied.
Provider references are typed by media kind; local UUIDs remain primary
identifiers. The TMDB watch-provider endpoints are powered by JustWatch and
require attribution to JustWatch; the UI names and links the source. It uses
the TMDB-supplied watch URL, never an invented playback link. Continue to
review data and image licensing before release.

Jellyseerr is optional; the adapter accepts a configured base URL and API key.
It uses the API v1 routes and `X-Api-Key` authentication documented by the
Seerr project, the successor to Jellyseerr/Overseerr. The client handles search,
movie/TV status, request lookup, request creation and reconciliation.
Provider DTOs and status mapping stay inside the adapter. Remote request
approval is not media availability; library availability is read separately.
Failure or disablement affects provider state, not local tracking or request
history. A specific Jellyseerr release matrix has not been verified.

For remote request creation, persist a local `unknown` intent before sending.
A timeout, server failure, or unparseable response after transmission remains
unknown; do not automatically retry. On a later explicit user action,
reconcile with Jellyseerr before deciding whether submission is safe. A
provider instance is identified by its normalized base URL so observations
from an old server cannot block or be reconciled against a newly configured
server. Local operation IDs do not make a remote API idempotent. Validate
remote URLs and disable redirects to avoid forwarding credentials to another
origin; never accept arbitrary provider URLs from ordinary API calls. A
process-wide submission lock survives provider reconfiguration and entry
reload so a replacement service cannot race an in-flight submission.
Refreshing removes a local observation only when its specific remote request
is confirmed missing or an unidentified intent has a known empty request list
and no pending, processing, or unknown media state. Deletion cancels the
identified remote request before removing its local observation; a 404 also
confirms absence, while provider failures retain the local record. Requests
without an external ID cannot cancel a different user's request by title.

Provider errors are categorized as authentication, unavailable/timeout,
rate-limited, invalid response, and not found. Propagate sanitized errors;
stale fallback is not implemented. Never substitute empty personal records
for an error.

## 6. WebSocket API contracts

The implemented local API uses HA's authenticated WebSocket envelopes and
the `cinetrack/v1/` command prefix. A profile ID is not authorization:
the server verifies it against the authenticated user. Every command requires
`config_entry_id`. Local commands except `overview` also require the user's `profile_id` (canonical UUID).
Mutations require `expected_revision`, a non-negative integer. Unknown fields
are rejected. Timestamps are timezone-aware ISO 8601; IDs are internal UUIDs.

| Suffix | Additional fields | Result |
| --- | --- | --- |
| `overview` | — | `{profile: {id, name}, revision, counts: {library, watchlist, watched, viewings}}` |
| `search` | `query` | `{revision, items}`; case-insensitive local title search |
| `library`, `watchlist`, `history` | — | `{revision, items}` |
| `history/detailed` | — | `{revision, items}`; viewing, local media and independent current rating |
| `media/list` | — | `{revision, items}`; all local media records |
| `collection/recent` | `kind` (`library` or `watchlist`) | `{revision, items}`; each item contains local media and `added_at` |
| `media/lookup` | `media_type`, `namespace`, `external_id` | `{revision, media}`; local media or null |
| `details` | `media_id` | `{revision, media, rating, progress}`; absent rating/progress is null |
| `media/create` | `title`, `media_type` (`movie` or `tv`), optional `external_ids` list of `{namespace, value}` | Mutation result with new local media |
| `library/add`, `watchlist/add` | `media_id` | Mutation result with collection entry |
| `collection/remove` | `media_id`, `kind` (`library` or `watchlist`) | Mutation result |
| `viewing/record` | `media_id`, `watched_at`, optional `notes`, `season`, `episode` | Mutation result with viewing |
| `viewing/update` | `viewing_id`, `watched_at`, optional `notes`, `season`, `episode` | Mutation result with viewing; omitted fields stay unchanged, null clears |
| `viewing/remove` | `viewing_id` | Mutation result |
| `movie/watched` | `media_id`, `watched_at` | Mutation result; idempotent when already watched |
| `rating/set`, `rating/update` | `media_id`, `value` (number 1–10 in 0.5 increments) | Mutation result; a different existing rating requires update |
| `rating/remove` | `media_id` | Mutation result |
| `progress/set` | `media_id`, `season`, `episode` | Mutation result; season >= 0 and episode >= 1 |
| `jellyseerr/search` | `query` | `{configured, items}`; normalized provider search results, or an empty list when unconfigured |
| `jellyseerr/status` | `profile_id`, `media_type`, TMDB `external_id` | `{status}`; configured flag, separate library/request status, and matching local request status |
| `requests` | `profile_id` | `{revision, items}`; household request observations joined with local media |
| `request/create` | `profile_id`, `media_id`, `expected_revision` | Mutation result; checks existing provider state, persists intent, and submits |
| `requests/refresh` | `profile_id`, `request_id` | Mutation result with `removed`; reconcile or remove a confirmed-missing local request |
| `requests/remove` | `profile_id`, `request_id`, `expected_revision` | Mutation result with `removed`; cancel the identified remote request and remove its local observation |
| `letterboxd/preview` | `profile_id`, UTF-8 `csv` | `{revision, rows, media}`; parsed diary rows and local match suggestions, without writes |
| `letterboxd/import` | `profile_id`, `expected_revision`, `csv`, `selections` of `{index, media_id}` (`media_id` is a local UUID or `new`) | `{revision, changed, count}`; revalidates the file and commits selected rows atomically |

Metadata commands do not require a profile or revision and return `{metadata: ...}`.
An unrated title has a null `rating` in responses and no stored rating record;
use `rating/remove` to clear it. A null `value` is not accepted by set/update.
Each requires `config_entry_id`, `media_type` (`movie` or `tv`) and optional
`language` (default `en-US`). `metadata/discover` takes optional `page` (1–500, default 1) and returns popular
TMDB titles for the selected movie or TV type. `metadata/search` takes `query` and optional
`page` (1–500, default 1), returning `items`, `page` and `total_pages`.
`metadata/details` takes a decimal TMDB `external_id` and optional boolean
`refresh`, returning a summary, genres, cast, crew, recommendations,
`fetched_at`, language and TV seasons with their episode counts.
`metadata/genres` returns a genre list. Summaries
include a provider reference, title, overview, release date and artwork paths.
Provider references contain `media_type` and an `external_id` object, not a local
media UUID.

`metadata/availability` takes `media_type`, decimal TMDB `external_id`, and an
optional `refresh` flag. It uses the configured region and subscription IDs
from config-entry options rather than accepting preference data from the
request. The response is `{availability: {region, fetched_at, link, providers}}`;
each provider has `provider_id`, `name`, `logo_path`, `categories`, and
`included_in_subscription`. Categories are `subscription`, `free`,
`free_with_ads`, `rent`, or `buy`. Rental and purchase categories never match a
subscription. A successful response with no region listing has an empty
provider list; provider errors are errors, not an empty list. `link` is the
TMDB-supplied regional watch page, not a playback URL.

`details` also returns `in_library`, `in_watchlist`, and `viewings`, from the
same local snapshot. Mutation results are `{revision, changed, value}`. The value is the affected
record or null. Media fields are `id`, `media_type`, `title`, and
`external_ids`; viewing fields are `id`, `profile_id`, `media_id`,
`watched_at`, `created_at`, `updated_at`, `notes`, `season`, and `episode`.
Ratings contain `profile_id`, `media_id`, `value`, and `updated_at`; progress
contains `profile_id`, `media_id`, `season`, `episode`, and `updated_at`.
Collection entries contain `id`, `profile_id`, `media_id`, `kind`, and
`added_at`. Query results and revisions come from one snapshot.

HA supplies `invalid_format` and `unauthorized` errors; CineTrack uses
`not_found`, `conflict`, `storage_error`, `provider_not_configured`,
`provider_configuration_changed`, `provider_auth`, `rate_limited`,
`provider_unavailable`, and `provider_error`. Credentials and raw provider
payloads are never returned. No operation ledger,
local pagination, subscriptions, or retry guarantee is implemented.
Explicit viewing creation is not idempotent: if a response is lost, refetch
and reconcile before retrying. This differs from the earlier proposed
operation-ID contract and must be revisited before a retrying frontend ships.

## 7. HA actions and entities

HA actions `cinetrack.add_media`, `add_to_library`, `add_to_watchlist`,
`remove_collection_entry`, `mark_watched`, `record_viewing`, `set_rating`,
and `update_rating` map to the respective WebSocket mutations above and accept
the same fields. Actions optionally return the mutation result. They require
an authenticated user context, reject user-less calls, and remain registered when
an entry is unloaded; a missing entry fails explicitly. `cinetrack.refresh_metadata`
accepts the metadata details fields and forces a refresh without changing local
records. Remote request creation is currently available through the WebSocket
API to administrators only, not as an HA action.

After a changed successful commit the HA events `cinetrack_media_added`,
`cinetrack_collection_removed`, `cinetrack_media_watched`,
`cinetrack_viewing_recorded`, `cinetrack_rating_changed`, and
`cinetrack_tv_progress_changed`, and `cinetrack_request_changed` carry
`profile_id`, `media_id`, and, where relevant, `kind`, `viewing_id`,
`request_id`, or request `status`. They contain no title, rating, notes, or
credentials. No-op operations emit no event. Events are not a durable log.

Four aggregate sensors report library memberships, watchlist memberships,
distinct watched titles, and viewing sessions in the current HA local calendar
year. They recompute from committed snapshots and refresh at local midnight;
uncertain storage makes them unavailable until reload. They do not expose
titles or notes. HA may expose, record, and retain aggregate sensor states
beyond the admin panel; users should configure entity and recorder access
appropriately. A pending-request sensor is not implemented. Sensor entities
and listeners unload with the entry; actions and WebSocket command
registrations remain process-wide. Household watched counts use distinct media
across personal profiles; yearly viewings count each personal viewing record.
Personal sensors are disabled by default because enabled HA entities can expose
their names and values to other users.

## 8. Frontend component architecture

- The implemented admin panel receives the non-secret config entry ID via panel
  configuration and uses HA's existing `hass.callWS` connection. It provides
  overview, discovery, library, watchlist, detail, history, Where to Watch,
  and Requests views. It uses tracking commands for local records and backend
  metadata/provider commands for search, details, and
  regional availability. Availability is checked per title on request, and the
  user can explicitly refresh it.
  Connection loss shows an offline state and reconnection reloads current data;
  there are no live data subscriptions. Local list cards use stored local
  fields; provider metadata is fetched for selected details rather than
  issuing one metadata request per collection item. TMDB artwork paths are
  validated and loaded from TMDB's image host without credentials; this
  reveals the viewer's IP to that host. Provider metadata views display the
  official TMDB logo and attribution notice. Availability names JustWatch as
  the data source and distinguishes subscription matches from other
  subscription, free/ad-supported, and transactional listings. Cached
  availability older than 12 hours is marked stale until refreshed. Responsive container queries
  handle a narrow panel within a wide browser; inherited HA theme tokens update
  while the panel is open.
  Jellyseerr search and request status use only HA WebSocket commands; the
  frontend never receives provider credentials or contacts the server
  directly. Unknown outcomes are shown distinctly and require explicit
  reconciliation. Requests remain visible locally if the provider is
  unconfigured.
  Movie details and history offer manual Letterboxd links. History hosts a
  bounded diary CSV preview and confirmation interface; no Letterboxd
  credentials or network requests are used by CineTrack.
- Strict TypeScript and Lit; Vite produces locally served ES modules. A panel
  entry registers a custom element; a separate optional card entry shares
  components and typed API code without relying on the panel being open.
  Bundle locally; no CDN scripts or embedded credentials.
- Panel shell receives HA `hass`, `narrow`, `route` and `panel`; owns a
  responsive header, narrow-screen sidebar control, routes and lifecycle.
  Views cover library, search/detail, history, requests, and assisted logging.
  Shared components include media tile, status indicator, filter, pagination,
  dialogs, loading/error/empty states, and accessible form controls.
- A typed transport module wraps `hass.callWS`; components never construct
  provider HTTP requests. The panel loads query state and revisions from the
  backend and refreshes after mutations or reconnects. No subscriptions,
  optimistic writes, or shared reactive client store are implemented. Handle
  HA's frequent `hass` updates without rerendering unrelated content.
- Dashboard cards validate `setConfig`, receive `hass`, expose appropriate
  sizing, and invalidate in-flight requests when removed. The watchlist,
  recent viewings, subscriptions, random selection and request cards use the
  authenticated WebSocket API. They discover the single loaded config
  entry through HA, query the current user, and refresh explicitly or on
  reconnection. Subscription checks are limited to 40 distinct titles, with
  four requests at a time; missing IDs, failures and expired results are not
  treated as proof of unavailability. Request states are local observations.
  A continue-watching card is not implemented because TV progress cannot
  distinguish incomplete from completed shows. Optional card resource installation
  is independent of panel registration. Use `ha-card` cautiously: HA notes
  that `ha-*` components are not a stable public library; avoid reliance on
  undocumented components and check helper availability across supported
  versions.
- Use HA CSS custom properties such as `--primary-text-color`,
  `--secondary-text-color`, `--primary-background-color`,
  `--card-background-color`, and `--primary-color`; use HA typography and
  card tokens. Scope styles to components, inherit theme changes dynamically,
  and never force dark mode or override global HA styles. Avoid hardcoded
  global colors. Test custom, light, and dark themes, contrast, keyboard focus,
  screen readers, localization, and desktop/tablet/mobile layouts.
- M5 uses validated TMDB artwork paths directly from TMDB's image host, with
  no credentials; this discloses the viewer's IP to that host. Reassess
  licensing and privacy before release. If a proxy or local cache is later
  selected, never proxy arbitrary user URLs or leak keys; bound size, type and
  cache lifetime. The frontend does not call provider APIs.

## 9. Credentials and security

- Credentials belong in HA config-entry data, not the tracking Store,
  frontend build, WebSocket payloads, entity attributes, URLs, or logs.
  OptionsFlow must permit updates without disclosing existing secrets;
  reauth/reconfigure should update the existing entry rather than recreate it.
  HA configuration storage is sensitive and is not assumed to be encrypted.
  File system and backups require the user's normal HA access controls.
- Panel visibility is not authorization. Resolve the authenticated HA user at
  the command boundary, verify any asserted profile ID and check administrator
  status for request mutations. Reject user-less action contexts. Do not treat
  user-supplied profile IDs as proof of ownership.
- Do not return secrets, raw provider payloads, private URLs, or stack traces
  to the browser. Diagnostics use an allowlist of operational metadata and
  counts, excluding personal history, notes, names, credentials, hosts, and
  identifiers by default; apply HA redaction as defense in depth. Sanitize
  exceptions and logs, including HTTP URLs, headers and provider bodies.
- Bound input sizes, pages, upload sizes, concurrency and network timeouts;
  validate all references, dates and selections. Treat imported files and
  provider data as untrusted; render text safely and prevent injection.
  Configure TLS verification and protect credentials on redirects. HA's
  authentication, permissions, and deployment security remain the outer
  boundary; do not create an unauthenticated personal-data endpoint.
- If provider authentication fails after setup, show degraded state and use
  HA's reauth mechanism appropriately; optional-provider failure must not
  invalidate local records or prevent access to them.

## 10. Testing strategy

Tests cover local domain operations, validation, profile scoping,
concurrency, real Store persistence and unsupported-schema rejection, plus
WebSocket and action authorization, events, aggregate sensors, failures, and
lifecycle. Request tests cover server-instance isolation, mocked API
authentication/search/status/request behavior, duplicate prevention, timeout
reconciliation, and frontend configured/unconfigured and uncertain-request
flows. Diary tests cover parsing, matching, per-viewing ratings, duplicate
checks, the WebSocket contract, and frontend confirmation.
Future implementation should also provide:

1. **Domain/unit:** duplicate membership, rating bounds/clear, rewatch
   multiplicity, profile scoping, identity uniqueness, ambiguous matches,
   independent delete operations and provider changes preserving all
   personal records.
2. **Repository:** unsupported-version fixtures; integrity and forward-version
   failures; concurrent writes, stale revision, operation
   replay/payload mismatch, save failures, interrupted writes, restart,
   cache loss and HA backup/restore. Assert no success or invalidation before
   durable save. Test removal/reassociation once specified.
3. **Application/provider:** mocked async HTTP for timeout, invalid auth,
   429/backoff, malformed data, mapping, cancellation and offline fallback.
   Verify unknown remote request outcomes and crash reconciliation never
   trigger an automatic duplicate. Validate API compatibility against
   documented target versions without requiring real credentials in CI.
4. **HA integration:** config/options/reauth flows, setup/offline startup,
   reload/unload, single registration of static paths/panel/actions/commands,
   no-entry errors, translated validation, entity availability and
   diagnostics redaction. Test admin, non-admin, revoked, and user-less
   automation contexts.
5. **Contracts/frontend:** schema and envelope fixtures for each command;
   pagination, permissions, conflict/replay, subscribe/fetch race, disconnect
   and reconnect. Availability tests cover provider category mapping, region,
   subscription matching, cache refresh/expiry, no-result and error behavior,
   and required JustWatch attribution. Run TypeScript strict type-check, Vite build, Lit component
   tests, and browser tests with HA for panel plus independently loaded card.
   Test mobile, keyboard, light/dark/custom theme changes and no external API
   requests or secrets in artifacts.
6. **Compatibility/release:** run relevant HA integration tests, hassfest and
   marketplace validation for the selected minimum and a current HA release;
   verify actual resource packaging, cache invalidation and upgrade/downgrade.
   CI must use reproducible dependencies and must not require live providers.

## 11. Unresolved decisions and implementation gates

| Decision | Proposed direction / reason it remains open |
| --- | --- |
| Minimum HA version and supported matrix | Select and verify a release before coding; current documentation and APIs can be newer than the eventual minimum. Do not assume latest config-entry signatures or schema helpers exist in older versions. |
| Profiles, sharing, and automation authorization | Personal profiles bind to HA users; household records are shared. Review delegated automation principals and more granular permissions in future. |
| Removal, recovery and purge | Retain and reopen the installation-wide Store on reinstallation; specify any future user-confirmed purge, cache cleanup and backup implications. |
| Media granularity and rating policy | M1 records optional episode positions and explicit rewatches; decide future season/episode entities and completion semantics. |
| Identity reconciliation | Specify user-confirmed merge/split, provider ID changes, collision handling, orphan cleanup and how they preserve personal record IDs. |
| TMDB rights and availability | Watch-provider region, categories, 12-hour cache, TMDB watch link and JustWatch attribution are implemented from the official API contract. Continue reviewing data/image licensing and attribution presentation for release. |
| Jellyseerr/Seerr compatibility | API v1 routes and basic status mapping follow current Seerr documentation; test a specific Jellyseerr release matrix and reverse-proxy arrangements before release. |
| Letterboxd assistance | Manual links and diary import are implemented; validate against representative official exports, and revisit conservative same-day duplicate handling if users need multiple imported viewings on one day. |
| Data contract completeness | The local v1 commands are exposed; define pagination and future request selections/versioning. Request submission currently uses explicit reconciliation, not automatic retry or a remote idempotency key. |
| Storage scale and recovery | Establish data size and latency budgets, migration backup UX, portable export/restore and the threshold for moving beyond a single Store document. |
| Dashboard distribution | Resource registration is manual for UI/YAML dashboards; automatic resource management and a release asset/version strategy remain open. |
| Action/entity privacy | Decide which aggregate entities and actions are useful, whether their recorded states are acceptable, and how no-user automation contexts are authorized. |

## Official references

- HA: [integration overview](https://contributors.home-assistant.io/core/integrations/),
  [manifest](https://contributors.home-assistant.io/core/integrations/manifest/),
  [config entries and lifecycle](https://contributors.home-assistant.io/core/integrations/config-entries/),
  [reauthentication and reconfiguration](https://contributors.home-assistant.io/core/integrations/reauth-reconfigure/),
  [actions](https://contributors.home-assistant.io/core/integrations/actions/),
  [storage](https://contributors.home-assistant.io/architecture/core/registries/),
  [diagnostics](https://contributors.home-assistant.io/core/integrations/diagnostics/),
  [fetching data](https://contributors.home-assistant.io/core/integrations/fetching-data/).
- HA frontend: [WebSocket commands](https://contributors.home-assistant.io/frontend/extending/websocket-api/),
  [WebSocket envelopes](https://contributors.home-assistant.io/core/internals/websocket-api/),
  [custom panels](https://contributors.home-assistant.io/frontend/custom-ui/panel/),
  [custom cards](https://contributors.home-assistant.io/frontend/custom-ui/card/),
  [dashboard resources](https://contributors.home-assistant.io/frontend/custom-ui/resources/).
- Providers: [TMDB getting started](https://developer.themoviedb.org/docs/getting-started),
  [TMDB attribution and FAQ](https://developer.themoviedb.org/docs/faq),
  [movie watch providers](https://developer.themoviedb.org/reference/movie-watch-providers),
  [TV watch providers](https://developer.themoviedb.org/reference/tv-series-watch-providers),
  [movie provider catalog](https://developer.themoviedb.org/reference/watch-providers-movie-list),
  [TV provider catalog](https://developer.themoviedb.org/reference/watch-provider-tv-list),
  [Seerr API](https://docs.seerr.dev/api/seerr-api/),
  [Letterboxd API access](https://letterboxd.com/api-beta/access/),
  [Letterboxd importing data](https://letterboxd.com/about/importing-data/),
  [Letterboxd account export help](https://support.letterboxd.com/hc/en-us/articles/15178773269263-I-ve-been-marking-films-watched-instead-of-logging-them-to-my-Diary-How-can-I-fix-this).
