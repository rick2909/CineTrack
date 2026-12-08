# CineTrack technical architecture

Status: M0 and M1 local tracking are implemented. Research checked 2026-12-07.
Provider behavior, external API contracts, and additional models below remain
proposals, not existing capabilities. See the [README](../README.md).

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
tracking works with last-known metadata when providers are unavailable.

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

- Initially one config entry per HA instance (`single_config_entry`); one
  default local profile. ConfigFlow requires a user-supplied TMDB key; optional
  Jellyseerr settings are separate. OptionsFlow supports credential updates and
  behavior settings, with reauth/reconfigure flows where appropriate.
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
- Set up optional cards as a separate JavaScript module and dashboard
  resource; panel registration does not register a dashboard resource. Give
  users explicit UI/YAML resource setup instructions and cache-busting release
  URLs. Test panel/card loading together without duplicate custom-element
  definitions. HA safe mode does not load dashboard resources.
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
| `Profile` | ID, name | One default profile; every personal record references it. A profile is not an HA user or security boundary. |
| `Media` | ID, type (`movie` or `tv`), locally supplied title, optional `ExternalIdentifier` values | References are provider-neutral and unique per `(type, namespace, value)`; they are never primary IDs. No provider metadata cache is implemented. |
| `CollectionEntry` | ID, profile ID, media ID, kind (`library` or `watchlist`), added time | At most one entry per profile/media/kind; memberships are independent. |
| `Viewing` | ID, profile ID, media ID, watched/created/updated timestamps, optional notes and TV season/episode | Multiple distinct viewings and rewatches are valid, including on the same date. A TV episode requires both season and episode. |
| `Rating` | profile ID, media ID, value, updated time | At most one per profile/media; integer half-star units 1–10. Absence means unrated. Independent of viewings. |
| `TVProgress` | profile ID, media ID, season, episode, updated time | Latest user-selected position for a show; season is non-negative, episode is positive. It does not create a viewing. |
| Future `MetadataSnapshot` | media ID, metadata, provenance, fetched time | Replaceable provider-derived cache, separate from personal records. |
| Future `RequestObservation`, `ImportJob` / `ImportCandidate` | provider request observation or staged import evidence | Observations are not personal tracking records; import matching requires user confirmation. |

One media item can have multiple external references and personal records;
only the default profile is currently supported. Removing an entry does not
delete media, viewings, ratings, or progress. Explicit media deletion,
merge/split semantics, and retention need the decisions in section 11. No
provider refresh can alter personal fields.

## 3. Application services

Future exposed commands must accept an authenticated principal or explicitly trusted
automation context; authorization is enforced server-side, not in Lit.
Initially the personal API and mutation actions are administrator-only, and
there is exactly one default profile. The M1 service is internal and does not
implement authorization or expose an API; profile validation is not user
authorization.

| Service | Responsibilities |
| --- | --- |
| Catalog | Search and resolve metadata through provider ports; map explicit references to local IDs; return cached/stale snapshots with provenance. Search results are transient until selected. |
| Tracking (implemented internally) | Create/read media; manage library/watchlist membership, viewing sessions, ratings and TV progress; query memberships, history and watched/unwatched media. Validate invariants and commit without provider calls. |
| Profiles | Create initial default profile, resolve it explicitly, and reserve profile-scoped repository operations; later enforce a reviewed membership policy. |
| Requests | Check provider capability, require an explicit user action, send a request and reconcile remote status. Do not mutate personal tracking on provider success/failure. |
| Import/export | Stage a user-provided export, validate and preview matches; commit only confirmed records, with deduplication and per-item errors. Export local personal data in a versioned portable format. |
| Query/subscription | Read projections with bounded pagination; publish invalidations only after successful commits. |

