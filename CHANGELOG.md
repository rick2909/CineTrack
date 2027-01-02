# Changelog

## Unreleased

## 1.0.0-rc-2

This release was the focus on bug fixes and some of the UI and bit of UX that was missing or was not what I had in mind.
also in this realeas breaks old DB with no way of migratin current data. Now Watch history and ratings are user specific.
Also improved the way you can add translation to the app not only the HA strings bud the hole app can easly be done.

### UI

- Introduced a new method `isWatched` to determine if a media item has been watched based on history.
- Updated media filtering logic to utilize the new `isWatched` method for improved readability and maintainability.
- Enhanced the `statusFor` method to reflect the watched status more accurately.
- Added new properties `inLibrary` and `seen` to the `CineTrackMediaTile` component to manage library status and watched state.
- Implemented visual feedback for media items based on their status (watched, in library, in watchlist, request status) using CSS classes.
- Updated tests to cover new functionality, ensuring proper UI behavior and state management for media items.
- center main div on bigger screens
- auto set next eppsode based on last seen eppesode, should go automaticly to next season when current one is finnished
- use HA dat time configuration. No uses HA way to show the dates and time

#### Update Rating

Rate movies and TV shows with the film reel control, using half-pointincrements from 1 to 10. It shows a nice way to maybe set the correct rating.

| Score | Rating |
| --- | --- |
| 1.0–1.5 | Terrible |
| 2.0–2.5 | Very Poor |
| 3.0–3.5 | Poor |
| 4.0–4.5 | Below Average |
| 5.0–5.5 | Average |
| 6.0–6.5 | Good |
| 7.0–7.5 | Great |
| 8.0–8.5 | Excellent |
| 9.0–10.0 | Masterpiece |


### general changes

- Allow recording viewings from recommended titles without adding them to a library or watchlist.
- Highlight Discover posters with a subtle theme-aware glow: purple for watched
  titles, green for library, blue for confirmed requests, and amber for
  watchlist, in that priority order.
- Preload popular movie and TV recommendations when opening Discover.
- Keep sidebar navigation anchored on wide screens and prevent Discover's media
  type labels from wrapping.
- Add GitHub links and an AI assistance note to credits, and remove the
  unrelated refresh button from settings.
  - add version to bottum right of this card to

## 1.0.0-rc-1

### Initial release candidate

- Local movie and TV library, watchlist, viewings, ratings, TV progress and
  aggregate sensors.
- TMDB discovery, metadata and regional streaming availability.
- Optional Jellyseerr requests and reconciliation.
- Assisted Letterboxd links and reviewed diary CSV import.
- Home Assistant sidebar and optional dashboard cards.
