# CineTrack

![CineTrack icon](custom_components/cinetrack/brand/icon.png)

**Your movies and TV shows, organised in Home Assistant.**

CineTrack is a community-built Home Assistant integration for keeping track of what you watch, what you want to watch, and where your favourite titles are available.

Your household library and personal viewing history are stored locally in Home Assistant. TMDB provides movie and TV information, while Jellyseerr can optionally be used to request media from your server.

## Features

- **Household library** – Keep track of movies and TV shows in your shared collection.
- **Watchlist** – Save titles you want to watch later.
- **Viewing history** – Record multiple viewings and keep track of when you watched something.
- **Ratings** – Give titles your own personal ratings.
- **TV progress** – Keep track of your TV episode progress.
- **Discover** – Search for movies and TV shows and explore recommendations.
- **Where to Watch** – See which of your configured streaming subscriptions offer titles in your region.
- **Jellyseerr integration** – Search and submit movie or TV requests to your Jellyseerr server.
- **Letterboxd support** – Import your diary using a CSV export and quickly open Letterboxd to log viewings.
- **Dashboard cards** – Display your watchlist, recent viewings, streaming availability, random picks and requests on your Home Assistant dashboards.
- **Home Assistant themes** – The CineTrack interface automatically follows your active Home Assistant theme.

The CineTrack sidebar is the main interface. Dashboard cards are optional additions.

### Language

CineTrack follows the language selected in Home Assistant. The integration,
sidebar and dashboard cards support English and Dutch; unsupported languages
fall back to English. Home Assistant's custom-card picker uses static English
names and descriptions; card configuration errors may also be in English.
TMDB searches and details request the selected
language, but provider translations may not always be available. Existing
local titles and custom card titles are not changed.

## Screenshots

### CineTrack

![CineTrack overview](docs/Images/Overview-page.png)

![CineTrack Discover page](docs/Images/Discover-page.png)

### Home Assistant dashboard cards

| Recently watched | Subscriptions | Random recommendation |
| --- | --- | --- |
| ![Recently watched card](docs/Images/Recent-card.png) | ![Subscriptions card](docs/Images/Sub-card.png) | ![Random recommendation card](docs/Images/Recomendation-card.png) |

## Requirements

Before installing CineTrack, make sure you have:

- A supported Home Assistant installation.
- A **TMDB API v3 key**. This is required for discovery and media metadata.
- An optional Jellyseerr server and API key, if you want to submit media requests.

## Installation

> **Important:** Back up your Home Assistant installation before installing or updating CineTrack.

### Home Assistant Marketplace

In a Home Assistant installation that supports Marketplace custom repositories:

1. Open **Settings → Marketplace**.
2. Open the custom repositories option.
3. Add the repository:
   `https://github.com/rick2909/CineTrack`
4. Select **Integration** as the repository type.
5. Find CineTrack and install it.
6. Follow any restart instructions shown by Home Assistant.

CineTrack is not yet included in the default Marketplace catalogue. Until it is accepted, you need to add it as a custom repository.
The Marketplace's pre-install icon depends on Home Assistant's brands catalogue;
the bundled icon is available to Home Assistant once CineTrack is installed.

### HACS

On Home Assistant installations that still use the separate HACS integration:

1. Open HACS.
2. Select **Integrations**.
3. Open the custom repositories menu.
4. Add:
   `https://github.com/rick2909/CineTrack`
5. Select **Integration** as the category.
6. Download CineTrack and restart Home Assistant.

### Manual installation

1. Download the latest CineTrack release.
2. Copy the `custom_components/cinetrack` directory into your Home Assistant configuration's `custom_components` directory.
3. Make sure the `frontend` and `brand` subdirectories are included.
4. Restart Home Assistant.

The production frontend is included with CineTrack. You do not need Node.js or a separate frontend server to use it.

## First-time setup

### 1. Get a TMDB API key

