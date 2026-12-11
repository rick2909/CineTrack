# CineTrack

![CineTrack icon](custom_components/cinetrack/brand/icon.png)

CineTrack is a community-built Home Assistant integration for keeping track of
movies and TV shows. Your library and viewing history stay in Home Assistant;
TMDB supplies discovery and metadata, and Jellyseerr is optional.

The admin-only sidebar includes a library, watchlist, ratings, viewing history,
TV progress, discovery, streaming availability and requests. Optional dashboard
cards and aggregate sensors bring selected information to your dashboards and
automations. See [the architecture](docs/architecture.md) for technical details.

## Screenshots

Screenshots are not yet available. The repository owner needs to capture:

1. The overview in a desktop Home Assistant layout.
2. Movie or TV details showing library and watchlist actions.
3. Where to Watch showing subscription availability and attribution.
4. The Letterboxd diary import review screen with non-personal sample data.
5. A mobile-width view and a dashboard with CineTrack cards.

## Compatibility and release status

The Marketplace metadata declares Home Assistant **2026.11.4** as the minimum.
This minimum has **not yet been verified**: the existing automated test
dependencies use Home Assistant 2026.11.0, and a limited live smoke test used
Home Assistant 2026.12.2.
See the [release-readiness checklist](docs/release-readiness.md) before
publishing or relying on this version requirement.

## Installation

Back up Home Assistant before installing or upgrading. CineTrack is not yet
listed in the default Marketplace catalog and no GitHub release has been
published.

### Marketplace or HACS custom repository

On Home Assistant 2026.11 and later, open **Settings > Marketplace**. Add
`https://github.com/rick2909/CineTrack` as a custom repository of type
**Integration**, then download CineTrack. The Marketplace can start the config
flow immediately on a first install; follow any restart prompt, particularly
after updates.

On older Home Assistant versions with HACS, add the same URL as a custom
**Integration** repository, download it, and restart Home Assistant. This does
not imply support for versions below the declared minimum. Once CineTrack is
accepted into the default catalog, it can also be found by searching for it.

### Manual installation

Copy `custom_components/cinetrack` from a release or checkout into your Home
Assistant configuration's `custom_components` directory, retaining its
`frontend` and `brand` subdirectories. Restart Home Assistant. The production
frontend is included; users do not need Node.js or a separate frontend server.

### Initial configuration and TMDB key

