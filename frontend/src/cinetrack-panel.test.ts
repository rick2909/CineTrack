// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import manifest from "../../custom_components/cinetrack/manifest.json";
import { CineTrackPanel } from "./cinetrack-panel";
import { availabilityIsStale, dateTimeLocal, formatHassDate, formatHassDateTime, getMetadata, searchMetadata } from "./client";
import type { AvailabilityDetails, Hass, Media, MetadataDetails, ViewingHistoryItem } from "./client";
import { CineTrackLetterboxdImport } from "./letterboxd-import";
import { CineTrackMediaDetail } from "./media-detail";
import { CineTrackMediaTile } from "./media-tile";
import { CineTrackQuickLog } from "./quick-log";
import { CineTrackCineScore } from "./cine-score";
import { CineTrackRowPoster } from "./row-poster";
import { CineTrackViewingRow } from "./viewing-row";
import { themeStyles } from "./theme";

if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute("open", ""); };
}

const overview = {
  revision: 1,
  profile: { id: "profile", name: "Default" },
  counts: { library: 1, watchlist: 0, watched: 2, viewings: 3 },
};

function responseFor(message: Record<string, unknown>) {
  if (message.type === "cinetrack/v1/overview") return overview;
  if (message.type === "cinetrack/v1/library") {
    return { items: [{ id: "local-id", media_type: "movie", title: "A film", external_ids: [] }] };
  }
  if (message.type === "cinetrack/v1/metadata/search") {
    return { metadata: { items: [], page: 1, total_pages: 0 } };
  }
  if (message.type === "cinetrack/v1/metadata/details") {
    return { metadata: metadataDetails };
  }
  if (message.type === "cinetrack/v1/metadata/availability") {
    return {
      availability: {
        region: "NL",
        fetched_at: new Date().toISOString(),
        link: "https://www.themoviedb.org/movie/42/watch?locale=NL",
        providers: [
          {
            provider_id: 8,
            name: "Stream",
            logo_path: null,
            categories: ["subscription", "rent"],
            included_in_subscription: true,
          },
          {
            provider_id: 9,
            name: "Other subscription",
            logo_path: null,
            categories: ["subscription"],
            included_in_subscription: false,
          },
          {
            provider_id: 10,
            name: "Free channel",
            logo_path: null,
            categories: ["free_with_ads"],
            included_in_subscription: false,
          },
          {
            provider_id: 11,
            name: "Store",
            logo_path: null,
            categories: ["rent", "buy"],
            included_in_subscription: false,
          },
        ],
      },
    };
  }
  if (message.type === "cinetrack/v1/jellyseerr/status") {
    return { status: { configured: false } };
  }
  if (message.type === "cinetrack/v1/jellyseerr/search") {
    return { configured: false, items: [] };
  }
  if (message.type === "cinetrack/v1/requests") {
    return { revision: 1, items: [] };
  }
  if (message.type === "cinetrack/v1/request/create") {
    return {
      revision: 3,
      changed: true,
      value: {
        id: "request-id",
        profile_id: "profile",
        media_id: "local-id",
        request_type: "movie",
        provider: "jellyseerr",
        external_request_id: null,
        status: "unknown",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    };
  }
  if (message.type === "cinetrack/v1/media/list") return { items: [] };
  if (message.type === "cinetrack/v1/media/lookup") {
    return { revision: 1, media: null };
  }
  if (message.type === "cinetrack/v1/details") {
    return { ...localDetails, revision: 1 };
  }
  if (String(message.type).includes("collection/recent") || String(message.type).includes("history/detailed")) {
    return { items: [] };
  }
  if (String(message.type).includes("media/create")) {
    return { revision: 2, changed: true, value: localMedia };
  }
  if (String(message.type).includes("/add")) {
    return { revision: 3, changed: true, value: {} };
  }
  if (String(message.type).includes("viewing/") || String(message.type).includes("progress/") || String(message.type).includes("rating/")) {
    return { revision: 2, changed: true, value: {} };
  }
  return { items: [] };
}

function makeHass(
  callWS: (message: Record<string, unknown>) => Promise<unknown> = vi.fn(
    async (message: Record<string, unknown>) => responseFor(message),
  ),
): Hass {
  return { connected: true, connection: {}, callWS: callWS as Hass["callWS"] };
}

const localMedia: Media = {
  id: "local-id",
  media_type: "movie",
  title: "A film",
  external_ids: [],
};
const metadataSummary = {
  reference: { media_type: "movie" as const, external_id: { namespace: "tmdb", value: "42" } },
  title: "A film",
  overview: "A locally testable film synopsis.",
  release_date: "2025-01-02",
  poster_path: null,
  backdrop_path: null,
};
const metadataDetails: MetadataDetails = {
  summary: metadataSummary,
  genres: [{ id: "1", name: "Drama" }],
  cast: [{ name: "Actor", role: "Lead" }],
  crew: [{ name: "Director", role: "Director" }],
  recommendations: [],
  fetched_at: "2025-01-01T00:00:00+00:00",
  language: "en-US",
};
const localDetails = {
  media: localMedia,
  rating: null,
  progress: null,
  in_library: false,
  in_watchlist: false,
  viewings: [],
};

async function settled(panel: CineTrackPanel): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
  await panel.updateComplete;
}

async function mount(hass = makeHass()): Promise<CineTrackPanel> {
  const panel = document.createElement("cinetrack-panel") as CineTrackPanel;
  panel.hass = hass;
  panel.panel = { config: { config_entry_id: "entry" } };
  document.body.append(panel);
  await panel.updateComplete;
  await settled(panel);
  return panel;
}

function click(panel: CineTrackPanel, label: string): void {
  const button = Array.from(panel.shadowRoot!.querySelectorAll<HTMLButtonElement>(".nav-button"))
    .find((item) => item.textContent?.includes(label));
  if (!button) throw new Error(`Missing navigation: ${label}`);
  button.click();
}

async function searchResult(panel: CineTrackPanel): Promise<CineTrackMediaTile> {
  click(panel, "Discover");
  await settled(panel);
  const input = panel.shadowRoot!.querySelector<HTMLInputElement>('input[type="search"]')!;
  input.value = "A film";
  input.dispatchEvent(new Event("input", { bubbles: true }));
  panel.shadowRoot!.querySelector<HTMLFormElement>("form.search-form")!.dispatchEvent(
    new Event("submit", { bubbles: true, cancelable: true }),
  );
  await settled(panel);
  const tile = panel.shadowRoot!.querySelector<CineTrackMediaTile>("cinetrack-media-tile")!;
  await tile.updateComplete;
  return tile;
}