CineTrack uses [The Movie Database (TMDB)](https://www.themoviedb.org/) for movie and TV show information.

1. Create a TMDB account.
2. Open the [TMDB API documentation](https://developer.themoviedb.org/docs/getting-started).
3. Request an API key.
4. Use the **API Key (v3 auth)** value. Do not use the API Read Access Token.

### 2. Add CineTrack to Home Assistant

1. Open **Settings → Devices & services**.
2. Select **Add integration**.
3. Search for **CineTrack**.
4. Enter your TMDB API v3 key.
5. Complete the setup.

### 3. Optionally connect Jellyseerr

If you use Jellyseerr, you can connect it during setup or later:

1. Open **Settings → Devices & services → CineTrack**.
2. Select **Configure**.
3. Enter your Jellyseerr server URL and API key.
4. Save your settings.

Both the URL and API key are required to enable the connection. HTTPS is recommended. Plain HTTP is supported for private local networks.

### 4. Configure your streaming services

In the CineTrack integration's **Configure** options, you can set:

- Your country or region (the default is the Netherlands, `NL`).
- The streaming services you subscribe to.
- Your TMDB API key.
- Your optional Jellyseerr connection.

CineTrack uses your region and selected subscriptions to filter streaming availability.

## Using CineTrack

### Your library and watchlist

Add movies and TV shows to your library or watchlist. These are separate lists, so you can keep track of titles you own or consider part of your collection independently from titles you plan to watch.

Removing a title from your library or watchlist does not delete its viewing history or personal rating.

### Viewing history and ratings

Record viewings whenever you watch a movie or TV show, including titles found through recommendations. You do not need to add a title to your library or watchlist first, and recording a viewing does not add it to either list. CineTrack supports multiple viewing sessions for the same title.

Displayed dates and times follow your Home Assistant language, date format, time format and time-zone preferences. Date and time entry controls use your browser's local settings and time zone.

Viewing history, watched indicators, episode logs, TV progress and ratings belong
to the signed-in Home Assistant account. The media catalog, library, watchlist
and Jellyseerr requests are shared with the household.

Your personal rating is stored separately from your viewing sessions. A viewing does not automatically create a separate rating for that particular session.

For TV shows, you can record episode progress. Recording an individual episode does not automatically mark the entire show as watched.

### Discover

Use Discover to browse preloaded popular movies and TV shows, search TMDB for specific titles, explore recommendations and quickly add titles to your library or watchlist.

Depending on the title and your configuration, you can also record a viewing or submit a Jellyseerr request directly from the discovery interface.

### Where to Watch

Where to Watch checks titles in your library, watchlist and active requests against TMDB's regional streaming-provider information.

It only counts offers from the subscriptions you have selected. Rent and buy offers are not treated as included subscriptions.

Streaming availability is provided for guidance and may be incomplete or change over time. CineTrack links to the watch URL supplied by TMDB; it does not provide direct playback or invent streaming links.

**Streaming availability data is powered by JustWatch.**

### Jellyseerr requests

When Jellyseerr is configured, you can search for and request movies and TV shows from CineTrack.

CineTrack checks whether a title is already available or requested before submitting a request. If a submission times out and its outcome cannot be confirmed, CineTrack marks it as **Outcome not confirmed** rather than automatically submitting it again.

If you see this status, use the reconciliation action in the Requests view before trying again. An approved request does not necessarily mean that the media is already available.

Deleting a request in CineTrack also cancels the identified request in Jellyseerr. This may affect other users of that Jellyseerr server.

TV requests currently request all seasons. CineTrack does not configure Radarr or Sonarr profiles, request 4K versions, or select individual TV seasons.

### Letterboxd diary import

CineTrack supports an assisted Letterboxd workflow. It does not sign in to Letterboxd or automatically write diary entries.

To import your diary:

1. Export your account data from Letterboxd.
2. Extract the downloaded archive.
3. Find the `diary.csv` file.
4. In CineTrack, open **History → Import Letterboxd diary**.
5. Select the CSV file.
6. Review the suggested matches.
7. Choose an existing movie, create a movie, or skip each entry.
8. Confirm the import when you are happy with the selection.

No entries are imported until you confirm.

The import supports UTF-8 CSV files containing `Name`, `Year` and `Watched Date` columns. `Rating` and `Letterboxd URI` are optional. Files are limited to 1 MB and 500 rows.

Diary dates and half-star ratings are retained on the imported viewing sessions. The import does not apply those ratings to your separate current personal rating. Letterboxd reviews, tags, logged dates and rewatch flags are not imported.

Personal CineScore ratings use 1.0–10.0 in half-point increments. Existing
personal rating numbers are retained unchanged when upgrading (for example, 8
becomes 8.0 / 10); imported diary ratings remain on their separate five-star
scale. CineTrack upgrades its storage on first load. Back up Home Assistant
before upgrading: older CineTrack releases cannot read the upgraded storage,
and returning to them requires restoring a pre-upgrade backup.

CineTrack checks for possible duplicate viewings. If the same movie already has a viewing on the selected date, the import will reject that selection. This is intentionally conservative to help prevent accidental duplicates.

After recording a viewing in CineTrack, you can use the Letterboxd link to open the corresponding film or a public title search and complete the diary entry yourself.

## Dashboard cards

The CineTrack sidebar is the primary interface, but you can also add CineTrack cards to your Home Assistant dashboards.

Available cards:

| Card | Description |
| --- | --- |
| `custom:cinetrack-watchlist-card` | Recently added watchlist titles |
| `custom:cinetrack-recently-watched-card` | Recent viewing sessions, including rewatches |
| `custom:cinetrack-subscriptions-card` | Library and watchlist titles with matching subscription offers |
| `custom:cinetrack-random-card` | A randomly selected title from your library or watchlist |
| `custom:cinetrack-requests-card` | Pending, approved and uncertain Jellyseerr request observations |

### Adding the cards

After installing and setting up CineTrack:

1. Open **Settings → Dashboards → Resources**.
2. Add the following URL as a **JavaScript module**:

   `/cinetrack_static/cinetrack-cards.js`

3. Save the resource and refresh your browser.
4. Open a dashboard, select **Edit dashboard → Add card**, and choose a CineTrack card.

If you use YAML-managed dashboards, add the resource URL to your dashboard's `resources` configuration instead.

The cards include a visual editor for their available settings. You can configure a title, media-type filter and item limit. The random card lets you choose between your library, watchlist or both.

Example:

```yaml
type: custom:cinetrack-watchlist-card
title: My watchlist
limit: 5
media_type: movie
```

The `limit` setting accepts values from 1 to 20. The `media_type` setting can be `all`, `movie` or `tv`.

The recently watched card uses the signed-in user's history. Jellyseerr request
creation, refresh and removal require an administrator. Home Assistant actions
require an authenticated user context; user-less automation calls are rejected.

Cards refresh when Home Assistant reconnects or when you use their Refresh button. They do not continuously refresh in the background.

A continue-watching card is not currently available.

## Your data and privacy

CineTrack's existing aggregate sensors report household statistics. Optional
per-user sensors for non-system HA users are disabled by default: if enabled, their names and values
may be visible to other users who can read Home Assistant entities. HA
administrators can also access stored data and backups.

Household watched-title sensors count unique media titles. Household viewing
sensors count actual viewing records, so if two household members watch the
same film, the title is counted once while both viewing sessions are counted.

The multi-user Store schema does not migrate earlier development data. Back up
Home Assistant before upgrading; an older CineTrack Store must be reset before
this version can start.

CineTrack keeps your personal tracking data in Home Assistant. Your library, watchlist, viewing sessions, ratings and TV progress do not require TMDB or Jellyseerr to be online.

- Your local library is stored in Home Assistant's `.storage/cinetrack.library`.
- Reloading, removing or reinstalling the integration does not normally delete this library.
- Keep your Home Assistant configuration directory, including `.storage`, in your backups.
- CineTrack does not encrypt its local Store or provider credentials itself. Protect your Home Assistant configuration and backups accordingly.
- TMDB and Jellyseerr credentials are stored in the Home Assistant integration configuration. They are not sent to the CineTrack frontend or included in diagnostics.
- TMDB artwork is loaded directly from TMDB's image host. This means your IP address is sent to that host when images are requested.
- The Letterboxd CSV is sent only to your authenticated Home Assistant instance for preview and import. CineTrack does not send it to a public activity feed or Letterboxd.

CineTrack does not automatically reset your library if it encounters corrupted or unsupported data. If you encounter a storage error, do not delete the Store to try to fix it. Restore a suitable Home Assistant backup or use a compatible CineTrack version.

**Always make a Home Assistant backup before upgrading CineTrack.** Newer versions may update the local data format, and older versions may not be able to read data after an upgrade.

## Troubleshooting

### CineTrack does not appear

- Check that the integration files are in `custom_components/cinetrack`.
- Restart Home Assistant after installation.
- Check the Home Assistant logs for CineTrack setup errors.

### The sidebar or dashboard cards do not load

- Make sure you are signed in to Home Assistant.
- Check that the dashboard resource `/cinetrack_static/cinetrack-cards.js` has been added as a JavaScript module.
- Refresh your browser after installing or updating CineTrack.
- Custom dashboard resources are not loaded in Home Assistant safe mode.

### TMDB or Jellyseerr errors

- Check that your API key is correct.
- Verify that your Jellyseerr URL is reachable from Home Assistant.
- Check your network connection and provider availability.
- Verify your configured region and subscriptions.

Your local library and viewing history remain available when external providers are offline.

### A Jellyseerr request has an uncertain outcome

Open the Requests view and reconcile the request before trying again. CineTrack deliberately avoids automatically retrying a request whose outcome is unknown.

### A storage error appears

Do not delete `.storage/cinetrack.library` to try to resolve the problem. Restore a suitable Home Assistant backup or use a CineTrack version that supports your existing data format.

## Support and contributions

Found a bug, have an idea or want to help translate CineTrack?

- **Bug reports:** [Open a bug report](https://github.com/rick2909/CineTrack/issues/new?template=bug_report.yml)
- **Feature requests:** [Suggest a feature](https://github.com/rick2909/CineTrack/issues/new?template=feature_request.yml)
- **Translations:** [Suggest a translation or correction](https://github.com/rick2909/CineTrack/issues/new?template=translation.yml)
- **Source code and contributions:** [GitHub repository](https://github.com/rick2909/CineTrack)

Please check existing issues before opening a new one. When reporting a problem, include your Home Assistant version, CineTrack version and steps to reproduce it.

**Before sharing logs or screenshots, remove API keys, tokens and personal information.**

## Credits

I'm primarily a C# developer, not a Python or TypeScript developer. I use AI
to help set up and maintain CineTrack.

CineTrack uses the following independent services:

- [The Movie Database (TMDB)](https://www.themoviedb.org/) – Movie and TV metadata, discovery and artwork.

  <a href="https://www.themoviedb.org/about/logos-attribution"><img src="frontend/src/tmdb-logo.svg" alt="The Movie Database" width="250"></a>

  This product uses the TMDB API but is not endorsed or certified by TMDB.
  Each CineTrack installation must be configured with its own TMDB API key; CineTrack does not provide a shared key.

- [JustWatch](https://www.justwatch.com/) – Streaming availability information.
- [Jellyseerr](https://github.com/seerr-team/seerr) – Optional media requests.
- [Letterboxd](https://letterboxd.com/) – Assisted diary import and logging links.

CineTrack is a community project and is not affiliated with or endorsed by these services.

## License

CineTrack is licensed under the [MIT License](LICENSE).

Provider trademarks, data and third-party artwork may be subject to separate terms. The MIT license does not grant rights to those materials.

---

## Developers

Want to contribute to CineTrack? See the [development documentation](docs/development.md) for the development environment, project architecture, testing, frontend build process, API contracts and contribution guidelines.

Bug reports, feature proposals and translation contributions are welcome. Please use the appropriate GitHub issue and pull request templates when contributing.