Tracking mutations require the current revision and return a value, resulting
revision, and changed flag. Duplicate membership and identical values are
no-ops. Setting a different existing rating fails; explicit update is required.
Marking a movie watched is idempotent when any viewing exists; record a
viewing explicitly for a rewatch. Viewing updates preserve omitted optional
fields; explicit `None` clears them. Watched and unwatched queries cover all
registered local media and are determined only by viewing records.

The Letterboxd-assisted baseline is manual: display enough local information
for a user to open Letterboxd and log a film themselves; offer user-initiated
import/export only after the actual supported formats are validated. No
automated login, scraping, or assumed write access. Letterboxd API access is
by application and not guaranteed; a sanctioned API adapter requires approval
and a separate design. Do not claim a deep-link format or CSV mapping until
verified against official documentation and real fixtures.

## 4. Storage and migrations

- Use one installation-wide HA `Store` key, independent of config-entry IDs.
  M1 stores the default profile, revision, media identities, and personal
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
  2.1. Its required data fields are `revision`, `default_profile`, `media`,
  `collections`, `viewings`, `ratings`, and `tv_progress`. Records require
  their identity, relationship, and timestamp fields; `external_ids` on
  media and `notes`, `season`, and `episode` on viewings may be omitted and
  default to empty or null. Unknown fields, invalid records, and missing
  required fields fail closed rather than being discarded.
- The only supported migration is 1.1 → 2.1: validate the profile-only
  document, preserve its profile and revision, and add empty tracking
  collections. Registered version transitions run in order in memory; the
  complete validated result is saved once, atomically, and verified. Current
  documents are not migrated or rewritten on load. A migration failure before
  replacement leaves the original intact; a failed verification after a
  replacement may leave the complete new document in place. Reload and inspect
  or restore from backup when the outcome is uncertain. Back up HA before
  upgrading: older code cannot read schema 2.1, and no separate migration
  backup is created. Store does not provide cross-file transactions.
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

Python protocols in the application layer return typed normalized values and
typed failures, not raw HTTP responses. The adapter owns provider-specific
schemas, authentication, rate limiting, and error mapping.

| Port | Proposed operations | Semantics |
| --- | --- | --- |
| `MetadataProvider` | `search(query, kind, locale, page)`, `get(reference, locale)` | Results include provider reference, fetch time and provenance; no personal fields. |
| `AvailabilityProvider` | `get_availability(reference, region)` | Optional, advisory region-specific snapshot with source/time; not proof of playability or collection ownership. Verify coverage and licensing. |
| `RequestProvider` | `create_request(reference, selection)`, `get_request(reference)` | Explicitly distinguish accepted, rejected and unknown outcomes; normalize remote status without inventing a mapping. |
| `ImportSource` | `parse` and `match_candidates` for a verified format | Only stages candidates; no automatic commit or provider-controlled changes to records. |

TMDB provides metadata and potentially availability subject to its applicable
terms. Require the user's key on configuration, keep it server-side, enforce
attribution and approved branding in an About/Credits area, and confirm data,
image and availability licensing before distribution. Provider references are
typed by media kind because IDs alone are not globally unique.

Jellyseerr is optional; the adapter accepts a configured base URL and API key.
Current Seerr documentation describes `X-Api-Key`; compatibility with
specific Jellyseerr/Seerr versions, request payloads and status mappings must
be verified against the targeted official API before implementation. Failure,
disablement, or reconfiguration affects only provider state.

For remote request creation, a timeout after transmission is **unknown**, not
failed or successful. Persist local intent before sending; do not blindly
retry or automatically create a second request. Reconcile against the
provider where reliably supported; otherwise show the uncertainty and ask the
user to check before retrying. Local operation IDs do not make a remote API
idempotent. Validate remote URLs and redirects to avoid forwarding credentials
to another origin; never accept arbitrary provider URLs from ordinary API
calls.

Provider errors are categorized as authentication, unavailable/timeout,
rate-limited, unsupported, invalid response, and not found. Propagate
actionable, sanitized errors; retain stale metadata with an explicit stale
indicator. Never substitute empty personal records for an error.