Create a TMDB account and request an API key from its account settings; see
the [TMDB API documentation](https://developer.themoviedb.org/docs/getting-started).
Use the **v3 API key** (not an API read access token). Under **Settings >
Devices & services**, add **CineTrack** and enter the key. Optionally enter
both a Jellyseerr URL and API key. After setup, use **Configure** to change
credentials, the watch region and streaming subscriptions.

### Available functionality and limitations

Available: local collections, watchlists, viewing sessions, ratings and TV
progress; TMDB discovery; advisory streaming availability; optional Jellyseerr
requests; assisted Letterboxd links and reviewed CSV diary import; dashboard
cards and sensors. CineTrack does not provide direct streaming playback or
automatic Letterboxd synchronization. A continue-watching card and automatic
Letterboxd diary writing are not available.

## Local data

CineTrack stores its local library separately from config-entry credentials in
Home Assistant's `.storage/cinetrack.library`. Reloading, removing, and
reinstalling the integration retain the data, and a new entry opens the same
library. Keep the HA configuration directory, including `.storage`, in your
HA backups; removing or replacing that directory can remove the library.
Storage is not encrypted by CineTrack. If data is corrupt or from an
unsupported version, setup fails rather than overwriting it. For corruption,
restore a backup; for a newer version, use a compatible CineTrack version or
restore an appropriate backup.
The current Store schema is 2.4. Supported upgrades run sequentially from
version 1.1 to 2.1 to 2.2 to 2.3 to 2.4. They preserve existing records, add only
the structures required by each schema, and write the complete migrated
document atomically. Make an HA backup before upgrading: older CineTrack
versions cannot read the new schema, and CineTrack does not create a separate
migration backup. Missing optional viewing and external-ID fields are
accepted; missing required fields, unknown fields, invalid records, and
unsupported versions fail without resetting the library. If a write cannot
be verified, reload the integration and inspect or restore the Store from an
HA backup before retrying.

The tracking service registers movies and TV shows using local UUIDs;
manages independent library and watchlist membership, viewings, ratings, and
TV progress; and retrieves history and watched/unwatched titles. Ratings use
half-star units from 1 to 10. Title-wide viewing sessions mark titles watched;
TV episode-position sessions and progress alone do not mark the entire show.
Removing membership leaves viewings and ratings intact. None of these
operations require a provider or network access.

## TMDB metadata

Supply a TMDB v3 API key in the configuration flow. CineTrack validates it
against TMDB and stores it in the HA config entry; this is not encrypted by
CineTrack. The options flow validates a replacement before updating it. Startup
and local tracking remain available when TMDB is offline. Credentials are not
included in metadata responses or diagnostics.

The backend supports movie and TV search, details, genres, cast, crew, artwork
paths and recommendations. TV credits reflect TMDB's latest-season credits.
Provider IDs are external references, not local UUIDs; personal ratings,
history and collection membership are never overwritten by metadata. The
Options lets users set a two-letter ISO country region (initially `NL`) and
select streaming services from TMDB's regional provider catalog. Subscription
IDs and region are config-entry options, not tracking data. The metadata cache
holds up to 256 entries: searches expire after 15 minutes, details after six
hours, genres after 24 hours and availability after 12 hours. Availability
cache keys include media type, TMDB ID and region; manual refresh bypasses it.
Restart, unload or credential replacement clears the cache. Expired data is
not shown as current when TMDB is unavailable.

The Where to Watch view lists titles in the library, watchlist, or an active
request, and checks their availability automatically. It displays only
configured subscription matches; rent/buy never count as included. Requests
and media-server availability reported by Jellyseerr have separate indicators.
Removing a request does not delete personal tracking data; a title disappears
from this view when it is no longer in any of those lists. Provider errors
remain visible, and stale results are labelled until refreshed. The view
links to the TMDB watch URL supplied by the API; CineTrack does not invent playback links or
scrape streaming services. TMDB watch-provider data is powered by JustWatch,
and the UI attributes and links to JustWatch. Availability remains advisory
and may be incomplete.

The **About & credits** page displays the TMDB logo and required notice,
“This product uses the TMDB API but is not endorsed or certified by TMDB.”
Availability views identify JustWatch as the source of streaming data.

## Jellyseerr requests

Jellyseerr is optional; CineTrack's local library, tracking, and TMDB features
continue to work without it. Configure a Jellyseerr server URL and API key
during setup, or enable/update them under **Settings > Devices & services >
CineTrack > Configure**. CineTrack validates the URL and key before saving.
The key is stored in the Home Assistant config entry (not encrypted by
CineTrack), is never sent to the frontend, and is omitted from diagnostics.
HTTPS is recommended; plain HTTP is allowed for private local networks.

The Requests view searches Jellyseerr, shows existing library/request state,
and lists local request history. Movie and TV detail pages can submit a
request; TV requests currently request all seasons. Approved means Jellyseerr
approved the request, not that the title is already available. Availability is
reported separately using Jellyseerr's media status.

Before submitting, CineTrack checks Jellyseerr for an existing request or
library copy and stores a local request intent. If submission times out or its
response cannot be confirmed, the request remains **Outcome not confirmed**.
CineTrack does not automatically retry. A later explicit action first
reconciles that intent against Jellyseerr; if no matching request is found,
the user may submit again only when absence is confirmed. Refreshing a request
removes its local observation when Jellyseerr confirms it no longer exists.
The Requests view also offers a delete action that cancels the identified
request in Jellyseerr and removes its CineTrack record after confirmation;
this may affect other Jellyseerr users. If the outcome is uncertain, the local
record remains so that it can be reconciled. Local request observations remain in CineTrack's
Store if Jellyseerr is disabled or its server settings change. Requests are
associated with a fingerprint of their configured server; after changing
servers, old observations remain visible but are not used to block or reconcile
requests against the new server.

The adapter follows the Jellyseerr/Seerr API v1 contract documented by the
Seerr project. Individual Jellyseerr releases and custom reverse-proxy
setups should be tested before deployment. CineTrack does not configure
Radarr/Sonarr profiles, request 4K versions, or select individual TV seasons.

## Letterboxd assisted logging and diary import

CineTrack does not log in to Letterboxd or write diary entries there. Movie
details and history include a link to the original film when an imported
Letterboxd URI is available, otherwise a public title search. After recording a
viewing in CineTrack, open that link and complete the diary entry on Letterboxd.

Export your Letterboxd account data in Letterboxd settings, extract
`diary.csv`, and choose it under **History > Import Letterboxd diary**. Review
each entry and select an existing movie, create a movie, or skip it; no rows
are imported until confirmation. Suggestions use an exact imported URI or
title, with release year narrowing matches when an earlier imported year is
known. Local movie records do not otherwise contain a release year; title and
year are hints, not proof of identity.

The UTF-8 CSV must contain `Name`, `Year`, and `Watched Date` columns;
`Rating` and `Letterboxd URI` are optional. Limits are 1 MB and 500 rows per
file. Diary calendar dates and half-star ratings are retained on the viewing,
not applied to the separate current personal rating. Letterboxd's logged
`Date`, review, tags, and rewatch flag are not imported. CineTrack represents
a date-only viewing internally at noon in HA's configured timezone; the
original diary date is retained separately.

To prevent accidental duplicates, the import rejects any selected movie/date
that already has a viewing, including another selected row. This is
conservative: legitimately separate viewings of the same movie on the same
day must be recorded manually. Creating a movie is also blocked while a
possible existing match needs review. The entire selection is committed atomically;
if the library changes after preview, select the file again to recheck it.
The CSV is sent only to your authenticated HA instance for preview and import.
No public activity feed, private API, scraping, or automatic diary writing is
implemented.

The [HA API and action contract](docs/architecture.md#6-websocket-api-contracts)
lists the commands, fields, events, and sensors. Actions require an admin user
context; user-less automations are not authorized. Sensor states are ordinary
HA entities and may be visible to other users or recorded by HA. Configure
entity permissions and recorder exclusions if these aggregates are sensitive.

The admin-only sidebar uses HA's authenticated WebSocket connection. Overview
shows recent viewings, watchlist and library additions, statistics, and
recommendations when cached provider data supports them. Its recent-title cards
show the viewing or addition date and TMDB posters when available; titles remain
visible when artwork or metadata is unavailable. Discover searches
TMDB through the backend. The library and watchlist can be filtered, searched,
and sorted; details separate provider metadata from personal records. Users
can manage memberships and ratings, record multiple viewings, update TV
progress, and edit or remove viewing sessions. TV episode viewings do not
count the show as watched; completed and paused statuses are not represented
by the current domain. History, Where to Watch, and request rows show posters
when available and retain title information when artwork cannot be loaded.
History identifies the latest session for each title and keeps older sessions
separate; date and time displays follow Home Assistant's user preferences.
Refresh fetches updates from other clients, and the
panel reloads after HA reconnects.
Discover cards reveal quick actions on hover or keyboard focus; on touch,
tap once to preview and again to open details. The cards can add a title to
or remove it from the watchlist, request it through configured Jellyseerr, or log a viewing.
Search runs after a short typing delay and when switching between movies and
TV shows. Clearing the field clears results; the adjacent refresh reloads
tracking state and repeats the search. Watchlist and last-known request
indicators appear with the card preview. Jellyseerr status is checked when a card
is inspected, rather than for every search result. When a known release or
first-air date is in the future, Discover hides request and log actions;
missing dates are not treated as future releases.
Quick logging can optionally replace the title's personal rating; it does not
store a separate viewing rating. After saving a movie viewing, the Letterboxd
link opens a search for a manual diary entry. If a save outcome is uncertain,
check History before retrying.
The detail view uses available artwork for a theme-aware backdrop and keeps
library and watchlist actions near the title; missing artwork or provider
metadata does not prevent local tracking.

Where to Watch filters selected titles by configured-subscription matches,
no matching subscriptions, or failed availability checks. Provider data is
separate from the personal tracking Store. Change the region and subscriptions through
**Settings > Devices & services > CineTrack > Configure**.

TMDB poster, backdrop, and provider-logo images are requested directly from
TMDB's image host, without credentials or a CineTrack proxy. This sends the
user's IP address to that host. The TMDB logo and required attribution notice
appear where provider metadata is displayed. The panel inherits HA theme
variables, including card borders, corner radii and shadows, and adapts to its
available width.

## Optional dashboard cards

The sidebar remains the primary interface. After installing CineTrack and
setting it up, add `/cinetrack_static/cinetrack-cards.js` as a **JavaScript
module** under **Settings > Dashboards > Resources** (enable advanced mode if
Resources is hidden), then refresh the browser. In YAML-managed dashboards,
add this module URL under your Lovelace `resources`. HA safe mode does not load
custom resources. After an update, hard-refresh or change the resource URL's
query string (for example `?v=2`) to bypass browser caches.

In the dashboard editor, choose **Add card** and select a CineTrack card. Its
visual editor offers a title, media-type filter, and item limit; the random
card offers a library/watchlist source instead of a limit. No media or config
entry IDs need to be entered. YAML types are:

| Type | Shows |
| --- | --- |
| `custom:cinetrack-watchlist-card` | Recently added watchlist titles |
| `custom:cinetrack-recently-watched-card` | Recent viewing sessions, including rewatches |
| `custom:cinetrack-subscriptions-card` | Library and watchlist titles with matching subscription offers |
| `custom:cinetrack-random-card` | A randomly selected library or watchlist title |
| `custom:cinetrack-requests-card` | Pending, approved, and uncertain local Jellyseerr observations |

For example:

```yaml
type: custom:cinetrack-watchlist-card
title: My watchlist
limit: 5
media_type: movie
```

`limit` is 1–20 (default 5), `media_type` is `all`, `movie`, or `tv`
(default `all`), and the random card's `source` is `both`, `library`, or
`watchlist` (default `both`). Cards discover the single loaded CineTrack
integration and use its authenticated, administrator-only WebSocket API.
Non-admin dashboard users will see an error rather than personal data; do not
rely on hiding a dashboard for access control. Cards refresh on reconnect or
on their Refresh button, not continuously.

The subscription card checks up to 40 distinct library/watchlist titles with
TMDB IDs in batches of four. It reports failed, stale, and unchecked results;
an empty card does not prove a title is unavailable. Requests show last-known
local status; reconcile them in the sidebar. A continue-watching card is not
available: TV progress records a position but cannot establish whether a show
is incomplete or finished.

## Local development

Use Node.js 26.x with npm 12.2.3 or later and Python 3.14.2 or later
(CI uses 3.14.11). The test harness uses Home Assistant 2026.11.0. Run the
Python tests on Linux or WSL because the official HA test plugin is
platform-specific.

```shell
python -m venv .venv
```

Activate the virtual environment (`source .venv/bin/activate` on Linux or
WSL), then:

```shell
python -m pip install -r requirements-dev.txt
ruff check .
ruff format --check .
pytest
cd frontend
npm ci
npm test
npm run build
```

The Vite build writes the panel and cards production modules to
`custom_components/cinetrack/frontend/`. Commit the generated modules together
with frontend changes: HACS installs the integration directory, not the
frontend source. CI rebuilds and checks that the committed module is current.
Do not put credentials or other private files in that public asset directory.

### Home Assistant test container with Podman on Windows

This runs a separate Home Assistant Container, not Home Assistant OS. It does
not include HA apps or Supervisor, and device discovery may be limited. Start
your Podman machine first. From the repository root in PowerShell, create the
test container once:

```powershell
$podman = Join-Path $env:LOCALAPPDATA 'Programs\Podman\podman.exe'
$source = Join-Path (Get-Location) 'custom_components\cinetrack'
& $podman run -d --name cinetrack-homeassistant --stop-timeout 60 `
  -p 127.0.0.1:8123:8123 `
  --mount 'type=volume,source=cinetrack-ha-config,destination=/config' `
  --mount "type=bind,source=$source,destination=/config/custom_components/cinetrack,readonly" `
  ghcr.io/home-assistant/home-assistant:2026.12.2
```

Adjust `$podman` if it is installed elsewhere. The image is pinned to a
version used for live smoke testing; the declared minimum still needs testing.
Back up existing Home Assistant data before upgrading an existing container:
Home Assistant can migrate its configuration and database, making a downgrade
without restoring a backup unsafe.
Open [Home Assistant](http://127.0.0.1:8123), complete onboarding, and add
CineTrack under **Settings > Devices & services** using a TMDB v3 API key.
The web interface is bound to this computer's loopback address.

The named `cinetrack-ha-config` volume persists the test configuration,
credentials, and library across container restarts; treat it as private.
The integration is mounted directly from the workspace read-only. After Python
changes, restart the container; after frontend changes, run `npm run build` in
`frontend`, restart the container, and hard-refresh the browser.

```powershell
& $podman restart cinetrack-homeassistant
& $podman logs --tail 100 cinetrack-homeassistant
& $podman stop cinetrack-homeassistant
& $podman start cinetrack-homeassistant
```

Use `start` rather than running the creation command again. If the Podman
machine has been stopped, start it first. Deleting the container does not delete
the named volume; deleting the volume removes the test HA data.

For a manual smoke test, copy `custom_components/cinetrack` into a test Home
Assistant configuration's `custom_components/` directory, restart HA, then add
CineTrack under **Settings > Devices & services**. Enter a valid TMDB v3 API key.
Open the CineTrack sidebar as an administrator,
switch light/dark/custom themes, and check a narrow viewport and the sidebar
menu button. While the panel remains open, change themes and disconnect and
reconnect HA to verify the theme and connection states. Test a narrow panel
even on a wide viewport. Reload or disable the config entry to check lifecycle.
In Configure, change the watch region and subscription selections, then verify
availability results use the selected region and only subscription offers
match configured services.
Rebuild and recopy the integration after changing frontend code, then hard
refresh the browser. The Configure button can replace the key; leave it blank
to retain the current key. Keys stay in HA configuration, not the bundle.
When enabling Jellyseerr, enter both its base URL and API key; its API key can
be left blank when retaining an existing credential. Disable it in Configure
to remove the provider connection without deleting request history.

## Troubleshooting

- **CineTrack is missing:** restart HA after installation, verify the files
  under `custom_components/cinetrack`, and inspect HA logs for setup errors.
- **Panel or cards fail to load:** sign in as an administrator, verify the
  dashboard resource URL above, and hard-refresh after rebuilding/updating.
  Custom resources do not load in HA safe mode.
- **Provider errors:** check the key, server URL, region, network access and
  provider status. Local tracking remains usable during provider outages.
  Changing options currently requires TMDB's regional provider catalog to be
  reachable, even when only changing Jellyseerr settings.
- **Storage error:** do not delete the Store to make setup succeed. Restore a
  backup or use a compatible version as described under Local data.
- **Unknown request outcome:** reconcile it in the Requests view before
  retrying; an approved request does not guarantee media availability.

## Support, credits and license

Report reproducible problems at
[GitHub Issues](https://github.com/rick2909/CineTrack/issues). Include your
Home Assistant and CineTrack versions and steps to reproduce; remove keys,
tokens and personal information from logs and screenshots before sharing them.

This product uses the TMDB API but is not endorsed or certified by TMDB.
Streaming availability data is powered by [JustWatch](https://www.justwatch.com/).
Jellyseerr and Letterboxd are independent services.

CineTrack's source code is licensed under the [MIT License](LICENSE). Provider
trademarks, data and third-party artwork may be subject to separate terms; the
MIT license does not grant rights to those materials.
The [changelog](CHANGELOG.md) and [release checklist](docs/release-readiness.md)
track the outstanding work.