describe("CineTrack panel", () => {
  it("clears personal history and reloads when the HA user changes", async () => {
    const connection = {};
    const makeUser = (id: string): Hass => ({
      connected: true,
      connection,
      user: { id },
      callWS: (async (message: Record<string, unknown>) => {
        if (message.type === "cinetrack/v1/overview") {
          return { ...overview, profile: { id, name: id }, role: "user" };
        }
        if (message.type === "cinetrack/v1/history/detailed") {
          return { items: [{
            media: { id, media_type: "movie", title: `${id} private title`, external_ids: [] },
            viewing: { id, watched_at: "2025-01-01T12:00:00Z", season: null, episode: null },
          }] };
        }
        return responseFor(message);
      }) as Hass["callWS"],
    });
    const panel = await mount(makeUser("alice"));
    expect(panel.shadowRoot?.querySelector<CineTrackMediaTile>(".rail cinetrack-media-tile")?.media?.title)
      .toBe("alice private title");
    panel.hass = makeUser("bob");
    await panel.updateComplete;
    await settled(panel);
    expect(panel.shadowRoot?.querySelector<CineTrackMediaTile>(".rail cinetrack-media-tile")?.media?.title)
      .toBe("bob private title");
  });

  it("ignores an earlier user's pending history mutation after an account switch", async () => {
    let rejectRemove!: (reason: Error) => void;
    const pending = new Promise((_, reject) => { rejectRemove = reject; });
    const connection = {};
    const makeUser = (id: string): Hass => ({
      connected: true,
      connection,
      user: { id },
      callWS: (async (message: Record<string, unknown>) => {
        if (message.type === "cinetrack/v1/overview") {
          return { ...overview, profile: { id, name: id }, role: "user" };
        }
        if (message.type === "cinetrack/v1/history/detailed") {
          return { items: id === "alice" ? [{
            media: { id, media_type: "movie", title: "Alice private title", external_ids: [] },
            viewing: { id, watched_at: "2025-01-01T12:00:00Z", season: null, episode: null },
            rating: null,
          }] : [] };
        }
        if (message.type === "cinetrack/v1/viewing/remove") return pending;
        return responseFor(message);
      }) as Hass["callWS"],
    });
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const panel = await mount(makeUser("alice"));
    click(panel, "History");
    await settled(panel);
    const row = panel.shadowRoot!.querySelector<CineTrackViewingRow>("cinetrack-viewing-row")!;
    row.dispatchEvent(new CustomEvent("remove-viewing", { detail: { viewingId: "alice" } }));
    panel.hass = makeUser("bob");
    await panel.updateComplete;
    await settled(panel);
    rejectRemove(new Error("old session failed"));
    await settled(panel);
    expect(panel.shadowRoot?.textContent).not.toContain("Could not remove the viewing");
    expect(panel.shadowRoot?.textContent).not.toContain("Alice private title");
  });

  afterEach(() => {
    document.body.replaceChildren();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("translates navigation and overview when the HA language changes", async () => {
    const hass = makeHass();
    const panel = await mount({ ...hass, language: "nl" });
    expect(panel.shadowRoot?.querySelector(".nav-items")?.textContent).toContain("Mijn bibliotheek");
    expect(panel.shadowRoot?.querySelector("h1")?.textContent).toBe("Overzicht");
    expect(panel.shadowRoot?.textContent).toContain("Recent bekeken");
    panel.hass = { ...hass, language: "en" };
    await panel.updateComplete;
    expect(panel.shadowRoot?.querySelector("h1")?.textContent).toBe("Overview");
  });

  it("translates collection, discovery, detail and history controls", async () => {
    const hass = { ...makeHass(), language: "nl" };
    const panel = await mount(hass);
    click(panel, "Mijn bibliotheek");
    await settled(panel);
    expect(panel.shadowRoot?.textContent).toContain("Doorzoek deze verzameling");
    const tile = panel.shadowRoot!.querySelector<CineTrackMediaTile>("cinetrack-media-tile")!;
    await tile.updateComplete;
    expect(tile.shadowRoot?.querySelector("button")?.getAttribute("aria-label")).toBe("Details bekijken voor A film");
    click(panel, "Ontdekken");
    await settled(panel);
    expect(panel.shadowRoot?.textContent).toContain("Zoek films en series");
    click(panel, "Geschiedenis");
    await settled(panel);
    const importer = panel.shadowRoot!.querySelector<CineTrackLetterboxdImport>("cinetrack-letterboxd-import")!;
    await importer.updateComplete;
    expect(importer.shadowRoot?.textContent).toContain("Letterboxd-dagboek importeren");

    const detail = document.createElement("cinetrack-media-detail") as CineTrackMediaDetail;
    detail.hass = hass;
    detail.media = { media_type: "movie", title: "Test", overview: "", release_date: null, poster_path: null };
    detail.local = { ...localDetails, revision: 1 };
    document.body.append(detail);
    await detail.updateComplete;
    expect(detail.shadowRoot?.textContent).toContain("Aan kijklijst toevoegen");
    expect(detail.shadowRoot?.textContent).toContain("Kijkbeurt vastleggen");
    detail.hass = { ...hass, language: "en" };
    await detail.updateComplete;
    expect(detail.shadowRoot?.textContent).toContain("Add to watchlist");
  });

  it("requests metadata in the current HA language, retaining the server default without one", async () => {
    const hass = makeHass();
    await searchMetadata({ ...hass, language: "nl" }, "entry", "movie", "Film");
    expect(hass.callWS).toHaveBeenLastCalledWith(expect.objectContaining({
      type: "cinetrack/v1/metadata/search", language: "nl",
    }));
    await getMetadata({ ...hass, language: "nl-NL" }, "entry", "movie", "42");
    expect(hass.callWS).toHaveBeenLastCalledWith(expect.objectContaining({
      type: "cinetrack/v1/metadata/details", language: "nl-NL",
    }));
    await getMetadata(hass, "entry", "movie", "42");
    expect(vi.mocked(hass.callWS).mock.lastCall?.[0]).not.toHaveProperty("language");
  });

  it("uses Dutch in the quick-log dialog and its validation message", async () => {
    const dialog = document.createElement("cinetrack-quick-log") as CineTrackQuickLog;
    dialog.hass = { ...makeHass(), language: "nl" };
    dialog.media = { media_type: "tv", title: "Test", overview: "", release_date: null, poster_path: null };
    document.body.append(dialog);
    await dialog.updateComplete;
    expect(dialog.shadowRoot?.textContent).toContain("Kijkbeurt opslaan");
    const season = dialog.shadowRoot!.querySelector<HTMLInputElement>('[name="season"]')!;
    const episode = dialog.shadowRoot!.querySelector<HTMLInputElement>('[name="episode"]')!;
    season.value = "1";
    episode.value = "";
    const report = vi.spyOn(episode, "reportValidity").mockReturnValue(false);
    const validity = vi.spyOn(episode, "setCustomValidity");
    dialog.shadowRoot!.querySelector<HTMLFormElement>("form")!.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    );
    expect(report).toHaveBeenCalled();
    expect(validity).toHaveBeenCalledWith("Vul zowel seizoen als aflevering in, of laat beide leeg.");
  });

  it("refreshes discovery results when the Home Assistant language changes", async () => {
    const hass = { ...makeHass(), language: "nl" };
    const panel = await mount(hass);
    click(panel, "Ontdekken");
    await settled(panel);
    const input = panel.shadowRoot!.querySelector<HTMLInputElement>("#discover-search")!;
    input.value = "Film";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    panel.shadowRoot!.querySelector<HTMLFormElement>("form.search-form")!.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    );
    await settled(panel);
    expect(hass.callWS).toHaveBeenCalledWith(expect.objectContaining({
      type: "cinetrack/v1/metadata/search", query: "Film", language: "nl",
    }));
    panel.hass = { ...hass, language: "en" };
    await settled(panel);
    expect(hass.callWS).toHaveBeenCalledWith(expect.objectContaining({
      type: "cinetrack/v1/metadata/search", query: "Film", language: "en",
    }));
  });

  it("marks invalid and expired availability timestamps as stale", () => {
    const now = Date.parse("2026-12-10T00:00:00Z");
    expect(availabilityIsStale({
      region: "NL", fetched_at: "2026-12-09T11:59:59Z", link: null, providers: [],
    }, now)).toBe(true);
    expect(availabilityIsStale({
      region: "NL", fetched_at: "2026-12-09T12:00:01Z", link: null, providers: [],
    }, now)).toBe(false);
    expect(availabilityIsStale({
      region: "NL", fetched_at: "invalid", link: null, providers: [],
    }, now)).toBe(true);
  });

  it("uses Home Assistant date order, time format and server timezone", () => {
    const hass: Hass = {
      ...makeHass(),
      locale: { language: "en-US", date_format: "DMY", time_format: "24", time_zone: "server" },
      config: { time_zone: "America/New_York" },
    };
    expect(formatHassDateTime(hass, "2025-01-02T15:04:00Z")).toBe("2/1/2025, 10:04");
    expect(formatHassDateTime(hass, "2025-01-02T05:04:00Z")).toBe("2/1/2025, 00:04");
    expect(formatHassDateTime(hass, "2025-01-02", true)).toBe("2/1/2025");
    expect(formatHassDate(hass, "2025-01-02T01:00:00Z")).toBe("1/1/2025");
    hass.locale = { ...hass.locale!, date_format: "YMD", time_format: "12" };
    expect(formatHassDateTime(hass, "2025-01-02T15:04:00Z")).toBe("2025/1/2, 10:04 AM");
    hass.locale = { ...hass.locale!, date_format: "custom", date_format_custom: "YYYY-MM-DD" };
    expect(formatHassDate(hass, "2025-01-02")).toBe("2025-01-02");
    hass.locale.date_format_custom = "invalid";
    expect(formatHassDate(hass, "2025-01-02")).toBe("1/2/2025");
  });

  it("shows posters, date labels and accessible icon actions on the three list pages", async () => {
    const film: Media = {
      ...localMedia,
      external_ids: [{ namespace: "tmdb", value: "42" }],
    };
    const series: Media = {
      id: "series-id", title: "A series", media_type: "tv",
      external_ids: [{ namespace: "tmdb", value: "84" }],
    };
    const watchedAt = "2025-01-02T15:04:00Z";
    const viewing = {
      id: "viewing-one", profile_id: "profile", media_id: film.id,
      watched_at: watchedAt, created_at: watchedAt, updated_at: watchedAt,
      notes: null, season: null, episode: null,
    };
    const callWS = vi.fn(async (message: Record<string, unknown>) => {
      if (message.type === "cinetrack/v1/history/detailed") {
        return { items: [
          { viewing, media: film, rating: null },
          { viewing: { ...viewing, id: "viewing-two" }, media: film, rating: null },
        ] };
      }
      if (message.type === "cinetrack/v1/library") return { items: [series] };
      if (message.type === "cinetrack/v1/requests") return { items: [{
        media: film,
        request: { id: "request-id", request_type: "movie", status: "pending", created_at: watchedAt },
      }] };
      if (message.type === "cinetrack/v1/metadata/details") {
        if (message.external_id === "84") throw new Error("TMDB unavailable");
        return { metadata: { ...metadataDetails, summary: { ...metadataSummary, poster_path: "/film.jpg" } } };
      }
      return responseFor(message);
    });
    const hass: Hass = {
      ...makeHass(callWS),
      locale: { language: "en-US", date_format: "DMY", time_format: "24", time_zone: "server" },
      config: { time_zone: "America/New_York" },
    };
    const panel = await mount(hass);
    click(panel, "History");
    await settled(panel);
    const rows = panel.shadowRoot!.querySelectorAll<CineTrackViewingRow>("cinetrack-viewing-row");
    await Promise.all(Array.from(rows, (row) => row.updateComplete));
    const poster = rows[0].shadowRoot!.querySelector<CineTrackRowPoster>("cinetrack-row-poster")!;
    await poster.updateComplete;
    expect(poster.shadowRoot?.querySelector("img")?.getAttribute("src")).toContain("/film.jpg");
    expect(rows[0].shadowRoot?.querySelector(".meta")?.textContent).toContain("Last logged: 2/1/2025, 10:04");
    expect(rows[1].shadowRoot?.querySelector(".meta")?.textContent).toContain("Logged: 2/1/2025, 10:04");
    expect(rows[0].shadowRoot?.querySelector('button[aria-label="Edit viewing of A film"] ha-icon')).not.toBeNull();
    expect(rows[0].shadowRoot?.querySelector('button[aria-label="Remove viewing of A film"] ha-icon')).not.toBeNull();
    expect(rows[0].shadowRoot?.querySelector("a ha-icon")).not.toBeNull();

    click(panel, "Where to Watch");
    await settled(panel);
    const unavailablePoster = panel.shadowRoot!.querySelector<CineTrackRowPoster>(".availability-card cinetrack-row-poster")!;
    await unavailablePoster.updateComplete;
    expect(unavailablePoster.shadowRoot?.querySelector("img")).toBeNull();
    expect(unavailablePoster.shadowRoot?.querySelector("ha-icon")?.getAttribute("icon")).toBe("mdi:television");
    expect(panel.shadowRoot?.querySelector('button[aria-label="Refresh availability for A series"] ha-icon')).not.toBeNull();

    click(panel, "Requests");
    await settled(panel);
    expect(panel.shadowRoot?.querySelector(".availability-card p:nth-of-type(2)")?.textContent)
      .toContain("Created 2/1/2025, 10:04");
    const requestPoster = panel.shadowRoot!.querySelector<CineTrackRowPoster>(".availability-card cinetrack-row-poster")!;
    await requestPoster.updateComplete;
    expect(requestPoster.shadowRoot?.querySelector("img")?.getAttribute("src")).toContain("/film.jpg");
    expect(panel.shadowRoot?.querySelector('button[aria-label="Refresh request for A film"] ha-icon')).not.toBeNull();
    expect(panel.shadowRoot?.querySelector('button[aria-label="Delete request for A film"] ha-icon')).not.toBeNull();
  });

  it("uses the HA connection and shows real overview and library data", async () => {
    const hass = makeHass();
    const panel = await mount(hass);
    expect(hass.callWS).toHaveBeenCalledWith({ type: "cinetrack/v1/overview", config_entry_id: "entry" });
    expect(panel.shadowRoot?.textContent).toContain("Titles watched");
    expect(panel.shadowRoot?.querySelector(".stat strong")?.textContent).toBe("1");
    click(panel, "My Library");
    await settled(panel);
    expect(hass.callWS).toHaveBeenCalledWith({
      type: "cinetrack/v1/library", config_entry_id: "entry", profile_id: "profile",
    });
    const tile = panel.shadowRoot?.querySelector<CineTrackMediaTile>("cinetrack-media-tile");
    await tile?.updateComplete;
    expect(tile?.shadowRoot?.textContent).toContain("A film");
    expect(tile?.posterOnly).toBe(true);
    expect(panel.shadowRoot?.querySelector('[aria-current="page"]')?.textContent).toContain("My Library");
    expect(panel.shadowRoot?.querySelector("form.collection-search .search-field")).not.toBeNull();
    const collectionRefresh = panel.shadowRoot?.querySelector<HTMLButtonElement>(".collection-refresh");
    expect(collectionRefresh?.getAttribute("aria-label")).toBe("Refresh collection");
    expect(collectionRefresh?.classList.contains("refresh-control")).toBe(true);
    const search = panel.shadowRoot?.querySelector<HTMLInputElement>("#collection-search");
    search!.value = "missing";
    search!.dispatchEvent(new Event("input", { bubbles: true }));
    await panel.updateComplete;
    expect(panel.shadowRoot?.querySelector("cinetrack-media-tile")).toBeNull();
    search!.value = "";
    search!.dispatchEvent(new Event("input", { bubbles: true }));
    await panel.updateComplete;
    expect(panel.shadowRoot?.querySelector("cinetrack-media-tile")).not.toBeNull();
  });

  it("shows overview posters and dates while retaining fallback and refresh behavior", async () => {
    const film: Media = {
      ...localMedia,
      external_ids: [{ namespace: "tmdb", value: "42" }],
    };
    const series: Media = {
      id: "series-id",
      media_type: "tv",
      title: "A series",
      external_ids: [{ namespace: "tmdb", value: "84" }],
    };
    const watchlistDate = "2025-03-04T12:00:00+00:00";
    const libraryDate = "2025-04-05T12:00:00+00:00";
    let tmdbAvailable = false;
    const callWS = vi.fn(async (message: Record<string, unknown>) => {
      if (message.type === "cinetrack/v1/history/detailed") {
        return { items: [{
          media: film,
          rating: null,
          viewing: { diary_date: "2025-02-01", watched_at: "2025-02-02T12:00:00+00:00" },
        }] };
      }
      if (message.type === "cinetrack/v1/collection/recent") {
        return { items: message.kind === "watchlist"
          ? [{ media: film, added_at: watchlistDate }]
          : [{ media: series, added_at: libraryDate }] };
      }
      if (message.type === "cinetrack/v1/metadata/details") {
        if (message.external_id === "84" && !tmdbAvailable) throw new Error("TMDB unavailable");
        return { metadata: {
          ...metadataDetails,
          summary: { ...metadataSummary, poster_path: message.external_id === "84" ? "/series.jpg" : "/film.jpg" },
        } };
      }
      return responseFor(message);
    });
    const hass: Hass = {
      ...makeHass(callWS),
      locale: { language: "en-US", date_format: "DMY", time_format: "24", time_zone: "server" },
      config: { time_zone: "America/New_York" },
    };
    const panel = await mount(hass);
    const tiles = Array.from(panel.shadowRoot!.querySelectorAll<CineTrackMediaTile>(".rail cinetrack-media-tile"));
    expect(tiles).toHaveLength(3);
    await Promise.all(tiles.map((tile) => tile.updateComplete));
    expect(tiles.map((tile) => tile.status)).toEqual([
      "1/2/2025",
      "4/3/2025",
      "5/4/2025",
    ]);
    expect(tiles.every((tile) => tile.posterOnly)).toBe(true);
    expect(tiles[0].media?.poster_path).toBe("/film.jpg");
    expect(tiles[1].media?.poster_path).toBe("/film.jpg");
    expect(tiles[2].shadowRoot?.querySelector(".fallback-title")?.textContent).toBe("A series");
    expect(tiles[2].shadowRoot?.querySelector(".fallback-icon ha-icon")?.getAttribute("icon")).toBe("mdi:television");
    expect(panel.shadowRoot?.querySelector(".attribution")?.textContent).toContain("TMDB");

    tmdbAvailable = true;
    panel.shadowRoot?.querySelector<HTMLButtonElement>(".refresh")?.click();
    await settled(panel);
    const refreshed = panel.shadowRoot!.querySelectorAll<CineTrackMediaTile>(".rail cinetrack-media-tile")[2];
    await refreshed.updateComplete;
    expect(refreshed.media?.poster_path).toBe("/series.jpg");
    expect(refreshed.shadowRoot?.querySelector(".media-type")?.getAttribute("aria-label")).toBe("TV show");
    refreshed.shadowRoot?.querySelector("img")?.dispatchEvent(new Event("error"));
    await refreshed.updateComplete;
    expect(refreshed.shadowRoot?.querySelector(".fallback-title")?.textContent).toBe("A series");
    expect(refreshed.shadowRoot?.querySelector(".status")?.textContent).toBe("5/4/2025");
  });

  it("loads TMDB posters for collection tiles and falls back to the title and media-type icon", async () => {
    const series: Media = {
      id: "series-id",
      media_type: "tv",
      title: "A series",
      external_ids: [{ namespace: "tmdb", value: "84" }],
    };
    const metadataCall = vi.fn(async () => {
      throw new Error("TMDB unavailable");
    });
    const callWS = vi.fn(async (message: Record<string, unknown>) => {
      if (message.type === "cinetrack/v1/library") return { items: [series] };
      if (message.type === "cinetrack/v1/metadata/details") return metadataCall();
      return responseFor(message);
    });
    const panel = await mount(makeHass(callWS));
    click(panel, "My Library");
    await settled(panel);
    const tile = panel.shadowRoot?.querySelector<CineTrackMediaTile>("cinetrack-media-tile");
    await tile?.updateComplete;
    expect(metadataCall).toHaveBeenCalledOnce();
    expect(tile?.shadowRoot?.querySelector(".fallback-title")?.textContent).toBe("A series");
    expect(tile?.shadowRoot?.querySelector(".poster ha-icon")?.getAttribute("icon")).toBe("mdi:television");
    expect(tile?.shadowRoot?.querySelector("button > h3")).toBeNull();
    panel.shadowRoot?.querySelector<HTMLButtonElement>(".collection-refresh")?.click();
    await settled(panel);
    expect(metadataCall).toHaveBeenCalledTimes(2);
  });

  it("shows a TMDB poster and a compact media-type badge for a collection title", async () => {
    const film: Media = {
      ...localMedia,
      external_ids: [{ namespace: "tmdb", value: "42" }],
    };
    const callWS = vi.fn(async (message: Record<string, unknown>) => {
      if (message.type === "cinetrack/v1/library") return { items: [film] };
      if (message.type === "cinetrack/v1/metadata/details") {
        return {
          metadata: {
            ...metadataDetails,
            summary: { ...metadataSummary, poster_path: "/poster.jpg" },
          },
        };
      }
      return responseFor(message);
    });
    const panel = await mount(makeHass(callWS));
    click(panel, "My Library");
    await settled(panel);
    const tile = panel.shadowRoot?.querySelector<CineTrackMediaTile>("cinetrack-media-tile");
    await tile?.updateComplete;
    expect(tile?.media?.poster_path).toBe("/poster.jpg");
    expect(tile?.shadowRoot?.querySelector(".media-type")?.getAttribute("aria-label")).toBe("Movie");
    expect(tile?.shadowRoot?.querySelector(".fallback-title")).toBeNull();
  });

  it("searches TMDB through HA and adds a selected result using its local UUID", async () => {
      const callWS = vi.fn(async (message: Record<string, unknown>) => {
        if (message.type === "cinetrack/v1/metadata/search") {
          return { metadata: { items: [metadataSummary], page: 1, total_pages: 1 } };
        }
        return responseFor(message);
      });
      const panel = await mount(makeHass(callWS));
      click(panel, "Discover");
      await settled(panel);
      const input = panel.shadowRoot?.querySelector<HTMLInputElement>('input[type="search"]');
      input!.value = "A film";
      input!.dispatchEvent(new Event("input", { bubbles: true }));
      panel.shadowRoot?.querySelector<HTMLFormElement>("form.search-form")?.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      );
      await settled(panel);
      expect(callWS).toHaveBeenCalledWith({
        type: "cinetrack/v1/metadata/search",
        config_entry_id: "entry",
        media_type: "movie",
        query: "A film",
        page: 1,
      });
      const result = panel.shadowRoot?.querySelector<CineTrackMediaTile>("cinetrack-media-tile");
      await result?.updateComplete;
      expect(result?.media?.media_type).toBe("movie");
      expect(result?.shadowRoot?.textContent).toContain("2025");
      result?.shadowRoot?.querySelector<HTMLButtonElement>("button")?.click();
      await settled(panel);
      expect(callWS.mock.calls.filter(([message]) => message.type === "cinetrack/v1/media/lookup")).toHaveLength(1);
      expect(callWS).toHaveBeenCalledWith(expect.objectContaining({
        type: "cinetrack/v1/media/lookup", media_type: "movie", external_id: "42",
      }));
      const detail = panel.shadowRoot?.querySelector<CineTrackMediaDetail>("cinetrack-media-detail");
      await detail?.updateComplete;
      expect(detail?.shadowRoot?.textContent).toContain("A locally testable film synopsis.");
      expect(detail?.shadowRoot?.querySelector(".hero h1")?.textContent).toBe("A film");
      expect(detail?.shadowRoot?.querySelector(".hero .actions")?.textContent).toContain("Add to library");
      expect(detail?.shadowRoot?.querySelector(".credits")?.textContent).toContain("Actor");
      expect(detail?.shadowRoot?.textContent).toContain("TMDB");
      expect(detail?.shadowRoot?.textContent).toContain("Included in your subscription");
      expect(detail?.shadowRoot?.textContent).toContain("JustWatch");
      expect(detail?.shadowRoot?.textContent).toContain("Free with ads");
      expect(detail?.shadowRoot?.textContent).toContain("Buy");
      expect(detail?.shadowRoot?.querySelector('.availability a[href*="themoviedb.org"]')).toBeNull();
      expect(detail?.shadowRoot?.querySelector('.availability a[href="https://www.justwatch.com/"]')).not.toBeNull();
      detail?.shadowRoot?.querySelector<HTMLButtonElement>(".availability button")?.click();
      await settled(panel);
      expect(callWS).toHaveBeenCalledWith(expect.objectContaining({
        type: "cinetrack/v1/metadata/availability",
        media_type: "movie",
        external_id: "42",
        refresh: true,
      }));
      detail?.shadowRoot?.querySelector<HTMLButtonElement>("button.primary")?.click();
      await settled(panel);
      expect(callWS).toHaveBeenCalledWith(expect.objectContaining({
        type: "cinetrack/v1/media/create",
        expected_revision: 1,
        external_ids: [{ namespace: "tmdb", value: "42" }],
      }));
      expect(callWS).toHaveBeenCalledWith(expect.objectContaining({
        type: "cinetrack/v1/library/add",
        expected_revision: 2,
        media_id: "local-id",
      }));
  });

  it("keeps the hero and collection actions usable when metadata is unavailable", async () => {
    const detail = document.createElement("cinetrack-media-detail") as CineTrackMediaDetail;
    detail.media = { media_type: "movie", title: "Offline film", overview: "Saved summary" };
    document.body.append(detail);
    await detail.updateComplete;
    const action = vi.fn();
    detail.addEventListener("tracking-action", action);
    expect(detail.shadowRoot?.querySelector(".hero")?.textContent).toContain("Saved summary");
    expect(detail.shadowRoot?.querySelector(".poster-empty")).not.toBeNull();
    detail.shadowRoot?.querySelector<HTMLButtonElement>(".hero .primary")?.click();
    expect(action).toHaveBeenCalledWith(expect.objectContaining({
      detail: { action: "collection", kind: "library", present: true },
    }));
  });

  it("previews a search card on first touch and opens details on the second", async () => {
    const callWS = vi.fn(async (message: Record<string, unknown>) =>
      message.type === "cinetrack/v1/metadata/search"
        ? { metadata: { items: [metadataSummary], page: 1, total_pages: 1 } }
        : responseFor(message));
    const panel = await mount(makeHass(callWS));
    const tile = await searchResult(panel);
    const open = tile.shadowRoot!.querySelector<HTMLButtonElement>(".open-card")!;
    const tap = () => {
      const pointer = new Event("pointerdown");
      Object.defineProperty(pointer, "pointerType", { value: "touch" });
      open.dispatchEvent(pointer);
      open.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 }));
    };
    tap();
    await settled(panel);
    await tile.updateComplete;
    expect(tile.preview).toBe(true);
    expect(tile.shadowRoot?.querySelector(".overlay")?.textContent).toContain(metadataSummary.overview);
    expect(panel.shadowRoot?.querySelector("cinetrack-media-detail")).toBeNull();
    tap();
    await settled(panel);
    expect(panel.shadowRoot?.querySelector("cinetrack-media-detail")).not.toBeNull();
  });

  it("adds a search result to the watchlist without opening its detail page", async () => {
    const callWS = vi.fn(async (message: Record<string, unknown>) =>
      message.type === "cinetrack/v1/metadata/search"
        ? { metadata: { items: [metadataSummary], page: 1, total_pages: 1 } }
        : responseFor(message));
    const panel = await mount(makeHass(callWS));
    const tile = await searchResult(panel);
    expect(tile.shadowRoot?.querySelector(".poster.tracked")).toBeNull();
    tile.shadowRoot!.querySelector<HTMLButtonElement>(".watchlist")!.click();
    await settled(panel);
    expect(callWS).toHaveBeenCalledWith(expect.objectContaining({
      type: "cinetrack/v1/watchlist/add", media_id: "local-id", expected_revision: 2,
    }));
    expect(panel.shadowRoot?.textContent).toContain("A film is on your watchlist");
    expect(panel.shadowRoot?.querySelector("cinetrack-media-detail")).toBeNull();
  });

  it("toggles the watchlist bookmark and animates without replacing its card", async () => {
    let added = false;
    const film: Media = { ...localMedia, external_ids: [{ namespace: "tmdb", value: "42" }] };
    const callWS = vi.fn(async (message: Record<string, unknown>) => {
      if (message.type === "cinetrack/v1/metadata/search") {
        return { metadata: { items: [metadataSummary], page: 1, total_pages: 1 } };
      }
      if (message.type === "cinetrack/v1/watchlist") return { items: added ? [film] : [] };
      if (message.type === "cinetrack/v1/watchlist/add") {
        added = true;
        return { revision: 3, changed: true, value: {} };
      }
      if (message.type === "cinetrack/v1/media/lookup") {
        return { revision: 3, media: film };
      }
      if (message.type === "cinetrack/v1/collection/remove") {
        added = false;
        return { revision: 4, changed: true, value: {} };
      }
      return responseFor(message);
    });
    const panel = await mount(makeHass(callWS));
    const tile = await searchResult(panel);
    tile.shadowRoot!.querySelector<HTMLButtonElement>(".watchlist")!.click();
    await settled(panel);
    await tile.updateComplete;
    expect(panel.shadowRoot?.querySelector("cinetrack-media-tile")).toBe(tile);
    const bookmark = tile.shadowRoot!.querySelector<HTMLButtonElement>(".watchlist")!;
    expect(bookmark.classList.contains("marked")).toBe(true);
    expect(bookmark.classList.contains("celebrate")).toBe(true);
    expect(bookmark.getAttribute("aria-label")).toContain("Remove from watchlist");
    expect(bookmark.querySelector("ha-icon")?.getAttribute("icon")).toBe("mdi:bookmark");
    expect(tile.shadowRoot?.querySelector(".poster.glow-watchlist")).not.toBeNull();
    bookmark.click();
    await settled(panel);
    await tile.updateComplete;
    expect(callWS).toHaveBeenCalledWith(expect.objectContaining({
      type: "cinetrack/v1/collection/remove", media_id: "local-id",
      kind: "watchlist", expected_revision: 3,
    }));
    expect(bookmark.getAttribute("aria-label")).toContain("Add to watchlist");
    expect(bookmark.getAttribute("aria-pressed")).toBe("false");
    expect(tile.shadowRoot?.querySelector(".poster.tracked")).toBeNull();
    expect(panel.shadowRoot?.textContent).toContain("removed from your watchlist");
  });

  it("highlights Discover items in the local library without matching another media type", async () => {
    const film: Media = { ...localMedia, external_ids: [{ namespace: "tmdb", value: "42" }] };
    const callWS = vi.fn(async (message: Record<string, unknown>) => {
      if (message.type === "cinetrack/v1/metadata/search") {
        return { metadata: { items: [
          metadataSummary,
          { ...metadataSummary, reference: { ...metadataSummary.reference, media_type: "tv" } },
        ], page: 1, total_pages: 1 } };
      }
      if (message.type === "cinetrack/v1/library") return { items: [film] };
      if (message.type === "cinetrack/v1/watchlist") return { items: [film] };
      if (message.type === "cinetrack/v1/requests") {
        return { items: [{ media: film, request: { provider: "jellyseerr", status: "pending" } }] };
      }
      return responseFor(message);
    });
    const panel = await mount(makeHass(callWS));
    await searchResult(panel);
    const tiles = Array.from(panel.shadowRoot!.querySelectorAll<CineTrackMediaTile>(".discover-grid cinetrack-media-tile"));
    await Promise.all(tiles.map((tile) => tile.updateComplete));
    expect(tiles[0].shadowRoot?.querySelector(".poster.glow-library")).not.toBeNull();
    expect(tiles[1].shadowRoot?.querySelector(".poster.tracked")).toBeNull();
    tiles[0].inLibrary = false;
    await tiles[0].updateComplete;
    expect(tiles[0].shadowRoot?.querySelector(".poster.glow-request")).not.toBeNull();
    tiles[0].requestInfo = undefined;
    await tiles[0].updateComplete;
    expect(tiles[0].shadowRoot?.querySelector(".poster.glow-watchlist")).not.toBeNull();
  });

  it("shows watched and latest episode statuses in collections", async () => {
    const watchedFilm: Media = { ...localMedia, id: "watched-film" };
    const unwatchedFilm: Media = { ...localMedia, id: "unwatched-film", title: "Another film" };
    const series: Media = { ...localMedia, id: "series", title: "A series", media_type: "tv" };
    const callWS = vi.fn(async (message: Record<string, unknown>) => {
      if (message.type === "cinetrack/v1/watchlist") return { items: [watchedFilm, unwatchedFilm, series] };
      if (message.type === "cinetrack/v1/library") return { items: [watchedFilm, unwatchedFilm, series] };
      if (message.type === "cinetrack/v1/history/detailed") return { items: [
        {
          media: watchedFilm,
          viewing: { season: null, episode: null, watched_at: "2025-01-01T00:00:00Z" },
        },
        {
          media: series,
          viewing: { season: 1, episode: 3, watched_at: "2025-01-02T00:00:00Z" },
        },
        {
          media: series,
          viewing: { season: 2, episode: 5, watched_at: "2025-01-03T00:00:00Z" },
        },
      ] };
      return responseFor(message);
    });
    const panel = await mount(makeHass(callWS));
    click(panel, "Watchlist");
    await settled(panel);

    const tiles = Array.from(panel.shadowRoot!.querySelectorAll<CineTrackMediaTile>(".media-grid cinetrack-media-tile"));
    await Promise.all(tiles.map((tile) => tile.updateComplete));
    expect(tiles.map((tile) => tile.shadowRoot?.querySelector(".status")?.textContent ?? "")).toEqual([
      "Watched",
      "",
      "S2 E5",
    ]);

    click(panel, "My Library");
    await settled(panel);
    const libraryTiles = Array.from(panel.shadowRoot!.querySelectorAll<CineTrackMediaTile>(".media-grid cinetrack-media-tile"));
    await Promise.all(libraryTiles.map((tile) => tile.updateComplete));
    expect(libraryTiles.map((tile) => tile.shadowRoot?.querySelector(".status")?.textContent ?? "")).toEqual([
      "Watched",
      "Unwatched",
      "S2 E5",
    ]);
  });

  it("prioritizes watched titles and only marks a series watched when the whole show was logged", async () => {
    let movieWatched = true;
    const film: Media = { ...localMedia, external_ids: [{ namespace: "tmdb", value: "42" }] };
    const episodeOnly: Media = {
      id: "series-episode", title: "Series with an episode", media_type: "tv",
      external_ids: [{ namespace: "tmdb", value: "42" }],
    };
    const wholeSeries: Media = {
      id: "series-watched", title: "Watched series", media_type: "tv",
      external_ids: [{ namespace: "tmdb", value: "43" }],
    };
    const summary = (mediaType: "movie" | "tv", id: string) => ({
      ...metadataSummary,
      reference: { media_type: mediaType, external_id: { namespace: "tmdb", value: id } },
    });
    const callWS = vi.fn(async (message: Record<string, unknown>) => {
      if (message.type === "cinetrack/v1/metadata/search") {
        return { metadata: { items: [summary("movie", "42"), summary("tv", "42"), summary("tv", "43")], page: 1, total_pages: 1 } };
      }
      if (message.type === "cinetrack/v1/library") return { items: [film] };
      if (message.type === "cinetrack/v1/history/detailed") return { items: [
        ...(movieWatched ? [{ media: film, viewing: { season: null, episode: null, watched_at: "2025-01-01T00:00:00Z" } }] : []),
        { media: episodeOnly, viewing: { season: 1, episode: 1, watched_at: "2025-01-01T00:00:00Z" } },
        { media: wholeSeries, viewing: { season: null, episode: null, watched_at: "2025-01-01T00:00:00Z" } },
      ] };
      return responseFor(message);
    });
    const panel = await mount(makeHass(callWS));
    await searchResult(panel);
    const getTiles = () => Array.from(panel.shadowRoot!.querySelectorAll<CineTrackMediaTile>(".discover-grid cinetrack-media-tile"));
    let tiles = getTiles();
    await Promise.all(tiles.map((tile) => tile.updateComplete));
    expect(tiles[0].shadowRoot?.querySelector(".poster.glow-seen")).not.toBeNull();
    expect(tiles[1].shadowRoot?.querySelector(".poster.tracked")).toBeNull();
    expect(tiles[2].shadowRoot?.querySelector(".poster.glow-seen")).not.toBeNull();

    movieWatched = false;
    panel.shadowRoot!.querySelector<HTMLButtonElement>(".discover-refresh")!.click();
    await settled(panel);
    tiles = getTiles();
    await Promise.all(tiles.map((tile) => tile.updateComplete));
    expect(tiles[0].shadowRoot?.querySelector(".poster.glow-library")).not.toBeNull();
  });

  it.each([false, true])("reconciles an absent request when inspecting a Discover card (in library: %s)", async (inLibrary) => {
    let removed = false;
    const film: Media = { ...localMedia, external_ids: [{ namespace: "tmdb", value: "42" }] };
    const request = { id: "request-id", provider: "jellyseerr", status: "unknown" };
    const callWS = vi.fn(async (message: Record<string, unknown>) => {
      if (message.type === "cinetrack/v1/metadata/search") {
        return { metadata: { items: [metadataSummary], page: 1, total_pages: 1 } };
      }
      if (message.type === "cinetrack/v1/requests") return { items: removed ? [] : [{ media: film, request }] };
      if (message.type === "cinetrack/v1/jellyseerr/status") return { status: {
        configured: true, library_status: inLibrary ? "available" : "not_found",
        already_in_library: inLibrary, request_status: null,
        local_request_id: removed ? null : "request-id", local_request_status: removed ? null : "unknown",
      } };
      if (message.type === "cinetrack/v1/requests/refresh") {
        removed = true;
        return { revision: 2, changed: true, removed: true, value: request };
      }
      return responseFor(message);
    });
    const panel = await mount(makeHass(callWS));
    const tile = await searchResult(panel);
    tile.shadowRoot!.querySelector(".search-card")!.dispatchEvent(new Event("pointerenter"));
    await settled(panel);
    await tile.updateComplete;
    expect(callWS).toHaveBeenCalledWith(expect.objectContaining({
      type: "cinetrack/v1/requests/refresh", request_id: "request-id",
    }));
    expect(tile.shadowRoot!.querySelector(".request")?.getAttribute("title")).toBe(
      inLibrary ? "Jellyseerr: available" : "Request on Jellyseerr",
    );
  });

  it("checks external request status only when a result is inspected and opens existing requests safely", async () => {
    const callWS = vi.fn(async (message: Record<string, unknown>) => {
      if (message.type === "cinetrack/v1/metadata/search") {
        return { metadata: { items: [metadataSummary], page: 1, total_pages: 1 } };
      }
      if (message.type === "cinetrack/v1/jellyseerr/status") {
        return { status: { configured: true, library_status: "not_found", request_status: "pending" } };
      }
      return responseFor(message);
    });
    const hass = makeHass(callWS);
    const panel = await mount(hass);
    const tile = await searchResult(panel);
    expect(callWS.mock.calls.filter(([message]) => message.type === "cinetrack/v1/jellyseerr/status")).toHaveLength(0);
    tile.shadowRoot!.querySelector(".search-card")!.dispatchEvent(new Event("pointerenter"));
    await settled(panel);
    await tile.updateComplete;
    const request = tile.shadowRoot!.querySelector<HTMLButtonElement>(".request")!;
    expect(request.classList.contains("marked")).toBe(true);
    expect(request.getAttribute("title")).toContain("pending");
    expect(tile.shadowRoot?.querySelector(".poster.glow-request")).not.toBeNull();
    panel.hass = { ...hass, language: "nl" };
    await settled(panel);
    await tile.updateComplete;
    expect(tile.shadowRoot!.querySelector<HTMLButtonElement>(".request")!.getAttribute("title")).toContain("wacht op goedkeuring");
    request.click();
    await settled(panel);
    expect(panel.shadowRoot?.querySelector("cinetrack-media-detail")).not.toBeNull();
    expect(callWS.mock.calls.some(([message]) => message.type === "cinetrack/v1/request/create")).toBe(false);
  });

  it("animates and keeps a confirmed Jellyseerr request on its search card", async () => {
    let submitted = false;
    const film: Media = { ...localMedia, external_ids: [{ namespace: "tmdb", value: "42" }] };
    const request = { provider: "jellyseerr", status: "pending" };
    const callWS = vi.fn(async (message: Record<string, unknown>) => {
      if (message.type === "cinetrack/v1/metadata/search") {
        return { metadata: { items: [metadataSummary], page: 1, total_pages: 1 } };
      }
      if (message.type === "cinetrack/v1/jellyseerr/status") return { status: { configured: true } };
      if (message.type === "cinetrack/v1/requests") return { items: submitted ? [{ media: film, request }] : [] };
      if (message.type === "cinetrack/v1/request/create") {
        submitted = true;
        return { revision: 3, changed: true, value: request };
      }
      return responseFor(message);
    });
    const panel = await mount(makeHass(callWS));
    const tile = await searchResult(panel);
    tile.shadowRoot!.querySelector<HTMLButtonElement>(".request")!.click();
    await settled(panel);
    await tile.updateComplete;
    const button = tile.shadowRoot!.querySelector<HTMLButtonElement>(".request")!;
    expect(button.classList.contains("marked")).toBe(true);
    expect(button.classList.contains("celebrate")).toBe(true);
    expect(button.getAttribute("title")).toContain("pending");
    expect(tile.shadowRoot?.querySelector(".poster.glow-request")).not.toBeNull();
    expect(callWS.mock.calls.filter(([message]) => message.type === "cinetrack/v1/request/create")).toHaveLength(1);
  });

  it("shows stored request status and does not present an unknown outcome as confirmed", async () => {
    const film: Media = { ...localMedia, external_ids: [{ namespace: "tmdb", value: "42" }] };
    const callWS = vi.fn(async (message: Record<string, unknown>) => {
      if (message.type === "cinetrack/v1/metadata/search") {
        return { metadata: { items: [metadataSummary], page: 1, total_pages: 1 } };
      }
      if (message.type === "cinetrack/v1/watchlist") return { items: [film] };
      if (message.type === "cinetrack/v1/requests") {
        return { items: [{ media: film, request: { provider: "jellyseerr", status: "pending" } }] };
      }
      if (message.type === "cinetrack/v1/jellyseerr/status") {
        return { status: { configured: true, local_request_status: "unknown", library_status: "not_found", request_status: null } };
      }
      return responseFor(message);
    });
    const panel = await mount(makeHass(callWS));
    const tile = await searchResult(panel);
    expect(tile.shadowRoot?.querySelector(".watchlist.marked")).not.toBeNull();
    expect(tile.shadowRoot?.querySelector(".request")?.getAttribute("title")).toContain("Last CineTrack request: pending");
    expect(tile.shadowRoot?.querySelector(".poster.glow-request")).not.toBeNull();
    tile.shadowRoot!.querySelector(".search-card")!.dispatchEvent(new Event("pointerenter"));
    await settled(panel);
    await tile.updateComplete;
    expect(tile.shadowRoot?.querySelector(".request")?.getAttribute("title")).toContain("unknown");
    expect(tile.shadowRoot?.querySelector(".request.uncertain")).not.toBeNull();
    expect(tile.shadowRoot?.querySelector(".poster.glow-watchlist")).not.toBeNull();
    tile.inWatchlist = false;
    await tile.updateComplete;
    expect(tile.shadowRoot?.querySelector(".poster.tracked")).toBeNull();
  });

  it("hides request and log actions only for titles with a known future release date", async () => {
    const today = dateTimeLocal(new Date().toISOString()).slice(0, 10);
    const items = [
      { ...metadataSummary, release_date: "2099-12-31" },
      { ...metadataSummary, reference: { ...metadataSummary.reference, external_id: { namespace: "tmdb", value: "43" } }, release_date: today },
      { ...metadataSummary, reference: { ...metadataSummary.reference, external_id: { namespace: "tmdb", value: "44" } }, release_date: null },
    ];
    const callWS = vi.fn(async (message: Record<string, unknown>) =>
      message.type === "cinetrack/v1/metadata/search"
        ? { metadata: { items, page: 1, total_pages: 1 } }
        : responseFor(message));
    const panel = await mount(makeHass(callWS));
    await searchResult(panel);
    const tiles = Array.from(panel.shadowRoot!.querySelectorAll<CineTrackMediaTile>(".discover-grid cinetrack-media-tile"));
    await Promise.all(tiles.map((tile) => tile.updateComplete));
    expect(tiles[0].shadowRoot?.querySelector(".watchlist")).not.toBeNull();
    expect(tiles[0].shadowRoot?.querySelector(".request")).toBeNull();
    expect(tiles[0].shadowRoot?.querySelector(".log")).toBeNull();
    for (const tile of tiles.slice(1)) {
      expect(tile.shadowRoot?.querySelector(".request")).not.toBeNull();
      expect(tile.shadowRoot?.querySelector(".log")).not.toBeNull();
    }
  });

  it("preloads popular movies and TV shows on Discover", async () => {
    const callWS = vi.fn(async (message: Record<string, unknown>) => {
      if (message.type === "cinetrack/v1/metadata/discover") {
        return {
          metadata: {
            items: [{
              ...metadataSummary,
              title: message.media_type === "tv" ? "Recommended series" : "Recommended movie",
              reference: {
                media_type: message.media_type,
                external_id: { namespace: "tmdb", value: message.media_type === "tv" ? "50" : "49" },
              },
            }],
            page: 1,
            total_pages: 1,
          },
        };
      }
      return responseFor(message);
    });
    const panel = await mount(makeHass(callWS));
    click(panel, "Discover");
    await settled(panel);
    expect(callWS).toHaveBeenCalledWith(expect.objectContaining({
      type: "cinetrack/v1/metadata/discover",
      media_type: "movie",
    }));
    expect(panel.shadowRoot?.textContent).toContain("Recommended movies");
    expect(panel.shadowRoot?.textContent).toContain("Recommended movie");
    panel.shadowRoot!.querySelectorAll<HTMLButtonElement>(".search-type button")[1].click();
    await settled(panel);
    await vi.waitFor(() => {
      expect(panel.shadowRoot?.querySelector("cinetrack-media-tile")).not.toBeNull();
    });
    expect(callWS).toHaveBeenCalledWith(expect.objectContaining({
      type: "cinetrack/v1/metadata/discover",
      media_type: "tv",
    }));
    expect(panel.shadowRoot?.textContent).toContain("Recommended TV shows");
    const tile = panel.shadowRoot!.querySelector<CineTrackMediaTile>("cinetrack-media-tile")!;
    await tile.updateComplete;
    expect(tile.media?.title).toBe("Recommended series");
  });

  it("debounces typing, searches on type switch, and clears results immediately", async () => {
    const callWS = vi.fn(async (message: Record<string, unknown>) =>
      message.type === "cinetrack/v1/metadata/search"
        ? { metadata: { items: [metadataSummary], page: 1, total_pages: 1 } }
        : responseFor(message));
    const panel = await mount(makeHass(callWS));
    click(panel, "Discover");
    await settled(panel);
    vi.useFakeTimers();
    const input = panel.shadowRoot!.querySelector<HTMLInputElement>("#discover-search")!;
    input.value = "A";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await vi.advanceTimersByTimeAsync(250);
    input.value = "A film";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await vi.advanceTimersByTimeAsync(349);
    expect(callWS.mock.calls.filter(([message]) => message.type === "cinetrack/v1/metadata/search")).toHaveLength(0);
    await vi.advanceTimersByTimeAsync(1);
    expect(callWS).toHaveBeenCalledWith(expect.objectContaining({ type: "cinetrack/v1/metadata/search", query: "A film", media_type: "movie" }));
    panel.shadowRoot!.querySelectorAll<HTMLButtonElement>(".search-type button")[1].click();
    await panel.updateComplete;
    expect(callWS).toHaveBeenCalledWith(expect.objectContaining({ type: "cinetrack/v1/metadata/search", query: "A film", media_type: "tv" }));
    panel.shadowRoot!.querySelector<HTMLButtonElement>('button[aria-label="Clear search"]')!.click();
    await panel.updateComplete;
    expect(input.value).toBe("");
    expect(panel.shadowRoot?.querySelector(".discover-grid")).toBeNull();
    await vi.advanceTimersByTimeAsync(500);
    expect(callWS.mock.calls.filter(([message]) => message.type === "cinetrack/v1/metadata/search")).toHaveLength(2);
  });

  it("ignores an older search response after a newer query or clearing the input", async () => {
    let resolveOld!: (value: unknown) => void;
    const old = new Promise((resolve) => { resolveOld = resolve; });
    const callWS = vi.fn(async (message: Record<string, unknown>) => {
      if (message.type === "cinetrack/v1/metadata/search") {
        if (message.query === "old") return old;
        return { metadata: { items: [{ ...metadataSummary, title: "New result" }], page: 1, total_pages: 1 } };
      }
      return responseFor(message);
    });
    const panel = await mount(makeHass(callWS));
    click(panel, "Discover");
    await settled(panel);
    vi.useFakeTimers();
    const input = panel.shadowRoot!.querySelector<HTMLInputElement>("#discover-search")!;
    input.value = "old";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await vi.advanceTimersByTimeAsync(350);
    input.value = "new";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await vi.advanceTimersByTimeAsync(350);
    await panel.updateComplete;
    resolveOld({ metadata: { items: [{ ...metadataSummary, title: "Old result" }], page: 1, total_pages: 1 } });
    await Promise.resolve();
    await panel.updateComplete;
    const tile = panel.shadowRoot!.querySelector<CineTrackMediaTile>("cinetrack-media-tile")!;
    await tile.updateComplete;
    expect(tile.media?.title).toBe("New result");
    panel.shadowRoot!.querySelector<HTMLButtonElement>('button[aria-label="Clear search"]')!.click();
    await panel.updateComplete;
    expect(panel.shadowRoot?.querySelector(".discover-grid")).toBeNull();
  });

  it("does not restore results when an in-flight search finishes after clearing", async () => {
    let resolveSearch!: (value: unknown) => void;
    const search = new Promise((resolve) => { resolveSearch = resolve; });
    const callWS = vi.fn(async (message: Record<string, unknown>) =>
      message.type === "cinetrack/v1/metadata/search" ? search : responseFor(message));
    const panel = await mount(makeHass(callWS));
    click(panel, "Discover");
    await settled(panel);
    vi.useFakeTimers();
    const input = panel.shadowRoot!.querySelector<HTMLInputElement>("#discover-search")!;
    input.value = "film";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await vi.advanceTimersByTimeAsync(350);
    await panel.updateComplete;
    panel.shadowRoot!.querySelector<HTMLButtonElement>('button[aria-label="Clear search"]')!.click();
    resolveSearch({ metadata: { items: [metadataSummary], page: 1, total_pages: 1 } });
    await Promise.resolve();
    await panel.updateComplete;
    expect(panel.shadowRoot?.querySelector(".discover-grid")).toBeNull();
    expect(panel.shadowRoot?.textContent).not.toContain("A film");
  });

  it("handles unconfigured Jellyseerr and preserves unknown request outcomes", async () => {
    let configured = false;
    const callWS = vi.fn(async (message: Record<string, unknown>) => {
      if (message.type === "cinetrack/v1/metadata/search") {
        return { metadata: { items: [metadataSummary], page: 1, total_pages: 1 } };
      }
      if (message.type === "cinetrack/v1/jellyseerr/status") return { status: { configured } };
      return responseFor(message);
    });
    const panel = await mount(makeHass(callWS));
    let tile = await searchResult(panel);
    tile.shadowRoot!.querySelector<HTMLButtonElement>(".request")!.click();
    await settled(panel);
    expect(panel.shadowRoot?.textContent).toContain("Jellyseerr is not configured");
    expect(callWS.mock.calls.some(([message]) => message.type === "cinetrack/v1/request/create")).toBe(false);
    configured = true;
    tile = panel.shadowRoot!.querySelector<CineTrackMediaTile>("cinetrack-media-tile")!;
    await tile.updateComplete;
    tile.shadowRoot!.querySelector<HTMLButtonElement>(".request")!.click();
    await settled(panel);
    expect(callWS.mock.calls.filter(([message]) => message.type === "cinetrack/v1/request/create")).toHaveLength(1);
    expect(panel.shadowRoot?.textContent).toContain("request outcome is unknown");
  });

  it("records a viewing and updates the chosen personal rating before offering Letterboxd", async () => {
    const callWS = vi.fn(async (message: Record<string, unknown>) => {
      if (message.type === "cinetrack/v1/metadata/search") {
        return { metadata: { items: [metadataSummary], page: 1, total_pages: 1 } };
      }
      if (message.type === "cinetrack/v1/details") {
        return { ...localDetails, revision: 2, rating: { profile_id: "profile", media_id: "local-id", value: 4, updated_at: "" } };
      }
      if (message.type === "cinetrack/v1/viewing/record") return { revision: 3, changed: true, value: {} };
      return responseFor(message);
    });
    const panel = await mount(makeHass(callWS));
    const tile = await searchResult(panel);
    tile.shadowRoot!.querySelector<HTMLButtonElement>(".log")!.click();
    await panel.updateComplete;
    const dialog = panel.shadowRoot!.querySelector<CineTrackQuickLog>("cinetrack-quick-log")!;
    await dialog.updateComplete;
    const date = dialog.shadowRoot!.querySelector<HTMLInputElement>('[name="watched_at"]')!;
    date.value = "2026-03-05T20:30";
    dialog.shadowRoot!.querySelector<CineTrackCineScore>("cinetrack-cine-score")!.value = 8.5;
    dialog.shadowRoot!.querySelector<HTMLFormElement>("form")!.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    );
    await settled(panel);
    await dialog.updateComplete;
    expect(callWS).toHaveBeenCalledWith(expect.objectContaining({
      type: "cinetrack/v1/viewing/record", media_id: "local-id", expected_revision: 2,
      watched_at: new Date("2026-03-05T20:30").toISOString(),
    }));
    expect(callWS).toHaveBeenCalledWith(expect.objectContaining({
      type: "cinetrack/v1/rating/update", media_id: "local-id", expected_revision: 3, value: 8.5,
    }));
    expect(dialog.shadowRoot?.textContent).toContain("Viewing and personal rating saved");
    expect(dialog.shadowRoot?.textContent).toContain("complete the diary entry there");
    expect(dialog.shadowRoot?.querySelector('a[href^="https://letterboxd.com/search/"]')).not.toBeNull();
  });

  it("does not offer a retry after an uncertain viewing or imply a failed rating lost the viewing", async () => {
    let failViewing = true;
    const callWS = vi.fn(async (message: Record<string, unknown>) => {
      if (message.type === "cinetrack/v1/metadata/search") {
        return { metadata: { items: [metadataSummary], page: 1, total_pages: 1 } };
      }
      if (message.type === "cinetrack/v1/viewing/record") {
        if (failViewing) throw new Error("timeout");
        return { revision: 3, changed: true, value: {} };
      }
      if (message.type === "cinetrack/v1/rating/set") throw new Error("timeout");
      return responseFor(message);
    });
    const panel = await mount(makeHass(callWS));
    const tile = await searchResult(panel);
    tile.shadowRoot!.querySelector<HTMLButtonElement>(".log")!.click();
    await panel.updateComplete;
    let dialog = panel.shadowRoot!.querySelector<CineTrackQuickLog>("cinetrack-quick-log")!;
    await dialog.updateComplete;
    dialog.shadowRoot!.querySelector<HTMLFormElement>("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    await settled(panel);
    await dialog.updateComplete;
    expect(dialog.shadowRoot?.textContent).toContain("Check History before trying again");
    expect(dialog.shadowRoot?.querySelector("form")).toBeNull();
    dialog.shadowRoot!.querySelector<HTMLButtonElement>("button")!.click();
    await panel.updateComplete;
    failViewing = false;
    tile.shadowRoot!.querySelector<HTMLButtonElement>(".log")!.click();
    await panel.updateComplete;
    dialog = panel.shadowRoot!.querySelector<CineTrackQuickLog>("cinetrack-quick-log")!;
    await dialog.updateComplete;
    dialog.shadowRoot!.querySelector<CineTrackCineScore>("cinetrack-cine-score")!.value = 8;
    dialog.shadowRoot!.querySelector<HTMLFormElement>("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    await settled(panel);
    await dialog.updateComplete;
    expect(dialog.shadowRoot?.textContent).toContain("viewing was saved, but the rating could not be confirmed");
    expect(dialog.shadowRoot?.querySelector("form")).toBeNull();
  });

  it("logs TV episodes without a rating or Letterboxd prompt and prevents duplicate submissions", async () => {
    let finishViewing!: () => void;
    const pending = new Promise<void>((resolve) => { finishViewing = resolve; });
    const show = {
      ...metadataSummary,
      reference: { media_type: "tv" as const, external_id: { namespace: "tmdb", value: "43" } },
      title: "A series",
    };
    const callWS = vi.fn(async (message: Record<string, unknown>) => {
      if (message.type === "cinetrack/v1/metadata/search") {
        return { metadata: { items: [show], page: 1, total_pages: 1 } };
      }
      if (message.type === "cinetrack/v1/viewing/record") {
        await pending;
        return { revision: 3, changed: true, value: {} };
      }
      return responseFor(message);
    });
    const panel = await mount(makeHass(callWS));
    const tile = await searchResult(panel);
    tile.shadowRoot!.querySelector<HTMLButtonElement>(".log")!.click();
    await settled(panel);
    const dialog = panel.shadowRoot!.querySelector<CineTrackQuickLog>("cinetrack-quick-log")!;
    await dialog.updateComplete;
    expect(dialog.shadowRoot!.querySelector<HTMLInputElement>('[name="season"]')!.value).toBe("1");
    expect(dialog.shadowRoot!.querySelector<HTMLInputElement>('[name="episode"]')!.value).toBe("1");
    dialog.shadowRoot!.querySelector<HTMLInputElement>('[name="season"]')!.value = "2";
    dialog.shadowRoot!.querySelector<HTMLInputElement>('[name="episode"]')!.value = "3";
    const form = dialog.shadowRoot!.querySelector<HTMLFormElement>("form")!;
    form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    await settled(panel);
    expect(callWS.mock.calls.filter(([message]) => message.type === "cinetrack/v1/viewing/record")).toHaveLength(1);
    expect(callWS).toHaveBeenCalledWith(expect.objectContaining({
      type: "cinetrack/v1/viewing/record", season: 2, episode: 3,
    }));
    finishViewing();
    await settled(panel);
    await dialog.updateComplete;
    expect(dialog.shadowRoot?.textContent).toContain("Viewing saved");
    expect(dialog.shadowRoot?.textContent).not.toContain("Letterboxd");
    expect(callWS.mock.calls.some(([message]) => String(message.type).includes("rating/"))).toBe(false);
  });

  it("suggests the episode after the latest watched episode in both logging forms", async () => {
    const show = {
      ...metadataSummary,
      reference: { media_type: "tv" as const, external_id: { namespace: "tmdb", value: "43" } },
      title: "A series",
    };
    const series: Media = { ...localMedia, media_type: "tv", title: "A series" };
    const viewing = (id: string, watched_at: string, season: number | null, episode: number | null) => ({
      id, profile_id: "profile", media_id: "local-id", watched_at,
      created_at: watched_at, updated_at: watched_at, notes: null, season, episode,
    });
    const viewings = [
      viewing("older", "2025-01-01T00:00:00Z", 5, 9),
      viewing("latest", "2025-02-01T00:00:00Z", 2, 3),
      viewing("whole", "2025-03-01T00:00:00Z", null, null),
    ];
    const callWS = vi.fn(async (message: Record<string, unknown>) => {
      if (message.type === "cinetrack/v1/metadata/search") return { metadata: { items: [show], page: 1, total_pages: 1 } };
      if (message.type === "cinetrack/v1/media/lookup") return { revision: 1, media: series };
      if (message.type === "cinetrack/v1/details") return { ...localDetails, media: series, viewings, revision: 1 };
      if (message.type === "cinetrack/v1/metadata/details") return {
        metadata: { ...metadataDetails, seasons: [
          { season_number: 2, episode_count: 3 },
          { season_number: 3, episode_count: 10 },
        ] },
      };
      return responseFor(message);
    });
    const panel = await mount(makeHass(callWS));
    const tile = await searchResult(panel);
    tile.shadowRoot!.querySelector<HTMLButtonElement>(".log")!.click();
    await settled(panel);
    const dialog = panel.shadowRoot!.querySelector<CineTrackQuickLog>("cinetrack-quick-log")!;
    await dialog.updateComplete;
    expect(dialog.shadowRoot!.querySelector<HTMLInputElement>('[name="season"]')!.value).toBe("3");
    expect(dialog.shadowRoot!.querySelector<HTMLInputElement>('[name="episode"]')!.value).toBe("1");

    const detail = document.createElement("cinetrack-media-detail") as CineTrackMediaDetail;
    detail.media = { media_type: "tv", title: "A series" };
    detail.local = { ...localDetails, revision: 1, media: series, viewings };
    detail.metadata = { ...metadataDetails, seasons: [
      { season_number: 2, episode_count: 3 },
      { season_number: 3, episode_count: 10 },
    ] };
    document.body.append(detail);
    await detail.updateComplete;
    const form = detail.shadowRoot!.querySelector<HTMLInputElement>('[name="watched_at"]')!.closest("form")!;
    expect(form.querySelector<HTMLInputElement>('[name="season"]')!.value).toBe("3");
    expect(form.querySelector<HTMLInputElement>('[name="episode"]')!.value).toBe("1");
    detail.metadata = { ...metadataDetails, seasons: [{ season_number: 2, episode_count: 3 }] };
    await detail.updateComplete;
    expect(form.querySelector<HTMLInputElement>('[name="season"]')!.value).toBe("2");
    expect(form.querySelector<HTMLInputElement>('[name="episode"]')!.value).toBe("4");
    detail.remove();
  });

  it("does not suggest a first episode when quick-log history cannot be loaded", async () => {
    const show = {
      ...metadataSummary,
      reference: { media_type: "tv" as const, external_id: { namespace: "tmdb", value: "43" } },
      title: "A series",
    };
    const callWS = vi.fn(async (message: Record<string, unknown>) => {
      if (message.type === "cinetrack/v1/metadata/search") return { metadata: { items: [show], page: 1, total_pages: 1 } };
      if (message.type === "cinetrack/v1/media/lookup") throw new Error("offline");
      return responseFor(message);
    });
    const panel = await mount(makeHass(callWS));
    const tile = await searchResult(panel);
    tile.shadowRoot!.querySelector<HTMLButtonElement>(".log")!.click();
    await settled(panel);
    expect(panel.shadowRoot!.querySelector("cinetrack-quick-log")).toBeNull();
    expect(panel.shadowRoot!.textContent).toContain("Could not prepare this title for logging");
  });

  it("allows logging with a warning when season metadata is unavailable", async () => {
    const show = {
      ...metadataSummary,
      reference: { media_type: "tv" as const, external_id: { namespace: "tmdb", value: "43" } },
      title: "A series",
    };
    const series: Media = { ...localMedia, media_type: "tv", title: "A series" };
    const watched = {
      id: "v1", profile_id: "profile", media_id: "local-id",
      watched_at: "2025-01-01T00:00:00Z", created_at: "2025-01-01T00:00:00Z",
      updated_at: "2025-01-01T00:00:00Z", notes: null, season: 1, episode: 7,
    };
    const callWS = vi.fn(async (message: Record<string, unknown>) => {
      if (message.type === "cinetrack/v1/metadata/search") return { metadata: { items: [show], page: 1, total_pages: 1 } };
      if (message.type === "cinetrack/v1/media/lookup") return { revision: 1, media: series };
      if (message.type === "cinetrack/v1/details") return { ...localDetails, media: series, viewings: [watched], revision: 1 };
      if (message.type === "cinetrack/v1/metadata/details") throw new Error("offline");
      return responseFor(message);
    });
    const panel = await mount(makeHass(callWS));
    const tile = await searchResult(panel);
    tile.shadowRoot!.querySelector<HTMLButtonElement>(".log")!.click();
    await settled(panel);
    const dialog = panel.shadowRoot!.querySelector<CineTrackQuickLog>("cinetrack-quick-log")!;
    await dialog.updateComplete;
    expect(dialog.shadowRoot!.querySelector<HTMLInputElement>('[name="season"]')!.value).toBe("1");
    expect(dialog.shadowRoot!.querySelector<HTMLInputElement>('[name="episode"]')!.value).toBe("8");
    expect(dialog.shadowRoot!.textContent).toContain("TMDB details are unavailable");
  });

  it("groups provider icons by subscription, free, rental, and purchase offers", async () => {
    const detail = document.createElement("cinetrack-media-detail") as CineTrackMediaDetail;
    detail.media = { media_type: "movie", title: "Film", external_id: "42" };
    detail.availabilityState = "ready";
    detail.availability = {
      region: "NL", fetched_at: new Date().toISOString(), link: null,
      providers: [
        { provider_id: 1, name: "Mine", logo_path: "/mine.png", categories: ["subscription", "rent"], included_in_subscription: true },
        { provider_id: 2, name: "Other", logo_path: null, categories: ["subscription"], included_in_subscription: false },
        { provider_id: 3, name: "Ads", logo_path: null, categories: ["free_with_ads"], included_in_subscription: false },
        { provider_id: 4, name: "Shop", logo_path: null, categories: ["buy"], included_in_subscription: false },
      ],
    };
    document.body.append(detail);
    await detail.updateComplete;
    const root = detail.shadowRoot!;
    const group = (name: string) => root.querySelector(`[aria-label="${name}"]`);
    const mine = group("Included in your subscriptions");
    const image = mine?.querySelector<HTMLImageElement>("img");
    expect(image?.alt).toBe("Mine");
    expect(group("Other subscriptions")?.textContent).toContain("Other");
    expect(group("Free with ads")?.textContent).toContain("Ads");
    expect(group("Rent")?.textContent).toContain("Mine");
    expect(group("Buy")?.textContent).toContain("Shop");
    expect(group("Free")).toBeNull();
    expect(root.textContent).not.toContain("Available through a configured subscription.");
    image?.dispatchEvent(new Event("error"));
    expect(image?.hidden).toBe(true);
    expect(image?.nextElementSibling?.hasAttribute("hidden")).toBe(false);
    image?.dispatchEvent(new Event("load"));
    expect(image?.hidden).toBe(false);
    expect(image?.nextElementSibling?.hasAttribute("hidden")).toBe(true);
  });

  it("uses Home Assistant preferences for detail timestamps and diary dates", async () => {
    const detail = document.createElement("cinetrack-media-detail") as CineTrackMediaDetail;
    const hass: Hass = {
      ...makeHass(),
      locale: { language: "en-US", date_format: "DMY", time_format: "24", time_zone: "server" },
      config: { time_zone: "America/New_York" },
    };
    const watched = {
      id: "v1", profile_id: "profile", media_id: "local-id",
      watched_at: "2025-01-02T01:04:00Z", created_at: "2025-01-01T00:00:00Z",
      updated_at: "2025-01-02T01:04:00Z", notes: null, season: null, episode: null,
    };
    detail.hass = hass;
    detail.media = { media_type: "movie", title: "Film" };
    detail.local = { ...localDetails, revision: 1, viewings: [watched, { ...watched, id: "v2", diary_date: "2025-01-02" }] };
    detail.availabilityState = "ready";
    detail.availability = { region: "NL", fetched_at: "2025-01-02T01:04:00Z", link: null, providers: [] };
    document.body.append(detail);
    await detail.updateComplete;
    expect(detail.shadowRoot?.querySelector(".availability-status[role=status]")?.textContent).toContain("1/1/2025, 20:04");
    const viewings = detail.shadowRoot!.querySelectorAll(".viewing");
    expect(viewings[0].textContent).toContain("1/1/2025, 20:04");
    expect(viewings[1].textContent).toContain("Letterboxd diary date 2/1/2025 · Updated viewing: 1/1/2025, 20:04");
    detail.hass = { ...hass, locale: { ...hass.locale!, date_format: "YMD", time_format: "12" } };
    await detail.updateComplete;
    expect(detail.shadowRoot?.querySelector(".availability-status[role=status]")?.textContent).toContain("2025/1/1, 8:04 PM");
    detail.availability = { ...detail.availability, fetched_at: "invalid" };
    await detail.updateComplete;
    expect(detail.shadowRoot?.querySelector(".availability-status[role=status]")?.textContent).toContain("Last checked Unknown");
    detail.remove();
  });

  it("formats upcoming release dates using Home Assistant preferences", async () => {
    const tile = document.createElement("cinetrack-media-tile") as CineTrackMediaTile;
    tile.hass = {
      ...makeHass(),
      locale: { language: "en-US", date_format: "DMY", time_format: "24", time_zone: "server" },
      config: { time_zone: "America/New_York" },
    };
    tile.media = { media_type: "movie", title: "Future", release_date: "2099-12-03" };
    tile.quickActions = true;
    tile.upcoming = true;
    document.body.append(tile);
    await tile.updateComplete;
    expect(tile.shadowRoot?.querySelector(".overlay")?.textContent).toContain("Releases 3/12/2099");
    tile.remove();
  });

  it("explains unmatched and stale subscription offers without implying unavailability", async () => {
    const detail = document.createElement("cinetrack-media-detail") as CineTrackMediaDetail;
    const availability: AvailabilityDetails = {
      region: "NL", fetched_at: new Date().toISOString(), link: null,
      providers: [{ provider_id: 1, name: "Other", logo_path: null, categories: ["subscription"], included_in_subscription: false }],
    };
    detail.media = { media_type: "movie", title: "Film", external_id: "42" };
    detail.availabilityState = "ready";
    detail.availability = availability;
    document.body.append(detail);
    await detail.updateComplete;
    expect(detail.shadowRoot?.textContent).toContain("Subscription services are available, but none match your subscriptions.");
    expect(detail.shadowRoot?.querySelector('[aria-label="Included in your subscriptions"]')).toBeNull();
    expect(detail.shadowRoot?.querySelector('[aria-label="Other subscriptions"]')?.textContent).toContain("Other");

    detail.availability = {
      ...availability, fetched_at: "2020-01-01T00:00:00Z",
      providers: [{ ...availability.providers[0], included_in_subscription: true }],
    };
    await detail.updateComplete;
    expect(detail.shadowRoot?.textContent).toContain("may be out of date");
    expect(detail.shadowRoot?.querySelector('[aria-label="Included in your subscriptions (last checked)"]')).not.toBeNull();
  });

  it("uses the selected TV type when searching TMDB", async () => {
    const show = {
      ...metadataSummary,
      reference: { media_type: "tv" as const, external_id: { namespace: "tmdb", value: "43" } },
      title: "A series",
    };
    const callWS = vi.fn(async (message: Record<string, unknown>) => {
      if (message.type === "cinetrack/v1/metadata/search") {
        return { metadata: { items: [show], page: 1, total_pages: 1 } };
      }
      return responseFor(message);
    });
    const panel = await mount(makeHass(callWS));
    click(panel, "Discover");
    await settled(panel);
    panel.shadowRoot?.querySelectorAll<HTMLButtonElement>(".search-type button")[1]?.click();
    const input = panel.shadowRoot?.querySelector<HTMLInputElement>('input[type="search"]');
    input!.value = "A series";
    input!.dispatchEvent(new Event("input", { bubbles: true }));
    panel.shadowRoot?.querySelector<HTMLFormElement>("form.search-form")?.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    );
    await settled(panel);
    expect(callWS).toHaveBeenCalledWith(expect.objectContaining({
      type: "cinetrack/v1/metadata/search",
      media_type: "tv",
      query: "A series",
    }));
    const result = panel.shadowRoot?.querySelector<CineTrackMediaTile>("cinetrack-media-tile");
    await result?.updateComplete;
    expect(result?.media?.media_type).toBe("tv");
    expect(result?.shadowRoot?.textContent).toContain("2025");
    result?.shadowRoot?.querySelector<HTMLButtonElement>("button")?.click();
    await settled(panel);
    expect(callWS).toHaveBeenCalledWith(expect.objectContaining({
      type: "cinetrack/v1/media/lookup", media_type: "tv", external_id: "43",
    }));
    expect(panel.shadowRoot?.querySelector("cinetrack-media-detail")).not.toBeNull();
  });

  it("opens recommendations using their nested provider reference", async () => {
    const recommended = {
      ...metadataSummary,
      reference: { media_type: "tv" as const, external_id: { namespace: "tmdb", value: "43" } },
      title: "Recommended show",
    };
    const callWS = vi.fn(async (message: Record<string, unknown>) => {
      if (message.type === "cinetrack/v1/metadata/search") {
        return { metadata: { items: [metadataSummary], page: 1, total_pages: 1 } };
      }
      if (message.type === "cinetrack/v1/metadata/details") {
        return { metadata: { ...metadataDetails, recommendations: [recommended] } };
      }
      return responseFor(message);
    });
    const panel = await mount(makeHass(callWS));
    click(panel, "Discover");
    await settled(panel);
    const input = panel.shadowRoot!.querySelector<HTMLInputElement>('input[type="search"]')!;
    input.value = "A film";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    panel.shadowRoot!.querySelector<HTMLFormElement>("form.search-form")!.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    );
    await settled(panel);
    const result = panel.shadowRoot!.querySelector<CineTrackMediaTile>("cinetrack-media-tile")!;
    await result.updateComplete;
    result.shadowRoot!.querySelector<HTMLButtonElement>("button")!.click();
    await settled(panel);
    const detail = panel.shadowRoot!.querySelector<CineTrackMediaDetail>("cinetrack-media-detail")!;
    await detail.updateComplete;
    const tile = detail.shadowRoot!.querySelector<CineTrackMediaTile>(".recommendations cinetrack-media-tile")!;
    await tile.updateComplete;
    expect(tile.shadowRoot?.textContent).toContain("TV show");
    tile.shadowRoot!.querySelector<HTMLButtonElement>("button")!.click();
    await settled(panel);
    expect(callWS).toHaveBeenCalledWith(expect.objectContaining({
      type: "cinetrack/v1/media/lookup", media_type: "tv", external_id: "43",
    }));
    expect(callWS.mock.calls.filter(([message]) => message.type === "cinetrack/v1/media/lookup")).toHaveLength(2);
  });

  it.each(["movie", "tv"] as const)("logs a recommended %s without adding it to a collection", async (mediaType) => {
    const recommended = {
      ...metadataSummary,
      reference: { media_type: mediaType, external_id: { namespace: "tmdb", value: "43" } },
      title: "Recommended title",
    };
    const savedMedia: Media = {
      id: "recommended-id", media_type: mediaType, title: recommended.title,
      external_ids: [recommended.reference.external_id],
    };
    let created = false;
    let recorded = false;
    const callWS = vi.fn(async (message: Record<string, unknown>) => {
      if (message.type === "cinetrack/v1/metadata/search") {
        return { metadata: { items: [metadataSummary], page: 1, total_pages: 1 } };
      }
      if (message.type === "cinetrack/v1/metadata/details") {
        return { metadata: { ...metadataDetails, recommendations: [recommended] } };
      }
      if (message.type === "cinetrack/v1/media/lookup" && message.external_id === "43") {
        return { revision: created ? 2 : 1, media: created ? savedMedia : null };
      }
      if (message.type === "cinetrack/v1/media/create") {
        created = true;
        return { revision: 2, changed: true, value: savedMedia };
      }
      if (message.type === "cinetrack/v1/viewing/record") {
        recorded = true;
        return { revision: 3, changed: true, value: {} };
      }
      if (message.type === "cinetrack/v1/details") {
        return {
          ...localDetails, media: savedMedia, revision: recorded ? 3 : 2,
          viewings: recorded ? [{ id: "viewing-id", watched_at: "2026-03-05T20:30:00Z", created_at: "", updated_at: "", season: null, episode: null }] : [],
        };
      }
      return responseFor(message);
    });
    const panel = await mount(makeHass(callWS));
    const result = await searchResult(panel);
    result.shadowRoot!.querySelector<HTMLButtonElement>(".open-card")!.click();
    await settled(panel);
    let detail = panel.shadowRoot!.querySelector<CineTrackMediaDetail>("cinetrack-media-detail")!;
    await detail.updateComplete;
    const tile = detail.shadowRoot!.querySelector<CineTrackMediaTile>(".recommendations cinetrack-media-tile")!;
    await tile.updateComplete;
    tile.shadowRoot!.querySelector<HTMLButtonElement>("button")!.click();
    await settled(panel);
    detail = panel.shadowRoot!.querySelector<CineTrackMediaDetail>("cinetrack-media-detail")!;
    await detail.updateComplete;
    const date = detail.shadowRoot!.querySelector<HTMLInputElement>('input[name="watched_at"]');
    expect(date).not.toBeNull();
    date!.value = "2026-03-05T20:30";
    date!.closest("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    await settled(panel);
    expect(callWS).toHaveBeenCalledWith(expect.objectContaining({
      type: "cinetrack/v1/media/create", expected_revision: 1,
      title: recommended.title, media_type: mediaType, external_ids: [recommended.reference.external_id],
    }));
    expect(callWS).toHaveBeenCalledWith(expect.objectContaining({
      type: "cinetrack/v1/viewing/record", media_id: "recommended-id", expected_revision: 2,
      watched_at: new Date("2026-03-05T20:30").toISOString(),
      ...(mediaType === "tv" ? { season: 1, episode: 1 } : {}),
    }));
    expect(callWS.mock.calls.some(([message]) =>
      message.type === "cinetrack/v1/library/add" || message.type === "cinetrack/v1/watchlist/add",
    )).toBe(false);
    detail = panel.shadowRoot!.querySelector<CineTrackMediaDetail>("cinetrack-media-detail")!;
    await detail.updateComplete;
    expect(detail.shadowRoot?.textContent).toContain("My personal rating");
    expect(detail.shadowRoot?.textContent).not.toContain("Not in your library");
    expect(detail.shadowRoot?.textContent).not.toContain("Not on your watchlist");
    expect(detail.shadowRoot?.textContent).toContain("Viewing history");
    expect(detail.shadowRoot?.textContent).not.toContain("No viewings recorded.");
  });

  it("checks availability automatically and shows only matching subscriptions", async () => {
    const film: Media = {
      ...localMedia,
      external_ids: [{ namespace: "tmdb", value: "42" }],
    };
    const callWS = vi.fn(async (message: Record<string, unknown>) => {
      if (message.type === "cinetrack/v1/library") return { items: [film] };
      return responseFor(message);
    });
    const panel = await mount(makeHass(callWS));
    click(panel, "Where to Watch");
    await settled(panel);
    expect(callWS).toHaveBeenCalledWith(expect.objectContaining({
      type: "cinetrack/v1/metadata/availability",
      config_entry_id: "entry",
      media_type: "movie",
      external_id: "42",
      refresh: false,
    }));
    expect(panel.shadowRoot?.textContent).toContain("Available through your subscription");
    expect(panel.shadowRoot?.querySelector(".provider-list")?.textContent).toContain("Stream");
    expect(panel.shadowRoot?.querySelector(".provider-list")?.textContent).not.toContain("Other subscription");
    expect(panel.shadowRoot?.querySelector(".provider-list")?.textContent).not.toContain("Free channel");
    expect(panel.shadowRoot?.querySelector(".provider-list")?.textContent).not.toContain("Store");

    const filter = panel.shadowRoot?.querySelector<HTMLSelectElement>(".toolbar select");
    filter!.value = "my-subscriptions";
    filter!.dispatchEvent(new Event("change", { bubbles: true }));
    await settled(panel);
    expect(panel.shadowRoot?.querySelector(".availability-card")).not.toBeNull();
    filter!.value = "no-matching";
    filter!.dispatchEvent(new Event("change", { bubbles: true }));
    await settled(panel);
    expect(panel.shadowRoot?.querySelector(".availability-card")).toBeNull();
  });

  it("uses only collections and active requests and distinguishes server and request states", async () => {
    const film: Media = { ...localMedia, external_ids: [{ namespace: "tmdb", value: "42" }] };
    const show: Media = { id: "show", title: "Series", media_type: "tv", external_ids: [{ namespace: "tmdb", value: "43" }] };
    const requested: Media = { id: "requested", title: "Requested", media_type: "movie", external_ids: [{ namespace: "tmdb", value: "44" }] };
    const orphan: Media = { id: "orphan", title: "Deleted request", media_type: "movie", external_ids: [{ namespace: "tmdb", value: "45" }] };
    const declined: Media = { id: "declined", title: "Declined", media_type: "movie", external_ids: [{ namespace: "tmdb", value: "46" }] };
    let active = true;
    let failed = true;
    const callWS = vi.fn(async (message: Record<string, unknown>) => {
      if (message.type === "cinetrack/v1/library") return { items: [film] };
      if (message.type === "cinetrack/v1/watchlist") return { items: [film, show] };
      if (message.type === "cinetrack/v1/media/list") return { items: [film, show, requested, orphan, declined] };
      if (message.type === "cinetrack/v1/requests") return { items: [
        ...(active ? [{ media: requested, request: { id: "request-id", status: "pending" } }] : []),
        { media: declined, request: { id: "declined-id", status: "declined" } },
      ] };
      if (message.type === "cinetrack/v1/metadata/availability" && message.external_id === "43" && failed) {
        throw new Error("TMDB unavailable");
      }
      if (message.type === "cinetrack/v1/metadata/availability" && message.external_id === "44") {
        return { availability: {
          region: "NL", fetched_at: new Date().toISOString(), link: null,
          providers: [{ provider_id: 9, name: "Other", categories: ["subscription"], included_in_subscription: false }],
        } };
      }
      if (message.type === "cinetrack/v1/jellyseerr/status") {
        if (message.external_id === "43" && failed) throw new Error("Jellyseerr unavailable");
        return { status: {
          configured: true,
          library_status: message.external_id === "42" ? "available" : message.external_id === "44" ? "partially_available" : "not_found",
          request_status: message.external_id === "44" ? "pending" : null,
        } };
      }
      return responseFor(message);
    });
    const panel = await mount(makeHass(callWS));
    click(panel, "Where to Watch");
    await settled(panel);
    const rows = Array.from(panel.shadowRoot!.querySelectorAll<HTMLElement>(".availability-card"));
    expect(rows).toHaveLength(3);
    expect(rows.map((row) => row.querySelector(".availability-title")?.textContent?.trim()))
      .toEqual(["A film", "Series", "Requested"]);
    expect(rows[0].querySelector(".availability-badge")?.textContent).toContain("Available on media server");
    expect(rows[0].querySelector('.availability-badge ha-icon')?.getAttribute("icon")).toBe("mdi:play-network-outline");
    expect(rows[1].textContent).toContain("Could not check availability");
    expect(rows[1].textContent).toContain("Jellyseerr status unavailable");
    expect(rows[2].querySelector(".availability-badge")?.textContent).toContain("Jellyseerr request: pending");
    expect(rows[2].querySelector('.availability-badge ha-icon')?.getAttribute("icon")).toBe("mdi:download-outline");
    expect(rows[2].textContent).toContain("Partially available on media server");
    expect(rows[2].textContent).toContain("No matching subscriptions in NL");
    expect(rows[2].textContent).not.toContain("Other");
    expect(callWS).not.toHaveBeenCalledWith(expect.objectContaining({ type: "cinetrack/v1/media/list" }));

    const filter = panel.shadowRoot!.querySelector<HTMLSelectElement>(".toolbar select")!;
    filter.value = "no-matching";
    filter.dispatchEvent(new Event("change", { bubbles: true }));
    await settled(panel);
    expect(panel.shadowRoot?.querySelectorAll(".availability-card")).toHaveLength(1);
    expect(panel.shadowRoot?.querySelector(".availability-card")?.textContent).toContain("Requested");
    filter.value = "all";
    filter.dispatchEvent(new Event("change", { bubbles: true }));
    await settled(panel);

    failed = false;
    panel.shadowRoot!.querySelectorAll<HTMLButtonElement>(".availability-card .action")[1].click();
    await settled(panel);
    expect(panel.shadowRoot?.textContent).not.toContain("Jellyseerr status unavailable");
    active = false;
    panel.shadowRoot!.querySelector<HTMLButtonElement>(".refresh")!.click();
    await settled(panel);
    expect(panel.shadowRoot?.querySelectorAll(".availability-card")).toHaveLength(2);
    expect(panel.shadowRoot?.textContent).not.toContain("Requested");
  });

  it("sets a personal rating through the tracking API", async () => {
    const callWS = vi.fn(async (message: Record<string, unknown>) => responseFor(message));
    const panel = await mount(makeHass(callWS));
    click(panel, "My Library");
    await settled(panel);
    const tile = panel.shadowRoot?.querySelector<CineTrackMediaTile>("cinetrack-media-tile");
    await tile?.updateComplete;
    tile?.shadowRoot?.querySelector<HTMLButtonElement>("button")?.click();
    await settled(panel);
    const detail = panel.shadowRoot?.querySelector<CineTrackMediaDetail>("cinetrack-media-detail");
    await detail?.updateComplete;
    const ratingForm = detail?.shadowRoot?.querySelector<HTMLFormElement>("form");
    const score = ratingForm!.querySelector<CineTrackCineScore>("cinetrack-cine-score")!;
    score.dispatchEvent(new CustomEvent("rating-change", { detail: { value: 8.5 } }));
    ratingForm?.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    await settled(panel);
    expect(callWS).toHaveBeenCalledWith(expect.objectContaining({
      type: "cinetrack/v1/rating/set",
      expected_revision: 1,
      media_id: "local-id",
      value: 8.5,
    }));
  });

  it("keeps rating actions together and confirms removal", async () => {
    const callWS = vi.fn(async (message: Record<string, unknown>) => {
      if (message.type === "cinetrack/v1/details") {
        return { ...localDetails, revision: 1, rating: { profile_id: "profile", media_id: "local-id", value: 8.5, updated_at: "" } };
      }
      return responseFor(message);
    });
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
    const panel = await mount(makeHass(callWS));
    click(panel, "My Library");
    await settled(panel);
    const tile = panel.shadowRoot!.querySelector<CineTrackMediaTile>("cinetrack-media-tile")!;
    await tile.updateComplete;
    tile.shadowRoot!.querySelector<HTMLButtonElement>("button")!.click();
    await settled(panel);
    const detail = panel.shadowRoot!.querySelector<CineTrackMediaDetail>("cinetrack-media-detail")!;
    await detail.updateComplete;
    const buttons = detail.shadowRoot!.querySelectorAll<HTMLButtonElement>(".rating-actions button");
    expect(buttons).toHaveLength(2);
    expect(buttons[0].textContent).toContain("Update rating");
    expect(buttons[1].textContent).toContain("Remove rating");
    buttons[1].click();
    expect(confirm).toHaveBeenCalledWith("Remove your personal rating?");
    expect(callWS).not.toHaveBeenCalledWith(expect.objectContaining({ type: "cinetrack/v1/rating/remove" }));
    confirm.mockReturnValue(true);
    buttons[1].click();
    await settled(panel);
    expect(callWS).toHaveBeenCalledWith(expect.objectContaining({
      type: "cinetrack/v1/rating/remove", media_id: "local-id",
    }));
  });

  it("records separate TV episode viewings and saves progress without marking the show watched", async () => {
      const series: Media = { ...localMedia, media_type: "tv", title: "A series" };
      const callWS = vi.fn(async (message: Record<string, unknown>) => {
        if (message.type === "cinetrack/v1/library") return { items: [series] };
        if (message.type === "cinetrack/v1/details") {
          return { ...localDetails, media: series, in_library: true, revision: 1 };
        }
        return responseFor(message);
      });
      const panel = await mount(makeHass(callWS));
      click(panel, "My Library");
      await settled(panel);
      const tile = panel.shadowRoot?.querySelector<CineTrackMediaTile>("cinetrack-media-tile");
      await tile?.updateComplete;
      tile?.shadowRoot?.querySelector<HTMLButtonElement>("button")?.click();
      await settled(panel);
      const detail = panel.shadowRoot?.querySelector<CineTrackMediaDetail>("cinetrack-media-detail");
      await detail?.updateComplete;
      expect(detail?.shadowRoot?.textContent).toContain("Unstarted");
      const viewingForm = detail?.shadowRoot?.querySelector<HTMLInputElement>(
        'input[name="watched_at"]',
      )?.closest("form");
      const episodeInputs = viewingForm?.querySelectorAll<HTMLInputElement>(
        'input[name="season"], input[name="episode"]',
      );
      expect(episodeInputs).toHaveLength(2);
      expect(episodeInputs![0].value).toBe("1");
      expect(episodeInputs![1].value).toBe("1");
      episodeInputs![0].value = "1";
      episodeInputs![1].value = "2";
      viewingForm?.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
      await settled(panel);
      expect(callWS).toHaveBeenCalledWith(expect.objectContaining({
        type: "cinetrack/v1/viewing/record",
        media_id: "local-id",
        season: 1,
        episode: 2,
      }));
      const currentDetail = panel.shadowRoot?.querySelector<CineTrackMediaDetail>("cinetrack-media-detail");
      await currentDetail?.updateComplete;
      const progressSeason = currentDetail?.shadowRoot?.querySelector<HTMLInputElement>(
        'input[name="season"]',
      );
      const progressForm = progressSeason?.closest("form");
      const progressInputs = progressForm?.querySelectorAll<HTMLInputElement>(
        'input[name="season"], input[name="episode"]',
      );
      progressInputs![0].value = "2";
      progressInputs![1].value = "4";
      progressForm?.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
      await settled(panel);
      expect(callWS).toHaveBeenCalledWith(expect.objectContaining({
        type: "cinetrack/v1/progress/set",
        media_id: "local-id",
        season: 2,
        episode: 4,
      }));
      expect(callWS).not.toHaveBeenCalledWith(expect.objectContaining({
        type: "cinetrack/v1/movie/watched",
      }));
  });

  it("renders distinct history sessions and submits edit and remove commands", async () => {
      const first = {
        id: "viewing-one", profile_id: "profile", media_id: "local-id",
        watched_at: "2025-01-02T00:00:00+00:00", created_at: "2025-01-02T00:00:00+00:00",
        updated_at: "2025-01-02T00:00:00+00:00", notes: null, season: null, episode: null,
      };
      const second = { ...first, id: "viewing-two", watched_at: "2025-01-01T00:00:00+00:00" };
      const history: ViewingHistoryItem[] = [
        { viewing: first, media: localMedia, rating: { profile_id: "profile", media_id: "local-id", value: 8, updated_at: first.watched_at } },
        { viewing: second, media: localMedia, rating: null },
      ];
      const callWS = vi.fn(async (message: Record<string, unknown>) => {
        if (message.type === "cinetrack/v1/history/detailed") return { items: history };
        return responseFor(message);
      });
      vi.spyOn(window, "confirm").mockReturnValue(true);
      const panel = await mount(makeHass(callWS));
      click(panel, "History");
      await settled(panel);
      const rows = panel.shadowRoot?.querySelectorAll<CineTrackViewingRow>("cinetrack-viewing-row");
      expect(rows).toHaveLength(2);
      const row = rows![0];
      await row.updateComplete;
      expect(row.shadowRoot?.textContent).toContain("Personal rating 8.0 / 10");
      row.shadowRoot?.querySelector<HTMLButtonElement>(".action")?.click();
      await row.updateComplete;
      const form = row.shadowRoot?.querySelector<HTMLFormElement>("form");
      form?.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
      await settled(panel);
      expect(callWS).toHaveBeenCalledWith(expect.objectContaining({
        type: "cinetrack/v1/viewing/update",
        viewing_id: "viewing-one",
      }));
      const refreshedRow = panel.shadowRoot?.querySelector<CineTrackViewingRow>("cinetrack-viewing-row");
      await refreshedRow?.updateComplete;
      refreshedRow?.shadowRoot?.querySelectorAll<HTMLButtonElement>(".action")[1]?.click();
      await settled(panel);
      expect(callWS).toHaveBeenCalledWith(expect.objectContaining({
        type: "cinetrack/v1/viewing/remove",
        viewing_id: "viewing-one",
      }));
  });

  it("shows empty and unavailable sections without inventing media", async () => {
    const hass = makeHass(vi.fn(async (message: Record<string, unknown>) => responseFor(message)));
    const panel = await mount(hass);
    click(panel, "Watchlist");
    await settled(panel);
    expect(panel.shadowRoot?.textContent).toContain("Your watchlist is empty");
    click(panel, "Discover");
    await settled(panel);
    expect(panel.shadowRoot?.textContent).toContain("No recommendations available");
    expect(panel.shadowRoot?.querySelector("cinetrack-media-tile")).toBeNull();
  });

  it("explains that Jellyseerr is optional when not configured", async () => {
    const callWS = vi.fn(async (message: Record<string, unknown>) => responseFor(message));
    const panel = await mount(makeHass(callWS));
    click(panel, "Requests");
    await settled(panel);
    const input = panel.shadowRoot?.querySelector<HTMLInputElement>(
      'input[type="search"]',
    );
    input!.value = "Film";
    input!.dispatchEvent(new Event("input", { bubbles: true }));
    panel.shadowRoot?.querySelector<HTMLFormElement>("form.search-form")?.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    );
    await settled(panel);
    expect(panel.shadowRoot?.textContent).toContain("Jellyseerr is optional");
    expect(callWS).toHaveBeenCalledWith(expect.objectContaining({
      type: "cinetrack/v1/jellyseerr/search",
      query: "Film",
    }));
  });

  it("confirms request deletion and keeps the entry visible on failure", async () => {
    let removed = false;
    let fail = true;
    const film: Media = { ...localMedia, external_ids: [{ namespace: "tmdb", value: "42" }] };
    const request = {
      id: "request-id", request_type: "movie", provider: "jellyseerr", status: "pending",
      created_at: "2026-01-01T00:00:00Z",
    };
    const callWS = vi.fn(async (message: Record<string, unknown>) => {
      if (message.type === "cinetrack/v1/requests") return { items: removed ? [] : [{ media: film, request }] };
      if (message.type === "cinetrack/v1/requests/remove") {
        if (fail) throw new Error("unavailable");
        removed = true;
        return { changed: true, removed: true, revision: 2, value: request };
      }
      return responseFor(message);
    });
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
    const panel = await mount(makeHass(callWS));
    click(panel, "Requests");
    await settled(panel);
    const controls = panel.shadowRoot!.querySelectorAll<HTMLButtonElement>(".request-actions button");
    expect(controls).toHaveLength(2);
    expect(controls[0].getAttribute("aria-label")).toContain("Refresh");
    expect(controls[1].getAttribute("aria-label")).toContain("Delete");
    controls[1].click();
    expect(callWS.mock.calls.some(([message]) => message.type === "cinetrack/v1/requests/remove")).toBe(false);
    confirm.mockReturnValue(true);
    controls[1].click();
    await settled(panel);
    expect(panel.shadowRoot?.textContent).toContain("Could not confirm request removal");
    expect(panel.shadowRoot?.querySelector(".request-actions")).not.toBeNull();
    fail = false;
    panel.shadowRoot!.querySelector<HTMLButtonElement>(".request-actions button[title='Delete request']")!.click();
    await settled(panel);
    expect(callWS).toHaveBeenCalledWith(expect.objectContaining({
      type: "cinetrack/v1/requests/remove", request_id: "request-id", expected_revision: 1,
    }));
    expect(panel.shadowRoot?.textContent).toContain("removed from Jellyseerr and CineTrack");
    expect(panel.shadowRoot?.querySelector(".request-actions")).toBeNull();
  });

  it("creates a local request intent and offers status reconciliation", async () => {
    const film: Media = {
      ...localMedia,
      external_ids: [{ namespace: "tmdb", value: "42" }],
    };
    let requestSubmitted = false;
    let requestReconciled = false;
    const request = {
      id: "request-id",
      profile_id: "profile",
      media_id: "local-id",
      request_type: "movie",
      provider: "jellyseerr",
      external_request_id: null,
      status: "unknown",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    const callWS = vi.fn(async (message: Record<string, unknown>) => {
      if (message.type === "cinetrack/v1/library") return { items: [film] };
      if (message.type === "cinetrack/v1/details") {
        return { ...localDetails, media: film, revision: 1 };
      }
      if (message.type === "cinetrack/v1/jellyseerr/status") {
        return {
          status: {
            configured: true,
            library_status: "not_found",
            already_in_library: false,
            request_status: null,
            local_request_status: requestSubmitted
              ? requestReconciled ? "pending" : "unknown"
              : null,
            local_request_id: requestSubmitted ? "request-id" : null,
          },
        };
      }
      if (message.type === "cinetrack/v1/request/create") {
        requestSubmitted = true;
        return { revision: 3, changed: true, value: request };
      }
      if (message.type === "cinetrack/v1/requests/refresh") {
        requestReconciled = true;
        return {
          revision: 4,
          changed: true,
          value: { ...request, status: "pending", external_request_id: "81" },
        };
      }
      if (message.type === "cinetrack/v1/requests") {
        return {
          revision: 4,
          items: requestSubmitted
            ? [{ request: { ...request, status: requestReconciled ? "pending" : "unknown" }, media: film }]
            : [],
        };
      }
      return responseFor(message);
    });
    const panel = await mount(makeHass(callWS));
    click(panel, "My Library");
    await settled(panel);
    const tile = panel.shadowRoot?.querySelector<CineTrackMediaTile>(
      "cinetrack-media-tile",
    );
    await tile?.updateComplete;
    tile?.shadowRoot?.querySelector<HTMLButtonElement>("button")?.click();
    await settled(panel);
    let detail = panel.shadowRoot?.querySelector<CineTrackMediaDetail>(
      "cinetrack-media-detail",
    );
    await detail?.updateComplete;
    expect(detail?.shadowRoot?.textContent).toContain("Request movie");
    detail?.shadowRoot?.querySelector<HTMLButtonElement>(".jellyseerr button.primary")?.click();
    await settled(panel);
    expect(callWS).toHaveBeenCalledWith(expect.objectContaining({
      type: "cinetrack/v1/request/create",
      media_id: "local-id",
      expected_revision: 1,
    }));
    detail = panel.shadowRoot?.querySelector<CineTrackMediaDetail>(
      "cinetrack-media-detail",
    );
    await detail?.updateComplete;
    expect(detail?.shadowRoot?.textContent).toContain("Outcome not confirmed");
    expect(detail?.shadowRoot?.textContent).toContain("reconcile this uncertain request");
    detail?.shadowRoot?.querySelector<HTMLButtonElement>(".jellyseerr button.action")?.click();
    await settled(panel);
    expect(callWS).toHaveBeenCalledWith(expect.objectContaining({
      type: "cinetrack/v1/requests/refresh",
      request_id: "request-id",
    }));
    detail = panel.shadowRoot?.querySelector<CineTrackMediaDetail>(
      "cinetrack-media-detail",
    );
    await detail?.updateComplete;
    expect(detail?.shadowRoot?.textContent).toContain("Pending approval");
  });

  it("shows errors, retries, and reloads after reconnection", async () => {
    const callWS = vi.fn(async (message: Record<string, unknown>) => responseFor(message));
    callWS.mockRejectedValueOnce(new Error("failure"));
    const hass = makeHass(callWS);
    const panel = await mount(hass);
    expect(panel.shadowRoot?.textContent).toContain("Could not load CineTrack");
    panel.shadowRoot?.querySelector<HTMLButtonElement>(".retry")?.click();
    await settled(panel);
    expect(panel.shadowRoot?.textContent).toContain("Titles watched");
    panel.hass = { ...hass, connected: false };
    await panel.updateComplete;
    await settled(panel);
    expect(panel.shadowRoot?.textContent).toContain("Connection lost");
    panel.hass = { ...hass, connected: true };
    await panel.updateComplete;
    await settled(panel);
    expect(panel.shadowRoot?.textContent).toContain("Titles watched");
    expect(callWS).toHaveBeenCalledTimes(15);
  });

  it("does not refetch on unrelated hass updates and supports manual refresh", async () => {
    const hass = makeHass();
    const panel = await mount(hass);
    panel.hass = { ...hass };
    await panel.updateComplete;
    await settled(panel);
    expect(hass.callWS).toHaveBeenCalledTimes(7);
    panel.shadowRoot?.querySelector<HTMLButtonElement>(".refresh")?.click();
    await settled(panel);
    expect(hass.callWS).toHaveBeenCalledTimes(14);
  });

  it("reports missing panel configuration instead of querying an unknown entry", async () => {
    const hass = makeHass();
    const panel = document.createElement("cinetrack-panel") as CineTrackPanel;
    panel.hass = hass;
    document.body.append(panel);
    await panel.updateComplete;
    await settled(panel);
    expect(panel.shadowRoot?.textContent).toContain("Could not load CineTrack");
    expect(hass.callWS).not.toHaveBeenCalled();
  });

  it("discards stale responses when navigation changes", async () => {
    let resolve!: (value: typeof overview) => void;
    const pending = new Promise<typeof overview>((done) => { resolve = done; });
    const callWS = vi.fn((message: Record<string, unknown>) => {
      if (message.type === "cinetrack/v1/overview" && callWS.mock.calls.length === 1) return pending;
      return Promise.resolve(responseFor(message)) as Promise<typeof overview>;
    });
    const panel = document.createElement("cinetrack-panel") as CineTrackPanel;
    panel.hass = makeHass(callWS);
    panel.panel = { config: { config_entry_id: "entry" } };
    document.body.append(panel);
    await panel.updateComplete;
    click(panel, "Discover");
    await settled(panel);
    resolve(overview);
    await settled(panel);
    expect(panel.shadowRoot?.textContent).toContain("Search movies and shows");
  });

  it("opens the HA sidebar in a narrow layout", async () => {
    const panel = await mount();
    panel.narrow = true;
    await panel.updateComplete;
    const handler = vi.fn();
    document.body.addEventListener("hass-toggle-menu", handler, { once: true });
    panel.shadowRoot?.querySelector<HTMLButtonElement>(".menu")?.click();
    expect(handler).toHaveBeenCalledOnce();
    expect(handler.mock.calls[0][0].composed).toBe(true);
  });

  it("keeps wide navigation anchored, centers main content, and leaves Discover labels unwrapped", () => {
    const rules = CineTrackPanel.styles[1].cssText.split("}");
    const layout = rules.find((rule) => rule.trimStart().startsWith(".layout {"));
    const main = rules.find((rule) => rule.trimStart().startsWith("main {"));
    const mediaButton = rules.find((rule) => rule.trimStart().startsWith(".search-type button {"));
    expect(layout).toContain("grid-template-columns: 220px minmax(0, 1fr)");
    expect(layout).not.toContain("max-width");
    expect(layout).not.toContain("margin: auto");
    expect(main).toContain("max-width: 1220px");
    expect(main).toContain("margin-inline: auto");
    expect(mediaButton).toContain("white-space: nowrap");
  });

  it("uses inherited HA tokens and responsive styles", () => {
    expect(themeStyles.cssText).toContain("var(--primary-background-color)");
    expect(themeStyles.cssText).toContain("var(--primary-text-color)");
    const styles = CineTrackPanel.styles[1].cssText;
    expect(styles).toContain("var(--primary-color)");
    expect(styles).toContain("var(--card-background-color)");
    expect(styles).toContain("var(--ha-font-family-heading");
    expect(styles).toContain("var(--ha-font-size-xl");
    expect(styles).toContain("var(--ha-font-size-xs");
    expect(styles).toContain("width: 42px; height: 42px");
    expect(styles).toContain("height: 42px; min-height: 42px");
    expect(styles).toContain("flex: 1 0 100%; width: 100%");
    expect(styles).toContain("flex-direction: column");
    expect(styles).toContain("margin-inline: auto");
    expect(styles).toContain("@container (max-width: 800px)");
    expect(styles).toContain("@container (max-width: 400px)");
  });

  it("uses HA card border and shadow tokens on card surfaces", () => {
    const surfaces: [string, string][] = [
      [CineTrackPanel.styles[1].cssText, ".stat"],
      [CineTrackPanel.styles[1].cssText, ".welcome, .state, .empty"],
      [CineTrackPanel.styles[1].cssText, ".credit-card"],
      [CineTrackPanel.styles[1].cssText, ".availability-card"],
      [CineTrackMediaDetail.styles.cssText, ".hero"],
      [CineTrackMediaDetail.styles.cssText, "section"],
      [CineTrackMediaTile.styles.cssText, ".poster"],
      [CineTrackViewingRow.styles.cssText, "article"],
      [CineTrackQuickLog.styles.cssText, "dialog"],
      [CineTrackLetterboxdImport.styles.cssText, "section"],
    ];
    for (const [styles, selector] of surfaces) {
      const rule = styles.split("}").find((part) => part.trimStart().startsWith(`${selector} {`));
      expect(rule, selector).toContain("var(--ha-card-border-width, 1px)");
      expect(rule, selector).toContain("var(--ha-card-border-color, var(--divider-color))");
      expect(rule, selector).toContain("var(--ha-card-box-shadow, none)");
    }
  });

  it("shows a compact page title and icon-labelled navigation without decorative copy", async () => {
    const panel = await mount();
    const root = panel.shadowRoot!;
    expect(root.querySelector(".eyebrow")).toBeNull();
    expect(root.querySelector(".subtitle")).toBeNull();
    expect(root.querySelector("h1")?.textContent).toBe("Overview");
    const navigationButton = root.querySelector(".nav-button");
    expect(navigationButton?.querySelector("ha-icon")).not.toBeNull();
    expect(navigationButton?.querySelector("span")?.textContent).toBe("Overview");
  });

  it("provides a dedicated credits page with TMDB and JustWatch attribution", async () => {
    const panel = await mount();
    click(panel, "About & credits");
    await settled(panel);

    const root = panel.shadowRoot!;
    const credits = root.querySelector<HTMLElement>(".credits-page")!;
    expect(root.querySelector("h1")?.textContent).toBe("About & credits");
    expect(credits.querySelector("img")?.alt).toBe("The Movie Database");
    expect(credits.textContent).toContain(
      "This product uses the TMDB API but is not endorsed or certified by TMDB.",
    );
    expect(credits.textContent).toContain("I use AI to help set up and maintain CineTrack.");
    expect(credits.querySelector('a[href="https://www.justwatch.com/"]')?.textContent)
      .toBe("JustWatch");
    for (const [url, icon] of [
      ["https://github.com/rick2909/CineTrack", "mdi:github"],
      ["https://github.com/rick2909/CineTrack/issues", "mdi:alert-circle-outline"],
      ["https://github.com/rick2909/CineTrack/discussions", "mdi:forum-outline"],
    ]) {
      const link = credits.querySelector<HTMLAnchorElement>(`a[href="${url}"]`);
      expect(link?.target).toBe("_blank");
      expect(link?.rel).toBe("noopener noreferrer");
      expect(link?.classList.contains("action")).toBe(true);
      expect(link?.querySelector("ha-icon")?.getAttribute("icon")).toBe(icon);
    }
    expect(credits.querySelector(".credit-version")?.textContent).toBe(`Version ${manifest.version}`);
    expect(root.querySelector(".refresh")).toBeNull();
  });

  it("translates the GitHub actions and version on the credits page", async () => {
    const panel = await mount({ ...makeHass(), language: "nl" });
    click(panel, "Over & credits");
    await settled(panel);
    const credits = panel.shadowRoot!.querySelector(".credits-page")!;
    expect(credits.textContent).toContain("Neem deel aan de discussie");
    expect(credits.querySelector(".credit-version")?.textContent).toBe(`Versie ${manifest.version}`);
  });

  it("does not offer a data refresh on the settings page", async () => {
    const panel = await mount();
    click(panel, "Settings");
    await settled(panel);
    expect(panel.shadowRoot?.textContent).toContain("Manage integration options in Home Assistant");
    expect(panel.shadowRoot?.querySelector(".refresh")).toBeNull();
  });

  it("uses consistent refresh buttons and full-width icon media filters", async () => {
    const panel = await mount();
    const overviewRefresh = panel.shadowRoot?.querySelector<HTMLButtonElement>(".refresh");
    expect(overviewRefresh?.classList.contains("refresh-control")).toBe(true);
    expect(overviewRefresh?.querySelector("ha-icon")?.getAttribute("icon")).toBe("mdi:refresh");

    click(panel, "Discover");
    await settled(panel);
    const root = panel.shadowRoot!;
    const discoverRefresh = root.querySelector<HTMLButtonElement>(".discover-refresh");
    expect(discoverRefresh?.classList.contains("refresh-control")).toBe(true);
    const mediaTypeButtons = Array.from(root.querySelectorAll<HTMLButtonElement>(".search-type button"));
    expect(mediaTypeButtons.map((button) => button.querySelector("ha-icon")?.getAttribute("icon")))
      .toEqual(["mdi:movie-open-outline", "mdi:television"]);
  });
});