## 6. WebSocket API contracts

These are proposed v1 contracts, not implemented HA commands. Register
`cinetrack/...` commands with HA schema validation. Every request is an HA
WebSocket command with HA-managed numeric `id` and `type`; every reply uses
HA's standard `result`/`success` or `error` envelope. Payload fields below
are inside `result`. Panel/cards use the existing HA connection, not tokens
they manage. The client must supply `config_entry_id` and `profile_id`;
servers never trust a profile ID as authorization.

Common types:

- `revision`: non-negative integer for the authoritative library. Each
  successfully committed local mutation increments it once.
- `operation_id`: client-generated UUID, required for local mutations;
  `expected_revision`: required non-negative integer. They are checked within
  the repository lock. An exact replay is checked before revision comparison.
- `media_id`, `profile_id`, `viewing_id`: local opaque UUID strings. An
  external reference is `{provider, kind, external_id}`; it is not a media ID.
- Lists return `{items: [...], next_cursor: string | null, revision}` with
  opaque bounded cursors. A cursor is tied to query parameters and revision;
  stale cursors fail with `conflict` and the client restarts pagination.
  Default page size 25, maximum 100.
- Times use UTC ISO 8601, and dates use `YYYY-MM-DD`. Unrecognized input
  fields, invalid IDs, and out-of-range values are rejected.

| Command type | Required fields beyond common envelope | Successful `result` |
| --- | --- | --- |
| `cinetrack/v1/bootstrap` | `config_entry_id` | `{profile: {id, display_name}, revision, capabilities: {metadata, requests, letterboxd_assist}}` |
| `cinetrack/v1/search` | `config_entry_id`, `query`, `kind`, optional provider `page` | `{items: [{reference, title, year}], next_page: integer \| null}`; no local ID until saved. |
| `cinetrack/v1/media/resolve` | `config_entry_id`, `profile_id`, `reference`, `operation_id`, `expected_revision` | `{media: {id, kind, title, year, references}, revision}`; creates/reuses local identity after explicit selection. |
| `cinetrack/v1/library/list` | `config_entry_id`, `profile_id`, `list` (`watchlist` or `collection`), optional `cursor`, `limit` | Paginated items containing `{entry_id, media: {id, kind, title, year}, added_at}`. |
| `cinetrack/v1/tracking/set_membership` | common mutation fields, `media_id`, `list`, `present` | `{entry_id: string \| null, revision}`; set-to-value semantics. |
| `cinetrack/v1/viewings/add` | common mutation fields, `media_id`, `watched_date`, optional `notes` | `{viewing_id, revision}`; a new operation ID creates a distinct viewing. |
| `cinetrack/v1/viewings/delete` | common mutation fields, `viewing_id` | `{revision}`; missing IDs return `not_found`. |
| `cinetrack/v1/rating/set` | common mutation fields, `media_id`, `value` (integer 1–10 or `null` to clear) | `{revision}`. |
| `cinetrack/v1/subscribe` | `config_entry_id`, `profile_id` | Initial HA subscription success, then events `{revision, scopes: [...]}`; scopes are invalidation hints, not full personal records. |
| `cinetrack/v1/requests/create` | common mutation fields, `media_id`, explicit provider-specific selection normalized by the adapter | `{request_id, status, revision}`; status may be `unknown`. A replay returns the persisted local outcome, not another remote call. |

Here “common mutation fields” means `config_entry_id`, `profile_id`,
`operation_id`, and `expected_revision`. Request creation first commits the
intent under the lock and then performs network I/O without holding the lock;
its completion is another serialized revision. A crash or failure before
recording a remote outcome leaves a recoverable `unknown` intent. If saving
the final observation fails, return an error and reconcile from that intent;
never resend automatically. The returned revision is the final durable
revision when final persistence succeeds.

Example request and response (IDs shortened for illustration; actual IDs are
UUIDs):

```json
{"id": 7, "type": "cinetrack/v1/rating/set", "config_entry_id": "entry-id", "profile_id": "profile-uuid", "media_id": "media-uuid", "value": 8, "operation_id": "operation-uuid", "expected_revision": 12}
```

```json
{"id": 7, "type": "result", "success": true, "result": {"revision": 13}}
```

Use HA validation/permission errors (`invalid_format`, `unauthorized`,
`not_allowed`, `not_found`) where applicable; define stable integration error
codes `conflict`, `provider_unavailable`, `provider_auth`, `rate_limited`,
`unsupported`, and `storage_error`. No secrets or provider response bodies in
messages. Localized UI messages must distinguish these outcomes. A provider
timeout on request submission produces the explicit `unknown` status above.

Subscriptions are authorized on creation and cleaned up on unsubscribe,
disconnect, or entry unload. Subscribe first, then fetch the current snapshot:
buffer invalidations arriving during fetch and refetch if its revision is
older. On reconnect, resubscribe and refetch; revisions are not a durable
event log. Subscription events must be delivered in commit order or treated
solely as hints; the client always refetches on gaps. No profile data is sent
to an unauthorized subscriber.

Before publishing v1, freeze exact DTO fields, request selection schema,
operation-ledger expiry, paging ordering and authorization rules; add contract
fixtures. Breaking changes require a new versioned command namespace, not
silent shape changes. Import/export, detail and viewing-list endpoints are
future contracts, not implied by this table.

## 7. HA actions and entities

HA documentation calls services “actions” in the UI. Candidate actions use
the same application services and semantics as WebSocket commands:

| Action | Required inputs | Effect |
| --- | --- | --- |
| `cinetrack.set_watchlist` | `config_entry_id`, `profile_id`, `media_id`, `present` | Set local membership. |
| `cinetrack.log_viewing` | `config_entry_id`, `profile_id`, `media_id`, `watched_date` | Add a local viewing; each invocation is a new viewing. |
| `cinetrack.set_rating` | `config_entry_id`, `profile_id`, `media_id`, `value` | Set or clear local rating. |
| `cinetrack.request_media` | `config_entry_id`, `profile_id`, `media_id`, selection | Explicit remote request, with unknown outcome handled as above. |

These are tentative names and schemas. Actions must enforce the same policy
as WebSocket calls; do not assume automation contexts have a user ID. For
user-less HA automations use a separately reviewed trusted-automation policy;
until then reject contexts that cannot be authorized rather than granting
access implicitly. Action invocations do not promise WebSocket operation-ID
replay semantics; remote requests still must not be blindly retried.
Use HA's admin-service registration where applicable, translated
`ServiceValidationError` for invalid input, and `HomeAssistantError` for
operational failure. No entry means a clear error, not a silent no-op.

Proposed optional diagnostic sensors: local watchlist count, viewing count,
and provider availability, with stable unique IDs scoped to the config entry
and profile where applicable. Entity properties read memory only, never do
I/O. Local sensors remain available when a provider is down; provider status
represents provider health separately. HA entity states may be visible,
recorded and retained beyond the panel, so only expose low-sensitivity
aggregates after a privacy decision; no film titles, notes, or ratings in
attributes by default. No per-film entity explosion. Entity updates follow
commits or a shared provider coordinator as applicable.

## 8. Frontend component architecture

- Strict TypeScript and Lit; Vite produces locally served ES modules. A panel
  entry registers a custom element; a separate optional card entry shares
  components and typed API code without relying on the panel being open.
  Bundle locally; no CDN scripts or embedded credentials.
- Panel shell receives HA `hass`, `narrow`, `route` and `panel`; owns a
  responsive header, narrow-screen sidebar control, routes and lifecycle.
  Views cover library, search/detail, history, requests, and assisted logging.
  Shared components include media tile, status indicator, filter, pagination,
  dialogs, loading/error/empty states, and accessible form controls.
- A typed transport module wraps `hass.callWS` and subscriptions; components
  never construct provider HTTP requests. A small reactive client store manages
  query state and revisions, unsubscribes on disconnect, and reconciles on
  reconnect. Handle HA's frequent `hass` updates without rerendering unrelated
  content. Do not treat optimistic UI as durable success.
- Dashboard cards validate `setConfig`, receive `hass`, expose appropriate
  sizing, and unsubscribe when removed. Optional card resource installation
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
- Artwork requires a separate privacy/licensing decision: the frontend must
  not call external provider APIs. Prefer an HA-hosted, validated image proxy
  or permitted local cache if supported by provider terms; otherwise show a
  placeholder. A direct third-party image URL is a browser network request
  with privacy implications, even if it is not an API call. Never proxy an
  arbitrary user URL or leak keys; bound size, type and cache lifetime.

## 9. Credentials and security

- Credentials belong in HA config-entry data, not the tracking Store,
  frontend build, WebSocket payloads, entity attributes, URLs, or logs.
  OptionsFlow must permit updates without disclosing existing secrets;
  reauth/reconfigure should update the existing entry rather than recreate it.
  HA configuration storage is sensitive and is not assumed to be encrypted.
  File system and backups require the user's normal HA access controls.
- Panel visibility is not authorization. Initially require HA administrator
  permission server-side for personal queries, subscriptions, and mutations;
  admin-only UI is defense in depth. Check action contexts separately.
  Future per-user profiles need an explicit membership and automation policy,
  including no-user contexts, delegation, access revocation, and subscriber
  invalidation. Do not treat user-supplied profile IDs as proof of ownership.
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

M1 tests cover local domain operations, validation, profile scoping,
concurrency, real Store persistence and migration, failures, and integration
lifecycle. Future implementation should also provide:

1. **Domain/unit:** duplicate membership, rating bounds/clear, rewatch
   multiplicity, profile scoping, identity uniqueness, ambiguous matches,
   independent delete operations and provider changes preserving all
   personal records.
2. **Repository/migrations:** realistic old-version fixtures; integrity and
   forward-version failures; concurrent writes, stale revision, operation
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
   and reconnect. Run TypeScript strict type-check, Vite build, Lit component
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
| Profiles, sharing, and automation authorization | One admin-only default profile initially; define HA user bindings, household sharing, explicit service principals and exposure of entities before multi-profile release. |
| Removal, recovery and purge | Retain and reopen the installation-wide Store on reinstallation; specify any future user-confirmed purge, cache cleanup and backup implications. |
| Media granularity and rating policy | M1 records optional episode positions, explicit rewatches and half-star ratings; decide future season/episode entities, completion semantics and rating extensions. |
| Identity reconciliation | Specify user-confirmed merge/split, provider ID changes, collision handling, orphan cleanup and how they preserve personal record IDs. |
| TMDB rights and availability | Confirm exact terms, attribution, eligible availability data, retention and artwork proxy/cache policy; establish region and freshness behavior. |
| Jellyseerr/Seerr compatibility | Choose supported server versions, capabilities, request options, status mapping and how uncertain requests are reconciled. |
| Letterboxd assistance | Choose a compliant manual handoff and supported import/export format; access to its API is not guaranteed. Define matching, consent and deduplication with real official fixtures. |
| Data contract completeness | Finalize DTOs, response errors, pagination ordering, operation ledger expiry, request selections and integration versioning before exposing v1. |
| Storage scale and recovery | Establish data size and latency budgets, migration backup UX, portable export/restore and the threshold for moving beyond a single Store document. |
| Dashboard distribution | Decide resource installation instructions versus supported automation, and release asset/version strategy for UI and YAML modes. |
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
  [Seerr API](https://docs.seerr.dev/api/seerr-api/),
  [Letterboxd API access](https://letterboxd.com/api-beta/access/).
