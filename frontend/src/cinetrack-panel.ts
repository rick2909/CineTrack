import { LitElement, css, html, nothing } from "lit";
import manifest from "../../custom_components/cinetrack/manifest.json";
import { localize, localizeFormat, type TranslationKey } from "./localize";
import { cardSurfaceStyles, themeStyles } from "./theme";
import {
  availabilityIsStale,
  artworkUrl,
  createRequest,
  dateTimeLocal,
  discoverMetadata,
  findLocalMedia,
  formatHassDate,
  formatHassDateTime,
  getAvailability,
  getCollection,
  getDetailedHistory,
  getJellyseerrStatus,
  getLocalDetails,
  getMetadata,
  getOverview,
  getRecentCollection,
  getRequests,
  localMediaCard,
  metadataMediaCard,
  mutate,
  nextEpisode,
  refreshRequest,
  removeRequest,
  searchJellyseerr,
  searchMetadata,
  type CollectionKind,
  type AvailabilityDetails,
  type AvailabilityProvider,
  type Hass,
  type JellyseerrSearchResult,
  type JellyseerrStatus,
  type LocalDetails,
  type Media,
  type MediaCard,
  type MediaType,
  type MetadataDetails,
  type MetadataPage,
  type Overview,
  type RecentCollectionItem,
  type RequestHistoryItem,
  type ViewingHistoryItem,
} from "./client";
import "./media-tile";
import "./media-detail";
import "./viewing-row";
import "./letterboxd-import";
import "./quick-log";

type Section =
  | "overview"
  | "discover"
  | "library"
  | "watchlist"
  | "history"
  | "availability"
  | "requests"
  | "settings"
  | "credits";
type PanelConfig = { config?: { config_entry_id?: string } };
type LoadState = "loading" | "ready" | "error" | "offline";
type DetailState = "loading" | "ready" | "error";
type SortOrder = "recent" | "title" | "type";
type AvailabilityFilter =
  | "all"
  | "my-subscriptions"
  | "no-matching"
  | "unavailable";
type AvailabilityCheck =
  | { state: "loading" }
  | { state: "error" }
  | { state: "ready"; availability: AvailabilityDetails };

const navigation: { id: Section; label: TranslationKey; icon: string }[] = [
  { id: "overview", label: "Overview", icon: "mdi:view-dashboard-outline" },
  { id: "discover", label: "Discover", icon: "mdi:compass-outline" },
  { id: "library", label: "My Library", icon: "mdi:movie-open-outline" },
  { id: "watchlist", label: "Watchlist", icon: "mdi:bookmark-outline" },
  { id: "history", label: "History", icon: "mdi:history" },
  { id: "availability", label: "Where to Watch", icon: "mdi:television-play" },
  { id: "requests", label: "Requests", icon: "mdi:inbox-arrow-down-outline" },
  { id: "settings", label: "Settings", icon: "mdi:cog-outline" },
  { id: "credits", label: "About & credits", icon: "mdi:information-outline" },
];

const placeholders: Partial<Record<Section, { title: TranslationKey; text: TranslationKey; icon: string }>> = {
  availability: {
    title: "Find where to watch",
    text: "Streaming availability is not available yet.",
    icon: "mdi:television-play",
  },
  settings: {
    title: "CineTrack settings",
    text: "Manage integration options in Home Assistant under Settings › Devices & services › CineTrack.",
    icon: "mdi:cog-outline",
  },
};

const tmdbNotice =
  "This product uses the TMDB API but is not endorsed or certified by TMDB.";
const tmdbLogoUrl = new URL("./tmdb-logo.svg", import.meta.url).href;

export class CineTrackPanel extends LitElement {
  static properties = {
    hass: { attribute: false },
    panel: { attribute: false },
    narrow: { type: Boolean },
    section: { state: true },
    state: { state: true },
    overview: { state: true },
    library: { state: true },
    watchlist: { state: true },
    collectionArtwork: { state: true },
    collectionRefreshBusy: { state: true },
    history: { state: true },
    recentLibrary: { state: true },
    recentWatchlist: { state: true },
    suggestions: { state: true },
    selected: { state: true },
    localDetails: { state: true },
    metadataDetails: { state: true },
    detailState: { state: true },
    notice: { state: true },
    busy: { state: true },
    discoverQuery: { state: true },
    discoverType: { state: true },
    searchPage: { state: true },
    searchResults: { state: true },
    searchState: { state: true },
    searchError: { state: true },
    filterType: { state: true },
    filterStatus: { state: true },
    filterQuery: { state: true },
    sortOrder: { state: true },
    historyBusy: { state: true },
    availabilityMedia: { state: true },
    availabilityState: { state: true },
    availabilityChecks: { state: true },
    availabilityServerChecks: { state: true },
    availabilityFilter: { state: true },
    availabilityQuery: { state: true },
    selectedAvailability: { state: true },
    selectedAvailabilityState: { state: true },
    selectedAvailabilityError: { state: true },
    requests: { state: true },
    jellyseerrQuery: { state: true },
    jellyseerrSearchResults: { state: true },
    jellyseerrSearchState: { state: true },
    jellyseerrSearchError: { state: true },
    selectedJellyseerr: { state: true },
    selectedJellyseerrState: { state: true },
    selectedJellyseerrError: { state: true },
    previewKey: { state: true },
    quickLogMedia: { state: true },
    quickLogResult: { state: true },
    quickLogMessage: { state: true },
    quickLogEpisode: { state: true },
    requestChecks: { state: true },
    animatedQuickAction: { state: true },
  };

  declare hass?: Hass;
  declare panel?: PanelConfig;
  declare narrow: boolean;
  declare private section: Section;
  declare private state: LoadState;
  declare private overview?: Overview;
  declare private library: Media[];
  declare private watchlist: Media[];
  declare private collectionArtwork: Record<string, string | null>;
  declare private collectionRefreshBusy: boolean;
  declare private history: ViewingHistoryItem[];
  declare private recentLibrary: RecentCollectionItem[];
  declare private recentWatchlist: RecentCollectionItem[];
  declare private suggestions: MetadataDetails["recommendations"];
  declare private selected?: MediaCard;
  declare private localDetails?: LocalDetails;
  declare private metadataDetails?: MetadataDetails;
  declare private detailState: DetailState;
  declare private notice: string;
  declare private busy: boolean;
  declare private discoverQuery: string;
  declare private discoverType: MediaType;
  declare private searchPage: number;
  declare private searchResults?: MetadataPage;
  declare private searchState: "idle" | "loading" | "ready" | "error";
  declare private searchError: string;
  declare private filterType: "all" | MediaType;
  declare private filterStatus: "all" | "watched" | "unwatched";
  declare private filterQuery: string;
  declare private sortOrder: SortOrder;
  declare private historyBusy: boolean;
  declare private availabilityMedia: Media[];
  declare private availabilityState: "loading" | "ready" | "error";
  declare private availabilityChecks: Record<string, AvailabilityCheck>;
  declare private availabilityServerChecks: Record<string, JellyseerrStatus | "loading" | "error">;
  declare private availabilityFilter: AvailabilityFilter;
  declare private availabilityQuery: string;
  declare private selectedAvailability?: AvailabilityDetails;
  declare private selectedAvailabilityState: "idle" | "loading" | "ready" | "error";
  declare private selectedAvailabilityError?: string;
  declare private requests: RequestHistoryItem[];
  declare private jellyseerrQuery: string;
  declare private jellyseerrSearchResults: JellyseerrSearchResult[];
  declare private jellyseerrSearchState: "idle" | "loading" | "ready" | "error" | "unconfigured";
  declare private jellyseerrSearchError: string;
  declare private selectedJellyseerr?: JellyseerrStatus;
  declare private selectedJellyseerrState: "idle" | "loading" | "ready" | "unconfigured" | "error";
  declare private selectedJellyseerrError?: string;
  declare private previewKey?: string;
  declare private quickLogMedia?: MediaCard;
  declare private quickLogResult: "form" | "saved" | "uncertain";
  declare private quickLogMessage: string;
  declare private quickLogEpisode?: { season: number; episode: number };
  declare private requestChecks: Record<string, JellyseerrStatus | "loading" | "error">;
  declare private animatedQuickAction?: { key: string; action: "watchlist" | "request" };

  private requestId = 0;
  private collectionArtworkRequestId = 0;
  private searchRequestId = 0;
  private searchTimer?: ReturnType<typeof setTimeout>;
  private animationTimer?: ReturnType<typeof setTimeout>;
  private requestCheckGeneration = 0;
  private jellyseerrUnconfigured = false;
  private detailRequestId = 0;
  private availabilityRequestId = 0;
  private availabilityCheckIds = new Map<string, number>();
  private availabilityServerCheckIds = new Map<string, number>();
  private connection?: Hass["connection"];
  private connected?: boolean;
  private sessionGeneration = 0;
  private userId?: string;
  private metadataLanguage?: string;
  private entryId?: string;
  private profileId?: string;

  constructor() {
    super();
    this.narrow = false;
    this.section = "overview";
    this.state = "loading";
    this.library = [];
    this.watchlist = [];
    this.collectionArtwork = {};
    this.collectionRefreshBusy = false;
    this.history = [];
    this.recentLibrary = [];
    this.recentWatchlist = [];
    this.suggestions = [];
    this.detailState = "loading";
    this.notice = "";
    this.busy = false;
    this.discoverQuery = "";
    this.discoverType = "movie";
    this.searchPage = 1;
    this.searchState = "idle";
    this.searchError = "";
    this.filterType = "all";
    this.filterStatus = "all";
    this.filterQuery = "";
    this.sortOrder = "recent";
    this.historyBusy = false;
    this.availabilityMedia = [];
    this.availabilityState = "loading";
    this.availabilityChecks = {};
    this.availabilityServerChecks = {};
    this.availabilityFilter = "all";
    this.availabilityQuery = "";
    this.selectedAvailabilityState = "idle";
    this.requests = [];
    this.jellyseerrQuery = "";
    this.jellyseerrSearchResults = [];
    this.jellyseerrSearchState = "idle";
    this.jellyseerrSearchError = "";
    this.selectedJellyseerrState = "idle";
    this.quickLogResult = "form";
    this.quickLogMessage = "";
    this.requestChecks = {};
  }

  static styles = [
    themeStyles,
    css`
      :host { min-height: 100%; container-type: inline-size; }
      * { box-sizing: border-box; }
      header { display: flex; align-items: center; gap: 12px; min-height: 56px; padding: 0 20px; color: var(--app-header-text-color, var(--primary-text-color)); background: var(--app-header-background-color, var(--primary-background-color)); border-bottom: 1px solid var(--divider-color); }
      .brand { display: flex; align-items: center; gap: 10px; font-size: 1.15rem; font-weight: 600; letter-spacing: -.02em; }
      .brand ha-icon { color: var(--primary-color); }
      button, input, select { font: inherit; color: inherit; }
      button { cursor: pointer; }
      .menu { border: 0; background: transparent; padding: 8px; border-radius: 8px; }
      .layout { display: grid; grid-template-columns: 220px minmax(0, 1fr); min-height: calc(100vh - 56px); }
      nav { padding: 28px 12px; border-right: 1px solid var(--divider-color); }
      .nav-label { color: var(--secondary-text-color); font-size: .72rem; font-weight: 700; text-transform: uppercase; letter-spacing: .1em; }
      .nav-label { padding: 0 12px 12px; }
      .nav-items { display: flex; flex-direction: column; gap: 4px; }
      .nav-button { display: flex; align-items: center; gap: 12px; width: 100%; padding: 11px 12px; border: 0; border-radius: 10px; background: transparent; color: var(--secondary-text-color); text-align: left; white-space: nowrap; }
      .nav-button:hover { background: var(--secondary-background-color, var(--card-background-color)); color: var(--primary-text-color); }
      .nav-button[aria-current="page"] { color: var(--primary-color); background: var(--secondary-background-color, var(--card-background-color)); font-weight: 600; }
      ha-icon { --mdc-icon-size: 21px; flex: none; }
      main { width: 100%; max-width: 1220px; min-width: 0; margin-inline: auto; padding: 36px clamp(20px, 4vw, 56px) 64px; }
      .heading { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 28px; }
      h1 { margin: 0; font-family: var(--ha-font-family-heading, var(--paper-font-headline_-_font-family, inherit)); font-size: var(--ha-font-size-2xl, 1.7rem); font-weight: var(--ha-font-weight-heading, 700); line-height: var(--ha-line-height-condensed, 1.2); }
      h2 { margin: 0; font-size: 1.12rem; }
      .muted { color: var(--secondary-text-color); line-height: 1.5; margin: 0; }
      .summary { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
      .stat { ${cardSurfaceStyles} background: var(--card-background-color); border-radius: var(--ha-card-border-radius, 12px); padding: 20px; min-width: 0; }
      .stat ha-icon { color: var(--primary-color); }
      .stat strong { display: block; font-size: 1.75rem; margin: 14px 0 3px; }
      .stat span { color: var(--secondary-text-color); font-size: .88rem; }
      .section-title { margin: 34px 0 14px; }
      .welcome, .state, .empty { ${cardSurfaceStyles} background: var(--card-background-color); border-radius: var(--ha-card-border-radius, 12px); }
      .welcome { display: flex; align-items: center; gap: 20px; padding: 24px; }
      .welcome-icon, .state-icon { color: var(--primary-color); background: var(--secondary-background-color, var(--primary-background-color)); border-radius: 16px; padding: 16px; display: flex; }
      .welcome h2, .state h2 { margin: 0 0 8px; }
      .state { padding: 48px 24px; text-align: center; display: grid; justify-items: center; gap: 16px; }
      .state p { max-width: 440px; }
      .empty { padding: 18px; color: var(--secondary-text-color); }
      .retry, .refresh, .action { border: 1px solid var(--divider-color); border-radius: 8px; background: var(--card-background-color); padding: 9px 14px; }
      .refresh-control { display: grid; place-items: center; flex: none; box-sizing: border-box; width: 42px; height: 42px; padding: 8px; }
      .detail-back { margin-bottom: 16px; }
      .retry { border-color: var(--primary-color); color: var(--primary-color); }
      .media-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 20px; }
      .media-grid.discover-grid { grid-template-columns: repeat(auto-fill, minmax(min(140px, 100%), 1fr)); }
      .rail { display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 16px; }
      .toolbar, .search-form { display: flex; flex-wrap: wrap; align-items: end; gap: 10px; margin-bottom: 20px; }
      .search-form { margin-bottom: 18px; }
      label { display: grid; gap: 5px; font-size: .82rem; color: var(--secondary-text-color); }
      input, select { min-height: 40px; padding: 8px 10px; border: 1px solid var(--input-idle-line-color, var(--divider-color)); border-radius: 8px; background: var(--card-background-color); }
      input[type="search"] { min-width: min(320px, 75vw); }
      .discover-search { flex: 1 1 260px; min-width: 0; }
      .discover-search label { margin-bottom: 5px; }
      .discover-search .search-field { display: flex; align-items: center; border: 1px solid var(--input-idle-line-color, var(--divider-color)); border-radius: 8px; background: var(--card-background-color); }
      .discover-search input[type="search"] { flex: 1; width: 100%; min-width: 0; border: 0; background: transparent; }
      .discover-search input[type="search"]::-webkit-search-cancel-button { display: none; }
      .search-field button { display: grid; place-items: center; flex: none; width: 40px; height: 40px; border: 0; border-radius: 7px; background: transparent; color: var(--secondary-text-color); }
      .search-field button:hover { color: var(--primary-color); }
      .collection-toolbar { align-items: end; }
      .collection-search { margin: 0; }
      .collection-refresh:disabled { opacity: .6; cursor: wait; }
      .search-type { display: flex; gap: 8px; }
      .search-type button { display: flex; flex: 1 1 0; align-items: center; justify-content: center; gap: 6px; height: 42px; min-height: 42px; padding: 4px 12px; background: var(--card-background-color); border: 1px solid var(--divider-color); border-radius: 8px; white-space: nowrap; }
      .search-type ha-icon { --mdc-icon-size: 18px; }
      .search-type button[aria-pressed="true"] { color: var(--primary-color); border-color: var(--primary-color); }
      .pagination { display: flex; justify-content: center; align-items: center; gap: 14px; margin-top: 24px; }
      .notice { margin: 0 0 16px; padding: 10px 12px; color: var(--primary-text-color); border-left: 3px solid var(--primary-color); background: var(--secondary-background-color, var(--card-background-color)); }
      .error { color: var(--error-color, var(--error-state-color)); }
      .subhead { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin: 32px 0 14px; }
      .subhead button { background: transparent; border: 0; color: var(--primary-color); }
      .attribution { color: var(--secondary-text-color); font-size: .78rem; margin-top: 28px; }
      .attribution img { display: inline-block; vertical-align: middle; width: 120px; height: auto; margin-right: 7px; }
      .credits-page { display: grid; gap: 16px; max-width: 760px; }
      .credit-card { display: grid; justify-items: start; gap: 12px; padding: 20px; ${cardSurfaceStyles} border-radius: var(--ha-card-border-radius, 12px); background: var(--card-background-color); }
      .credit-card h2, .credit-card p { margin: 0; }
      .credit-card p { color: var(--secondary-text-color); line-height: 1.5; }
      .credit-actions { display: flex; flex-wrap: wrap; gap: 8px; }
      .credit-actions a { display: inline-flex; align-items: center; gap: 8px; max-width: 100%; min-height: 42px; color: var(--primary-text-color); text-decoration: none; }
      .credit-actions a:hover { color: var(--primary-color); border-color: var(--primary-color); }
      .credit-version { justify-self: end; color: var(--secondary-text-color); font-size: .8rem; }
      .credit-logo { display: block; width: 180px; max-width: 100%; }
      .credit-logo img { display: block; width: 100%; height: auto; }
      .availability-list, .history-list { display: grid; gap: 12px; }
      .availability-card { display: grid; grid-template-columns: 60px minmax(0, 1fr) auto; align-items: center; gap: 12px; padding: 14px; ${cardSurfaceStyles} border-radius: var(--ha-card-border-radius, 10px); background: var(--card-background-color); }
      .availability-title { border: 0; padding: 0; background: transparent; color: var(--primary-color); font: inherit; font-weight: 600; text-align: left; }
      .availability-card p { margin: 5px 0 0; color: var(--secondary-text-color); font-size: .86rem; }
      .availability-card .action { flex: none; }
      .request-actions { display: flex; flex: none; gap: 8px; }
      .request-actions .action, .availability-card > .action { display: grid; place-items: center; width: 40px; height: 40px; padding: 8px; }
      .request-actions .refresh-control, .availability-card > .refresh-control { width: 42px; height: 42px; }
      .provider-list { display: grid; gap: 3px; margin-top: 6px; }
      .provider-list p { display: flex; align-items: center; gap: 6px; margin: 0; }
      .provider-list img { width: 22px; height: 22px; object-fit: cover; border-radius: 4px; }
      .availability-badges { display: flex; flex-wrap: wrap; gap: 6px 12px; margin-top: 6px; }
      .availability-badge { display: inline-flex; align-items: center; gap: 4px; color: var(--secondary-text-color); font-size: .8rem; }
      .availability-badge ha-icon { --mdc-icon-size: 18px; }
      :focus-visible { outline: 2px solid var(--primary-color); outline-offset: 3px; }
      @container (max-width: 800px) {
        .layout { display: block; }
        nav { padding: 12px 16px; border-right: 0; border-bottom: 1px solid var(--divider-color); overflow-x: auto; }
        .nav-label { display: none; }
        .nav-items { flex-direction: row; width: max-content; margin-inline: auto; }
        .nav-button { flex-direction: column; justify-content: center; gap: 4px; width: 76px; min-width: 76px; padding: 8px; text-align: center; white-space: normal; }
        .nav-button span { font-size: var(--ha-font-size-xs, .72rem); line-height: 1.2; }
        main { padding-top: 28px; }
        h1 { font-size: var(--ha-font-size-xl, 1.25rem); font-weight: var(--ha-font-weight-heading, 700); line-height: var(--ha-line-height-condensed, 1.2); }
        .search-type { flex: 1 0 100%; width: 100%; }
        .search-type button { flex: 1 1 0; }
        .summary { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
      @container (max-width: 400px) {
        header { padding: 0 12px; }
        main { padding: 24px 16px 48px; }
        .stat { padding: 15px; }
        .welcome { align-items: flex-start; }
        .media-grid, .rail { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
        .heading { align-items: flex-start; }
        .toolbar { align-items: stretch; }
        .toolbar label { flex: 1 1 130px; }
        .discover-search { flex-basis: calc(100% - 52px); }
        .availability-card { gap: 8px; padding: 10px; }
        .request-actions { flex-direction: column; }
      }
    `,
  ];

  protected updated(): void {
    const connection = this.hass?.connection;
    const connected = this.hass?.connected;
    const entryId = this.panel?.config?.config_entry_id;
    const userId = this.hass?.user?.id;
    const metadataLanguage = this.hass?.language;
    const languageChanged = this.metadataLanguage !== metadataLanguage;
    this.metadataLanguage = metadataLanguage;
    if (
      connection !== this.connection ||
      connected !== this.connected ||
      userId !== this.userId ||
      entryId !== this.entryId
    ) {
      this.sessionGeneration++;
      this.requestId++;
      this.detailRequestId++;
      this.availabilityRequestId++;
      this.overview = undefined;
      this.profileId = undefined;
      this.history = [];
      this.suggestions = [];
      this.selected = undefined;
      this.localDetails = undefined;
      this.quickLogMedia = undefined;
      this.quickLogMessage = "";
      this.notice = "";
      this.busy = false;
      this.historyBusy = false;
      this.cancelPendingSearch();
      this.requestCheckGeneration++;
      this.requestChecks = {};
      this.jellyseerrUnconfigured = false;
      this.connection = connection;
      this.connected = connected;
      this.userId = userId;
      this.entryId = entryId;
      void this.loadWorkspace().then(() => {
        if (this.state === "ready" && this.section === "discover" && this.discoverQuery.trim()) {
          void this.search();
        } else if (this.state === "ready" && this.section === "discover") {
          void this.loadDiscover();
        }
      });
    } else if (languageChanged && this.hass && entryId && this.state === "ready") {
      if (this.selected) {
        void this.openMedia(this.selected);
      } else if (this.section === "discover" && this.discoverQuery.trim()) {
        void this.search();
      } else if (this.section === "overview") {
        void this.loadSuggestions(this.hass, entryId, this.history);
      }
    }
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.sessionGeneration++;
    this.busy = false;
    this.historyBusy = false;
    this.requestId++;
    this.availabilityRequestId++;
    this.detailRequestId++;
    this.cancelPendingSearch();
    this.requestCheckGeneration++;
    if (this.animationTimer) clearTimeout(this.animationTimer);
  }

  connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) {
      void this.loadWorkspace().then(() => {
        if (this.state === "ready" && this.section === "discover" &&
          this.discoverQuery.trim() && this.searchState === "loading") {
          void this.search();
        } else if (this.state === "ready" && this.section === "discover" &&
          !this.discoverQuery.trim()) {
          void this.loadDiscover();
        }
      });
    }
  }

  private async loadWorkspace(silent = false): Promise<void> {
    const requestId = ++this.requestId;
    const hass = this.hass;
    const entryId = this.panel?.config?.config_entry_id;
    if (!silent) {
      this.overview = undefined;
      this.profileId = undefined;
    }
    if (!hass || !entryId) {
      this.state = hass && !entryId ? "error" : "loading";
      return;
    }
    if (!hass.connected) {
      this.state = "offline";
      return;
    }
    if (!silent) this.state = "loading";
    try {
      const overview = await getOverview(hass, entryId);
      const profileId = overview.profile.id;
      const [library, watchlist, history, recentLibrary, recentWatchlist, requests] =
        await Promise.all([
          getCollection(hass, entryId, profileId, "library"),
          getCollection(hass, entryId, profileId, "watchlist"),
          getDetailedHistory(hass, entryId, profileId),
          getRecentCollection(hass, entryId, profileId, "library"),
          getRecentCollection(hass, entryId, profileId, "watchlist"),
          getRequests(hass, entryId, profileId),
        ]);
      if (requestId !== this.requestId || !this.isConnected) return;
      this.overview = overview;
      this.profileId = profileId;
      this.library = library;
      this.watchlist = watchlist;
      this.history = history;
      this.recentLibrary = recentLibrary;
      this.recentWatchlist = recentWatchlist;
      this.requests = requests;
      this.state = "ready";
      if (this.section === "overview") {
        void this.loadCollectionArtwork(hass, entryId, this.overviewMedia());
        void this.loadSuggestions(hass, entryId, history);
      } else if (this.section === "library" || this.section === "watchlist") {
        void this.loadCollectionArtwork(
          hass,
          entryId,
          this.section === "library" ? library : watchlist,
        );
      } else if (this.section === "history" || this.section === "requests") {
        void this.loadCollectionArtwork(
          hass, entryId,
          this.section === "history" ? history.map((item) => item.media) : requests.map((item) => item.media),
        );
      }
      if (this.section === "availability") {
        void this.loadAvailabilityItems(hass, entryId, profileId);
      }
      if (this.section === "discover" && !this.discoverQuery.trim()) {
        void this.loadDiscover();
      }
    } catch {
      if (requestId !== this.requestId || !this.isConnected) return;
      if (silent && this.hass?.connected) {
        this.notice = `${this.notice ? `${this.notice} ` : ""}${localize(this.hass, "Could not refresh CineTrack data. Try refreshing again.")}`;
      } else {
        this.state = this.hass?.connected ? "error" : "offline";
      }
    }
  }

  private async loadSuggestions(
    hass: Hass, entryId: string, history: ViewingHistoryItem[],
  ): Promise<void> {
    const requestId = this.requestId;
    const latest = history?.[0]?.media;
    const tmdb = latest?.external_ids.find((id) => id.namespace === "tmdb");
    if (!latest || !tmdb) {
      this.suggestions = [];
      return;
    }
    try {
      const details = await getMetadata(hass, entryId, latest.media_type, tmdb.value);
      if (requestId === this.requestId && this.section === "overview" && this.isConnected &&
        hass.language === this.hass?.language) {
        this.suggestions = details.recommendations;
      }
    } catch {
      if (requestId === this.requestId && hass.language === this.hass?.language) this.suggestions = [];
    }
  }

  private navigate(section: Section): void {
    if (section === this.section && !this.selected) return;
    if (this.section === "availability" && section !== "availability") this.availabilityRequestId++;
    this.selected = undefined;
    this.localDetails = undefined;
    this.metadataDetails = undefined;
    this.notice = "";
    this.previewKey = undefined;
    this.section = section;
    if (this.state === "ready" && (section === "library" || section === "watchlist")) {
      const hass = this.hass;
      const entryId = this.panel?.config?.config_entry_id;
      if (hass && entryId) {
        void this.loadCollectionArtwork(
          hass,
          entryId,
          section === "library" ? this.library : this.watchlist,
        );
      }
    }
    if (this.state === "ready" && section === "overview") {
      const hass = this.hass;
      const entryId = this.panel?.config?.config_entry_id;
      if (hass && entryId) {
        void this.loadCollectionArtwork(hass, entryId, this.overviewMedia());
        void this.loadSuggestions(hass, entryId, this.history);
      }
    }
    if (this.state === "ready" && section === "discover" && !this.discoverQuery.trim()) {
      void this.loadDiscover();
    }
    if (this.state === "ready" && (section === "history" || section === "requests")) {
      const hass = this.hass;
      const entryId = this.panel?.config?.config_entry_id;
      if (hass && entryId) {
        void this.loadCollectionArtwork(
          hass, entryId,
          section === "history" ? this.history.map((item) => item.media) : this.requests.map((item) => item.media),
        );
      }
    }
    if (this.state === "ready" && section === "availability") {
      const hass = this.hass;
      const entryId = this.panel?.config?.config_entry_id;
      if (hass && entryId && this.profileId) {
        void this.loadAvailabilityItems(hass, entryId, this.profileId);
      }
    }
  }

  private async refresh(): Promise<void> {
    if (["overview", "history", "availability", "requests"].includes(this.section) && !this.selected) {
      this.collectionArtworkRequestId++;
      this.collectionArtwork = {};
    }
    await this.loadWorkspace();
    if (this.selected) await this.openMedia(this.selected);
  }

  private overviewMedia(): Media[] {
    const items = [
      ...this.history.slice(0, 5).map((entry) => entry.media),
      ...this.recentWatchlist.slice(0, 5).map((entry) => entry.media),
      ...this.recentLibrary.slice(0, 5).map((entry) => entry.media),
    ];
    return [...new Map(items.map((media) => [media.id, media])).values()];
  }

  private async refreshCollection(): Promise<void> {
    if (this.collectionRefreshBusy) return;
    const hass = this.hass;
    const entryId = this.panel?.config?.config_entry_id;
    if (!hass || !entryId) return;
    this.collectionRefreshBusy = true;
    this.collectionArtworkRequestId++;
    this.collectionArtwork = {};
    try {
      await this.loadWorkspace(true);
    } finally {
      this.collectionRefreshBusy = false;
    }
  }

  private async loadCollectionArtwork(
    hass: Hass,
    entryId: string,
    items: Media[],
  ): Promise<void> {
    const requestId = ++this.collectionArtworkRequestId;
    const missingArtwork = [...new Map(items.map((media) => [media.id, media])).values()].filter((media) =>
      !Object.prototype.hasOwnProperty.call(this.collectionArtwork, media.id) &&
      media.external_ids.some((id) => id.namespace === "tmdb"),
    );
    for (let index = 0; index < missingArtwork.length; index += 6) {
      const batch = await Promise.all(
        missingArtwork.slice(index, index + 6).map(async (media) => {
          const tmdbId = media.external_ids.find((id) => id.namespace === "tmdb")?.value;
          if (!tmdbId) return [media.id, null] as const;
          try {
            const details = await getMetadata(hass, entryId, media.media_type, tmdbId);
            return [media.id, details.summary.poster_path] as const;
          } catch {
            return [media.id, null] as const;
          }
        }),
      );
      if (requestId !== this.collectionArtworkRequestId || !this.isConnected) return;
      this.collectionArtwork = {
        ...this.collectionArtwork,
        ...Object.fromEntries(batch),
      };
    }
  }

  private collectionMediaCard(media: Media): MediaCard {
    const posterPath = this.collectionArtwork[media.id];
    return {
      ...localMediaCard(media),
      ...(posterPath ? { poster_path: posterPath } : {}),
    };
  }

  private openSidebar(): void {
    this.dispatchEvent(new Event("hass-toggle-menu", { bubbles: true, composed: true }));
  }

  private async openMedia(media: MediaCard): Promise<void> {
    this.previewKey = undefined;
    this.selected = media;
    this.localDetails = undefined;
    this.metadataDetails = undefined;
    this.selectedAvailability = undefined;
    this.selectedAvailabilityError = undefined;
    this.selectedAvailabilityState = "idle";
    this.selectedJellyseerr = undefined;
    this.selectedJellyseerrError = undefined;
    this.selectedJellyseerrState = "idle";
    this.notice = "";
    this.detailState = "loading";
    const requestId = ++this.detailRequestId;
    const hass = this.hass;
    const entryId = this.panel?.config?.config_entry_id;
    const profileId = this.profileId;
    if (!hass || !entryId || !profileId || !hass.connected) {
      this.detailState = "error";
      return;
    }
    const external = media.external_ids?.find((id) => id.namespace === "tmdb")
      ?? (media.external_id ? { namespace: "tmdb", value: media.external_id } : undefined);
    try {
      let localMediaId = media.id;
      if (!localMediaId && external) {
        const found = await findLocalMedia(hass, entryId, profileId, media.media_type, external);
        if (found.media) localMediaId = found.media.id;
      }
      const localPromise = localMediaId
        ? getLocalDetails(hass, entryId, profileId, localMediaId)
        : Promise.resolve(undefined);
      const metadataPromise = external
        ? getMetadata(hass, entryId, media.media_type, external.value).catch(() => undefined)
        : Promise.resolve(undefined);
      const availabilityPromise: Promise<{
        availability?: AvailabilityDetails;
        error?: string;
      }> = external
        ? getAvailability(hass, entryId, media.media_type, external.value)
            .then((availability) => ({ availability }))
            .catch(() => ({ error: localize(this.hass, "Availability could not be checked. Try refreshing.") }))
        : Promise.resolve({});
      const jellyseerrPromise: Promise<{
        status?: JellyseerrStatus;
        error?: string;
      }> = external
        ? getJellyseerrStatus(
            hass, entryId, profileId, media.media_type, external.value,
          )
            .then((status) => ({ status }))
            .catch(() => ({ error: localize(this.hass, "Jellyseerr is unavailable. Local CineTrack tracking is unaffected.") }))
        : Promise.resolve({});
      const [local, metadata, availabilityResult, jellyseerrResult] = await Promise.all([
        localPromise, metadataPromise, availabilityPromise, jellyseerrPromise,
      ]);
      if (requestId !== this.detailRequestId || !this.isConnected) return;
      this.localDetails = local;
      this.metadataDetails = metadata;
      if (availabilityResult.availability) {
        this.selectedAvailability = availabilityResult.availability;
        this.selectedAvailabilityState = "ready";
      } else if (availabilityResult.error) {
        this.selectedAvailabilityError = availabilityResult.error;
        this.selectedAvailabilityState = "error";
      }
      if (jellyseerrResult.status) {
        this.selectedJellyseerr = jellyseerrResult.status;
        this.selectedJellyseerrState = jellyseerrResult.status.configured
          ? "ready"
          : "unconfigured";
      } else if (jellyseerrResult.error) {
        this.selectedJellyseerrError = jellyseerrResult.error;
        this.selectedJellyseerrState = "error";
      }
      this.detailState = "ready";
      if (external && !metadata) {
        this.notice = localize(this.hass, "TMDB details are unavailable. Your local tracking data is still available.");
      }
    } catch {
      if (requestId !== this.detailRequestId || !this.isConnected) return;
      this.detailState = "error";
    }
  }

  private cancelPendingSearch(): void {
    if (this.searchTimer) clearTimeout(this.searchTimer);
    this.searchTimer = undefined;
    this.searchRequestId++;
  }

  private updateSearchQuery(value: string, composing = false): void {
    this.discoverQuery = value;
    this.cancelPendingSearch();
    this.searchResults = undefined;
    this.searchPage = 1;
    this.previewKey = undefined;
    this.searchError = "";
    if (!value.trim()) {
      this.loadDiscover();
    } else {
      this.searchState = "loading";
      if (!composing) this.searchTimer = setTimeout(() => { void this.search(); }, 350);
    }
  }

  private changeDiscoverType(type: MediaType): void {
    if (this.discoverType === type) return;
    this.discoverType = type;
    void (this.discoverQuery.trim() ? this.search() : this.loadDiscover());
  }

  private async refreshDiscover(): Promise<void> {
    this.requestCheckGeneration++;
    this.requestChecks = {};
    this.jellyseerrUnconfigured = false;
    await Promise.all([
      this.loadWorkspace(true),
      this.discoverQuery.trim() ? this.search() : this.loadDiscover(),
    ]);
  }

  private async loadDiscover(page = 1): Promise<void> {
    this.cancelPendingSearch();
    const requestId = this.searchRequestId;
    const hass = this.hass;
    const entryId = this.panel?.config?.config_entry_id;
    if (!hass || !entryId || !hass.connected) {
      this.searchResults = undefined;
      this.searchState = "idle";
      return;
    }
    this.searchState = "loading";
    this.previewKey = undefined;
    this.searchError = "";
    this.searchPage = page;
    const mediaType = this.discoverType;
    try {
      const results = await discoverMetadata(hass, entryId, mediaType, page);
      if (requestId !== this.searchRequestId || !this.isConnected) return;
      this.searchResults = results;
      this.searchState = "ready";
    } catch {
      if (requestId !== this.searchRequestId || !this.isConnected) return;
      this.searchError = "TMDB discovery failed. Check your connection and try again.";
      this.searchState = "error";
    }
  }

  private async search(event?: SubmitEvent, page = 1): Promise<void> {
    event?.preventDefault();
    this.cancelPendingSearch();
    const requestId = this.searchRequestId;
    const queryText = this.discoverQuery.trim();
    const hass = this.hass;
    const entryId = this.panel?.config?.config_entry_id;
    if (!queryText) return this.loadDiscover(page);
    if (!hass || !entryId || !hass.connected) {
      this.searchResults = undefined;
      this.searchState = "idle";
      return;
    }
    this.searchState = "loading";
    this.previewKey = undefined;
    this.searchError = "";
    this.searchPage = page;
    const mediaType = this.discoverType;
    try {
      const results = await searchMetadata(hass, entryId, mediaType, queryText, page);
      if (requestId !== this.searchRequestId || !this.isConnected) return;
      this.searchResults = results;
      this.searchState = "ready";
    } catch {
      if (requestId !== this.searchRequestId || !this.isConnected) return;
      this.searchError = localize(this.hass, "TMDB search failed. Check your connection and try again.");
      this.searchState = "error";
    }
  }

  private async searchJellyseerrCatalog(event?: SubmitEvent): Promise<void> {
    event?.preventDefault();
    const queryText = this.jellyseerrQuery.trim();
    const hass = this.hass;
    const entryId = this.panel?.config?.config_entry_id;
    if (!queryText || !hass || !entryId) {
      this.jellyseerrSearchResults = [];
      this.jellyseerrSearchState = "idle";
      return;
    }
    this.jellyseerrSearchState = "loading";
    this.jellyseerrSearchError = "";
    try {
      const result = await searchJellyseerr(hass, entryId, queryText);
      this.jellyseerrSearchResults = result.items;
      this.jellyseerrSearchState = result.configured ? "ready" : "unconfigured";
    } catch {
      this.jellyseerrSearchError = localize(this.hass,
        "Jellyseerr could not be reached. Check the URL and API key in CineTrack configuration.");
      this.jellyseerrSearchState = "error";
    }
  }

  private async refreshRequestStatus(requestId: string): Promise<void> {
    const hass = this.hass;
    const entryId = this.panel?.config?.config_entry_id;
    if (!hass || !entryId || !this.profileId || this.busy) return;
    this.busy = true;
    try {
      const result = await refreshRequest(hass, entryId, this.profileId, requestId);
      this.notice = localize(this.hass, result.removed
        ? "The deleted Jellyseerr request was removed from CineTrack."
        : "Jellyseerr request status refreshed.");
      this.requestCheckGeneration++;
      this.requestChecks = {};
      await this.loadWorkspace(true);
    } catch {
      this.notice = localize(this.hass, "Could not confirm the request status. Check Jellyseerr before retrying.");
    } finally {
      this.busy = false;
    }
  }

  private async deleteRequest(item: RequestHistoryItem): Promise<void> {
    const hass = this.hass;
    const entryId = this.panel?.config?.config_entry_id;
    const profileId = this.profileId;
    if (!hass || !entryId || !profileId || !this.overview || this.busy) return;
    if (!window.confirm(localizeFormat(this.hass, "Cancel the request for {title} in Jellyseerr and remove its CineTrack record? This may affect other users.", { title: item.media.title }))) return;
    this.busy = true;
    try {
      await removeRequest(hass, entryId, profileId, this.overview.revision, item.request.id);
      this.notice = localize(this.hass, "The request was removed from Jellyseerr and CineTrack.");
      this.requestCheckGeneration++;
      this.requestChecks = {};
      await this.loadWorkspace(true);
    } catch {
      this.notice = localize(this.hass, "Could not confirm request removal. Refresh its status or check Jellyseerr before trying again.");
    } finally {
      this.busy = false;
    }
  }

  private onSelectMedia(event: Event): void {
    const detail = (event as CustomEvent<{ media: MediaCard }>).detail;
    if (detail?.media) void this.openMedia(detail.media);
  }

  private mediaKey(media: MediaCard): string {
    return `${media.media_type}:${media.external_id ?? media.id ?? ""}`;
  }

  private isUpcoming(media: MediaCard): boolean {
    const date = media.release_date;
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
    const parsed = new Date(`${date}T00:00:00Z`);
    if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) return false;
    return date > dateTimeLocal(new Date().toISOString()).slice(0, 10);
  }

  private matchesMedia(local: Media, media: MediaCard): boolean {
    return local.media_type === media.media_type &&
      (local.id === media.id || Boolean(media.external_id && local.external_ids.some(
        (id) => id.namespace === "tmdb" && id.value === media.external_id,
      )));
  }

  private isWatched(media: MediaCard): boolean {
    return this.history.some((entry) => this.matchesMedia(entry.media, media) &&
      (media.media_type === "movie" || (entry.viewing.season === null && entry.viewing.episode === null)));
  }

  private latestViewing(media: MediaCard): ViewingHistoryItem | undefined {
    let latest: ViewingHistoryItem | undefined;
    for (const entry of this.history) {
      if (!this.matchesMedia(entry.media, media)) continue;
      if (!latest || Date.parse(entry.viewing.watched_at) > Date.parse(latest.viewing.watched_at)) {
        latest = entry;
      }
    }
    return latest;
  }

  private requestStatusLabel(status: string): string {
    const labels: Record<string, TranslationKey> = {
      pending: "pending", approved: "approved", declined: "declined",
      available: "available", failed: "failed", unknown: "unknown",
      "partially available": "partially available", "being added": "being added",
      "pending in media server": "pending in media server",
    };
    const key = labels[status];
    return key ? localize(this.hass, key) : status;
  }

  private requestInfo(media: MediaCard): { label: string; uncertain: boolean } | undefined {
    const check = this.requestChecks[this.mediaKey(media)];
    const local = this.requests.find((item) =>
      item.request.provider === "jellyseerr" && this.matchesMedia(item.media, media));
    let status: string | null | undefined;
    let lastKnown = false;
    if (check && typeof check !== "string" && check.configured) {
      if (check.local_request_status === "unknown") {
        status = "unknown";
        lastKnown = true;
      } else if (check.library_status === "available") {
        status = "available";
      } else if (check.library_status === "partially_available") {
        status = "partially available";
      } else if (check.request_status && check.request_status !== "declined") {
        status = check.request_status;
      } else if (check.library_status === "processing" || check.library_status === "pending") {
        status = check.library_status === "processing" ? "being added" : "pending in media server";
      } else {
        status = check.local_request_status;
        lastKnown = Boolean(status);
      }
    } else {
      status = local?.request.status;
      lastKnown = Boolean(status);
    }
    if (status && !["declined", "failed"].includes(status)) {
      return { label: `${lastKnown ? localize(this.hass, "Last CineTrack request") : "Jellyseerr"}: ${this.requestStatusLabel(status)}`, uncertain: status === "unknown" };
    }
    if (check === "error") return { label: localize(this.hass, "Jellyseerr status unavailable"), uncertain: true };
    return undefined;
  }

  private async inspectMedia(event: Event): Promise<void> {
    const { media } = (event as CustomEvent<{ media: MediaCard }>).detail;
    const key = this.mediaKey(media);
    const hass = this.hass;
    const entryId = this.panel?.config?.config_entry_id;
    const profileId = this.profileId;
    if (this.isUpcoming(media) || !media.external_id || !hass?.connected || !entryId || !profileId ||
      this.jellyseerrUnconfigured || this.requestChecks[key]) return;
    const generation = this.requestCheckGeneration;
    this.requestChecks = { ...this.requestChecks, [key]: "loading" };
    try {
      let status = await getJellyseerrStatus(hass, entryId, profileId, media.media_type, media.external_id);
      if (generation !== this.requestCheckGeneration || !this.isConnected) return;
      if (status.configured && status.local_request_id && !status.request_status) {
        const result = await refreshRequest(hass, entryId, profileId, status.local_request_id);
        if (generation !== this.requestCheckGeneration || !this.isConnected) return;
        if (result.changed) {
          await this.loadWorkspace(true);
          status = await getJellyseerrStatus(hass, entryId, profileId, media.media_type, media.external_id);
        }
      }
      if (generation !== this.requestCheckGeneration || !this.isConnected) return;
      this.requestChecks = { ...this.requestChecks, [key]: status };
      if (!status.configured) this.jellyseerrUnconfigured = true;
    } catch {
      if (generation !== this.requestCheckGeneration || !this.isConnected) return;
      this.requestChecks = { ...this.requestChecks, [key]: "error" };
      this.notice = localize(this.hass, "Could not check or reconcile Jellyseerr status. Local tracking is unaffected.");
    }
  }

  private celebrateQuickAction(media: MediaCard, action: "watchlist" | "request"): void {
    if (this.animationTimer) clearTimeout(this.animationTimer);
    this.animatedQuickAction = { key: this.mediaKey(media), action };
    this.animationTimer = setTimeout(() => { this.animatedQuickAction = undefined; }, 700);
  }

  private async handleQuickAction(event: Event): Promise<void> {
    const { media, action } = (event as CustomEvent<{
      media: MediaCard; action: "watchlist" | "request" | "log";
    }>).detail;
    if (this.busy || (action !== "watchlist" && this.isUpcoming(media))) return;
    if (action === "log") {
      let metadataWarning = "";
      if (media.media_type === "tv") {
        const hass = this.hass;
        const entryId = this.panel?.config?.config_entry_id;
        const profileId = this.profileId;
        if (!hass?.connected || !entryId || !profileId) {
          this.notice = localize(this.hass, "Home Assistant is disconnected. Reconnect and try again.");
          return;
        }
        const generation = this.sessionGeneration;
        this.busy = true;
        try {
          let mediaId = media.id;
          const external = media.external_ids?.find((id) => id.namespace === "tmdb")
            ?? (media.external_id ? { namespace: "tmdb", value: media.external_id } : undefined);
          if (!mediaId && external) {
            const found = await findLocalMedia(hass, entryId, profileId, media.media_type, external);
            mediaId = found.media?.id;
          }
          const local = mediaId ? await getLocalDetails(hass, entryId, profileId, mediaId) : undefined;
          let metadata: MetadataDetails | undefined;
          if (external && local?.viewings.some((viewing) => viewing.season !== null)) {
            try {
              metadata = await getMetadata(hass, entryId, media.media_type, external.value);
            } catch {
              metadataWarning = localize(this.hass, "TMDB details are unavailable. Your local tracking data is still available.");
            }
          }
          if (generation !== this.sessionGeneration) return;
          this.quickLogEpisode = nextEpisode(local?.viewings ?? [], metadata?.seasons);
        } catch {
          if (generation !== this.sessionGeneration) return;
          this.notice = localize(this.hass, "Could not prepare this title for logging. Check the connection and try again.");
          return;
        } finally {
          if (generation === this.sessionGeneration) this.busy = false;
        }
      }
      this.quickLogMedia = media;
      this.quickLogResult = "form";
      this.quickLogMessage = metadataWarning;
      return;
    }
    const hass = this.hass;
    const entryId = this.panel?.config?.config_entry_id;
    const profileId = this.profileId;
    if (!hass || !entryId || !profileId || !hass.connected) {
      this.notice = localize(this.hass, "Home Assistant is disconnected. Reconnect and try again.");
      return;
    }
    const generation = this.sessionGeneration;
    this.busy = true;
    this.notice = "";
    let requestAttempted = false;
    let shouldCelebrate = false;
    const existing = action === "watchlist"
      ? this.watchlist.find((item) => this.matchesMedia(item, media))
      : undefined;
    try {
      if (action === "request") {
        if (!media.external_id) throw new Error("Missing TMDB reference");
        const status = await getJellyseerrStatus(hass, entryId, profileId, media.media_type, media.external_id);
        if (generation !== this.sessionGeneration) return;
        if (!status.configured) {
          this.notice = localize(this.hass, "Jellyseerr is not configured. Configure it in CineTrack options to request titles.");
          return;
        }
      }
      let target: { mediaId: string; revision: number };
      if (existing) {
        if (!media.external_id) throw new Error("Missing TMDB reference");
        const found = await findLocalMedia(hass, entryId, profileId, media.media_type, {
          namespace: "tmdb", value: media.external_id,
        });
        if (!found.media || found.media.id !== existing.id) throw new Error("Watchlist changed");
        target = { mediaId: found.media.id, revision: found.revision };
      } else {
        target = await this.resolveLocalMedia(hass, entryId, profileId, media);
      }
      if (generation !== this.sessionGeneration) return;
      if (action === "watchlist") {
        await mutate(hass, existing ? "collection/remove" : "watchlist/add", entryId, profileId, target.revision, {
          media_id: target.mediaId, ...(existing ? { kind: "watchlist" } : {}),
        });
        if (generation !== this.sessionGeneration) return;
        this.notice = localizeFormat(this.hass, existing ? "{title} was removed from your watchlist." : "{title} is on your watchlist.", { title: media.title });
        shouldCelebrate = true;
      } else {
        requestAttempted = true;
        const result = await createRequest(hass, entryId, profileId, target.revision, target.mediaId);
        if (generation !== this.sessionGeneration) return;
        const status = result.value?.status ?? "unknown";
        this.notice = status === "unknown"
          ? localize(this.hass, "The request outcome is unknown. Check Requests and refresh its status before trying again.")
          : localizeFormat(this.hass, "Jellyseerr request status for {title}: {status}.", { title: media.title, status: this.requestStatusLabel(status) });
        shouldCelebrate = ["pending", "approved", "available"].includes(status);
      }
      this.requestCheckGeneration++;
      this.requestChecks = {};
      await this.loadWorkspace(true);
      if (generation !== this.sessionGeneration) return;
      if (shouldCelebrate) this.celebrateQuickAction(media, action);
    } catch {
      if (generation !== this.sessionGeneration) return;
      this.notice = localize(this.hass, action === "request"
        ? requestAttempted
          ? "Could not confirm the Jellyseerr request. Check Requests and refresh its status before retrying."
          : "Jellyseerr could not be reached or the title could not be prepared. No request was submitted."
        : "Could not update your watchlist. Refresh and try again.");
    } finally {
      if (generation === this.sessionGeneration) this.busy = false;
    }
  }

  private async saveQuickLog(event: Event): Promise<void> {
    const media = this.quickLogMedia;
    const hass = this.hass;
    const entryId = this.panel?.config?.config_entry_id;
    const profileId = this.profileId;
    if (!media || !hass || !entryId || !profileId || this.busy) return;
    const generation = this.sessionGeneration;
    const detail = (event as CustomEvent<{
      watchedAt: string; rating?: number; season?: number; episode?: number;
    }>).detail;
    this.busy = true;
    this.quickLogMessage = "";
    let attempted = false;
    let saved = false;
    try {
      const target = await this.resolveLocalMedia(hass, entryId, profileId, media);
      if (generation !== this.sessionGeneration) return;
      const local = await getLocalDetails(hass, entryId, profileId, target.mediaId);
      if (generation !== this.sessionGeneration) return;
      attempted = true;
      const viewing = await mutate(hass, "viewing/record", entryId, profileId, local.revision, {
        media_id: target.mediaId,
        watched_at: detail.watchedAt,
        ...(detail.season !== undefined ? { season: detail.season, episode: detail.episode } : {}),
      });
      if (generation !== this.sessionGeneration) return;
      saved = true;
      this.quickLogResult = "saved";
      this.quickLogMessage = localize(this.hass, "Viewing saved in CineTrack.");
      if (detail.rating !== undefined) {
        await mutate(hass, local.rating ? "rating/update" : "rating/set", entryId, profileId, viewing.revision, {
          media_id: target.mediaId, value: detail.rating,
        });
        if (generation !== this.sessionGeneration) return;
        this.quickLogMessage = localize(this.hass, "Viewing and personal rating saved in CineTrack.");
      }
      await this.loadWorkspace();
    } catch {
      if (generation !== this.sessionGeneration) return;
      if (saved) {
        this.quickLogMessage = localize(this.hass, "The viewing was saved, but the rating could not be confirmed. Check your personal rating before changing it again.");
        await this.loadWorkspace();
      } else if (attempted) {
        this.quickLogResult = "uncertain";
        this.quickLogMessage = localize(this.hass, "The viewing could not be confirmed. Check History before trying again to avoid a duplicate.");
      } else {
        this.quickLogMessage = localize(this.hass, "Could not prepare this title for logging. Check the connection and try again.");
      }
    } finally {
      if (generation === this.sessionGeneration) this.busy = false;
    }
  }

  private async handleTrackingAction(event: Event): Promise<void> {
    const detail = (event as CustomEvent<Record<string, unknown>>).detail;
    if (!detail || !this.selected || this.busy) return;
    const generation = this.sessionGeneration;
    if (detail.action === "availability-refresh") {
      await this.refreshSelectedAvailability();
      return;
    }
    if (detail.action === "request-refresh") {
      const requestId = detail.requestId;
      const hass = this.hass;
      const entryId = this.panel?.config?.config_entry_id;
      if (typeof requestId !== "string" || !hass || !entryId || !this.profileId) return;
      this.busy = true;
      try {
        const result = await refreshRequest(hass, entryId, this.profileId, requestId);
        if (generation !== this.sessionGeneration) return;
        const message = localize(this.hass, result.removed
          ? "The deleted Jellyseerr request was removed from CineTrack."
          : "Jellyseerr request status refreshed.");
        await this.loadWorkspace();
        if (generation !== this.sessionGeneration) return;
        if (this.selected) await this.openMedia(this.selected);
        if (generation !== this.sessionGeneration) return;
        this.notice = message;
      } catch {
        if (generation !== this.sessionGeneration) return;
        this.notice = localize(this.hass, "Could not confirm the request status. Do not retry until Jellyseerr has been checked.");
      } finally {
        if (generation === this.sessionGeneration) this.busy = false;
      }
      return;
    }
    if (
      detail.action === "collection" &&
      detail.present === false &&
      !window.confirm(localizeFormat(this.hass,
        "Remove {title} from your {kind}? Viewing history and ratings will remain.",
        { title: this.selected.title, kind: detail.kind === "library" || detail.kind === "watchlist" ? localize(this.hass, detail.kind) : String(detail.kind) },
      ))
    ) return;
    if (detail.action === "remove-viewing" &&
      !window.confirm(localize(this.hass, "Remove this viewing session? This cannot be undone."))) return;
    if (detail.action === "rating" && detail.value === 0 &&
      !window.confirm(localize(this.hass, "Remove your personal rating?"))) return;

    const hass = this.hass;
    const entryId = this.panel?.config?.config_entry_id;
    const profileId = this.profileId;
    if (!hass || !entryId || !profileId || !this.overview) return;
    this.busy = true;
    this.notice = "";
    try {
      if (detail.action === "collection") {
        const kind = detail.kind as CollectionKind;
        const target = await this.ensureLocalMedia(hass, entryId, profileId);
        if (generation !== this.sessionGeneration) return;
        if (detail.present === true) {
          await mutate(
            hass, `${kind}/add`, entryId, profileId, target.revision,
            { media_id: target.mediaId },
          );
        } else {
          await mutate(
            hass, "collection/remove", entryId, profileId, this.overview.revision,
            { media_id: target.mediaId, kind },
          );
        }
      } else if (detail.action === "request") {
        const target = await this.ensureLocalMedia(hass, entryId, profileId);
        if (generation !== this.sessionGeneration) return;
        const result = await createRequest(
          hass, entryId, profileId, target.revision, target.mediaId,
        );
        if (generation !== this.sessionGeneration) return;
        const status = result.value?.status ?? "unknown";
        this.notice = status === "unknown"
          ? localize(this.hass, "The request outcome is unknown. Refresh its status before trying again.")
          : localizeFormat(this.hass, "Jellyseerr request status: {status}.", { status: this.requestStatusLabel(status) });
      } else if (detail.action === "rating") {
        const local = this.localDetails;
        if (!local) throw new Error("Missing local media");
        const mediaId = local.media.id;
        if (detail.value === 0) {
          await mutate(
            hass, "rating/remove", entryId, profileId, this.overview.revision,
            { media_id: mediaId },
          );
        } else {
          const command = local.rating ? "rating/update" : "rating/set";
          await mutate(
            hass, command, entryId, profileId, this.overview.revision,
            { media_id: mediaId, value: detail.value },
          );
        }
      } else if (detail.action === "record-viewing") {
        const target = await this.ensureLocalMedia(hass, entryId, profileId);
        if (generation !== this.sessionGeneration) return;
        await mutate(
          hass, "viewing/record", entryId, profileId, target.revision,
          {
            media_id: target.mediaId,
            watched_at: detail.watchedAt,
            ...(detail.season !== undefined ? { season: detail.season, episode: detail.episode } : {}),
          },
        );
      } else if (detail.action === "progress") {
        const mediaId = this.localDetails?.media.id;
        if (!mediaId) throw new Error("Missing local media");
        await mutate(
          hass, "progress/set", entryId, profileId, this.overview.revision,
          { media_id: mediaId, season: detail.season, episode: detail.episode },
        );
      } else if (detail.action === "edit-viewing") {
        const mediaId = this.localDetails?.media.id;
        if (!mediaId) throw new Error("Missing local media");
        await mutate(
          hass, "viewing/update", entryId, profileId, this.overview.revision,
          { viewing_id: detail.viewingId, watched_at: detail.watchedAt },
        );
      } else if (detail.action === "remove-viewing") {
        const mediaId = this.localDetails?.media.id;
        if (!mediaId) throw new Error("Missing local media");
        await mutate(
          hass, "viewing/remove", entryId, profileId, this.overview.revision,
          { viewing_id: detail.viewingId },
        );
      }
      if (generation !== this.sessionGeneration) return;
      this.notice = localize(this.hass, detail.action === "record-viewing" && this.selected?.media_type === "movie"
        ? "Viewing saved in CineTrack. To log it on Letterboxd, use the Letterboxd link and complete the entry there."
        : "Your changes have been saved.");
      await this.loadWorkspace();
      if (generation !== this.sessionGeneration) return;
      if (this.selected) await this.openMedia(this.selected);
    } catch {
      if (generation !== this.sessionGeneration) return;
      this.notice = localize(this.hass, detail.action === "request"
        ? "Could not confirm the Jellyseerr request. Refresh request status before retrying."
        : "Could not save your change. Your data may have changed; refresh and try again.");
    } finally {
      if (generation === this.sessionGeneration) this.busy = false;
    }
  }

  private async ensureLocalMedia(
    hass: Hass, entryId: string, profileId: string,
  ): Promise<{ mediaId: string; revision: number }> {
    if (this.localDetails) {
      return { mediaId: this.localDetails.media.id, revision: this.overview!.revision };
    }
    if (!this.selected) throw new Error("Missing selected title");
    return this.resolveLocalMedia(hass, entryId, profileId, this.selected);
  }

  private async resolveLocalMedia(
    hass: Hass, entryId: string, profileId: string, media: MediaCard,
  ): Promise<{ mediaId: string; revision: number }> {
    const external = media.external_ids?.find((id) => id.namespace === "tmdb")
      ?? (media.external_id ? { namespace: "tmdb", value: media.external_id } : undefined);
    if (!external) throw new Error("A provider reference is required for this title");
    const found = await findLocalMedia(
      hass, entryId, profileId, media.media_type, external,
    );
    if (found.media) return { mediaId: found.media.id, revision: found.revision };
    const created = await mutate<Media>(
      hass,
      "media/create",
      entryId,
      profileId,
      found.revision,
      {
        title: media.title,
        media_type: media.media_type,
        external_ids: [external],
      },
    );
    if (!created.value) throw new Error("Media creation returned no record");
    return { mediaId: created.value.id, revision: created.revision };
  }

  private async refreshSelectedAvailability(): Promise<void> {
    if (!this.selected) return;
    const external = this.selected.external_ids?.find((id) => id.namespace === "tmdb")
      ?? (this.selected.external_id
        ? { namespace: "tmdb", value: this.selected.external_id }
        : undefined);
    const hass = this.hass;
    const entryId = this.panel?.config?.config_entry_id;
    if (!external || !hass || !entryId || !hass.connected) return;
    const requestId = this.detailRequestId;
    this.selectedAvailabilityState = "loading";
    this.selectedAvailabilityError = undefined;
    try {
      const availability = await getAvailability(
        hass, entryId, this.selected.media_type, external.value, true,
      );
      if (requestId !== this.detailRequestId || !this.isConnected) return;
      this.selectedAvailability = availability;
      this.selectedAvailabilityState = "ready";
    } catch {
      if (requestId !== this.detailRequestId || !this.isConnected) return;
      this.selectedAvailabilityError = localize(this.hass, "Availability could not be refreshed. Try again later.");
      this.selectedAvailabilityState = "error";
    }
  }

  private async loadAvailabilityItems(
    hass: Hass, entryId: string, profileId: string,
  ): Promise<void> {
    const requestId = ++this.availabilityRequestId;
    this.availabilityChecks = {};
    this.availabilityServerChecks = {};
    const activeRequests = this.requests.filter((item) =>
      ["pending", "approved", "available", "unknown"].includes(item.request.status),
    );
    const media = [...new Map(
      [...this.library, ...this.watchlist, ...activeRequests.map((item) => item.media)]
        .map((item) => [item.id, item]),
    ).values()];
    this.availabilityMedia = media;
    this.availabilityState = "ready";
    void this.loadCollectionArtwork(hass, entryId, media);
    void this.loadAvailabilityStatuses(hass, entryId, profileId, media, requestId);
  }

  private async loadAvailabilityStatuses(
    hass: Hass, entryId: string, profileId: string, media: Media[], generation: number,
  ): Promise<void> {
    let serverUnconfigured = false;
    const referenced = media.filter((item) => item.external_ids.some((id) => id.namespace === "tmdb"));
    for (let index = 0; index < referenced.length; index += 4) {
      if (generation !== this.availabilityRequestId || !this.isConnected) return;
      const batch = referenced.slice(index, index + 4);
      await Promise.all(batch.map(async (item) => {
        await Promise.all([
          this.checkAvailability(item),
          serverUnconfigured
            ? Promise.resolve()
            : this.checkAvailabilityServer(hass, entryId, profileId, item, generation),
        ]);
      }));
      if (generation !== this.availabilityRequestId || !this.isConnected) return;
      if (batch.some((item) => {
        const status = this.availabilityServerChecks[item.id];
        return status && typeof status !== "string" && !status.configured;
      })) {
        serverUnconfigured = true;
      }
    }
  }

  private async checkAvailabilityServer(
    hass: Hass, entryId: string, profileId: string, media: Media, generation: number,
  ): Promise<void> {
    const tmdb = media.external_ids.find((id) => id.namespace === "tmdb");
    if (!tmdb) return;
    const requestId = (this.availabilityServerCheckIds.get(media.id) ?? 0) + 1;
    this.availabilityServerCheckIds.set(media.id, requestId);
    this.availabilityServerChecks = { ...this.availabilityServerChecks, [media.id]: "loading" };
    try {
      const status = await getJellyseerrStatus(hass, entryId, profileId, media.media_type, tmdb.value);
      if (generation !== this.availabilityRequestId || this.availabilityServerCheckIds.get(media.id) !== requestId || !this.isConnected) return;
      this.availabilityServerChecks = { ...this.availabilityServerChecks, [media.id]: status };
    } catch {
      if (generation !== this.availabilityRequestId || this.availabilityServerCheckIds.get(media.id) !== requestId || !this.isConnected) return;
      this.availabilityServerChecks = { ...this.availabilityServerChecks, [media.id]: "error" };
    }
  }

  private async refreshAvailabilityRow(media: Media, refresh: boolean): Promise<void> {
    const hass = this.hass;
    const entryId = this.panel?.config?.config_entry_id;
    const profileId = this.profileId;
    if (!hass || !entryId || !profileId) return;
    await Promise.all([
      this.checkAvailability(media, refresh),
      this.checkAvailabilityServer(hass, entryId, profileId, media, this.availabilityRequestId),
    ]);
  }

  private async checkAvailability(media: Media, refresh = false): Promise<void> {
    const external = media.external_ids.find((id) => id.namespace === "tmdb");
    const hass = this.hass;
    const entryId = this.panel?.config?.config_entry_id;
    if (!external || !hass || !entryId || !hass.connected) return;
    const generation = this.availabilityRequestId;
    const requestId = (this.availabilityCheckIds.get(media.id) ?? 0) + 1;
    this.availabilityCheckIds.set(media.id, requestId);
    this.availabilityChecks = {
      ...this.availabilityChecks,
      [media.id]: { state: "loading" },
    };
    try {
      const availability = await getAvailability(
        hass, entryId, media.media_type, external.value, refresh,
      );
      if (generation !== this.availabilityRequestId || this.availabilityCheckIds.get(media.id) !== requestId || !this.isConnected) return;
      this.availabilityChecks = {
        ...this.availabilityChecks,
        [media.id]: { state: "ready", availability },
      };
    } catch {
      if (generation !== this.availabilityRequestId || this.availabilityCheckIds.get(media.id) !== requestId || !this.isConnected) return;
      this.availabilityChecks = {
        ...this.availabilityChecks,
        [media.id]: { state: "error" },
      };
    }
  }

  private async onHistoryRemove(event: Event): Promise<void> {
    const detail = (event as CustomEvent<{ viewingId: string }>).detail;
    if (!detail?.viewingId || !this.overview || !this.profileId) return;
    if (!window.confirm(localize(this.hass, "Remove this viewing session? This cannot be undone."))) return;
    const hass = this.hass;
    const entryId = this.panel?.config?.config_entry_id;
    if (!hass || !entryId || this.historyBusy) return;
    const generation = this.sessionGeneration;
    this.historyBusy = true;
    this.notice = "";
    try {
      await mutate(
        hass, "viewing/remove", entryId, this.profileId, this.overview.revision,
        { viewing_id: detail.viewingId },
      );
      if (generation !== this.sessionGeneration) return;
      this.notice = localize(this.hass, "Viewing session removed.");
      await this.loadWorkspace();
    } catch {
      if (generation !== this.sessionGeneration) return;
      this.notice = localize(this.hass, "Could not remove the viewing. Refresh and try again.");
    } finally {
      if (generation === this.sessionGeneration) this.historyBusy = false;
    }
  }

  private async onHistoryEdit(event: Event): Promise<void> {
    const detail = (event as CustomEvent<{ viewingId: string; watchedAt: string }>).detail;
    if (!detail?.viewingId || !this.overview || !this.profileId) return;
    const hass = this.hass;
    const entryId = this.panel?.config?.config_entry_id;
    if (!hass || !entryId || this.historyBusy) return;
    const generation = this.sessionGeneration;
    this.historyBusy = true;
    this.notice = "";
    try {
      await mutate(
        hass, "viewing/update", entryId, this.profileId, this.overview.revision,
        { viewing_id: detail.viewingId, watched_at: detail.watchedAt },
      );
      if (generation !== this.sessionGeneration) return;
      this.notice = localize(this.hass, "Viewing session updated.");
      await this.loadWorkspace();
    } catch {
      if (generation !== this.sessionGeneration) return;
      this.notice = localize(this.hass, "Could not update the viewing. Refresh and try again.");
    } finally {
      if (generation === this.sessionGeneration) this.historyBusy = false;
    }
  }

  private collectionItems(): Media[] {
    return this.section === "library" ? this.library : this.watchlist;
  }

  private filteredMedia(): Media[] {
    const items = this.collectionItems().filter((media) => {
      if (this.filterType !== "all" && media.media_type !== this.filterType) return false;
      if (this.filterQuery && !media.title.toLocaleLowerCase().includes(this.filterQuery.toLocaleLowerCase())) return false;
      return this.filterStatus === "all" ||
        (this.filterStatus === "watched" ? this.isWatched(media) : !this.isWatched(media));
    });
    const added = new Map(
      (this.section === "library" ? this.recentLibrary : this.recentWatchlist)
        .map((item, index) => [item.media.id, index]),
    );
    return items.sort((a, b) => {
      if (this.sortOrder === "title") return a.title.localeCompare(b.title);
      if (this.sortOrder === "type") return a.media_type.localeCompare(b.media_type) || a.title.localeCompare(b.title);
      return (added.get(a.id) ?? Number.MAX_SAFE_INTEGER) - (added.get(b.id) ?? Number.MAX_SAFE_INTEGER);
    });
  }

  private statusFor(media: Media): string {
    const viewing = this.latestViewing(media)?.viewing;
    if (media.media_type === "tv" && viewing && viewing.season !== null && viewing.episode !== null) {
      return `S${viewing.season} E${viewing.episode}`;
    }
    if (this.section === "watchlist") {
      if (!viewing) return "";
      return localize(this.hass, "Watched");
    }
    if (media.media_type === "tv") {
      return this.isWatched(media) ? localize(this.hass, "Watched") : localize(this.hass, this.history.some((entry) => entry.media.id === media.id) ? "Episode logged" : "Unstarted");
    }
    return localize(this.hass, this.isWatched(media) ? "Watched" : "Unwatched");
  }

  private cardFromSummary(summary: MetadataPage["items"][number]): MediaCard {
    return metadataMediaCard(summary);
  }

  private renderState(icon: string, title: string, text: string, retry = false) {
    return html`<div class="state" role="status">
      <div class="state-icon"><ha-icon icon=${icon}></ha-icon></div>
      <div><h2>${title}</h2><p class="muted">${text}</p></div>
      ${retry ? html`<button class="retry" @click=${this.refresh}>${localize(this.hass, "Try again")}</button>` : nothing}
    </div>`;
  }

  private renderOverview() {
    if (!this.overview) return nothing;
    const t = (text: TranslationKey) => localize(this.hass, text);
    const counts = this.overview.counts;
    const stats = [
      { label: t("In your library"), value: counts.library, icon: "mdi:movie-open-outline" },
      { label: t("On your watchlist"), value: counts.watchlist, icon: "mdi:bookmark-outline" },
      { label: t("Titles watched"), value: counts.watched, icon: "mdi:check-circle-outline" },
      { label: t("Viewing sessions"), value: counts.viewings, icon: "mdi:history" },
    ];
    const watched = this.history.slice(0, 5);
    return html`
      <div class="summary">${stats.map((stat) => html`<div class="stat"><ha-icon icon=${stat.icon}></ha-icon><strong>${stat.value}</strong><span>${stat.label}</span></div>`)}</div>
      <div class="subhead"><h2>${t("Recently watched")}</h2><button @click=${() => this.navigate("history")}>${t("All history")}</button></div>
      ${watched.length ? html`<div class="rail">${watched.map((entry) => html`<cinetrack-media-tile .hass=${this.hass} .media=${this.collectionMediaCard(entry.media)} .posterOnly=${true} status=${formatHassDate(this.hass, entry.viewing.diary_date ?? entry.viewing.watched_at)} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : html`<div class="empty">${t("Your viewing history will show up here after your first viewing.")}</div>`}
      <div class="subhead"><h2>${t("Watchlist highlights")}</h2><button @click=${() => this.navigate("watchlist")}>${t("View watchlist")}</button></div>
      ${this.recentWatchlist.length ? html`<div class="rail">${this.recentWatchlist.slice(0, 5).map((entry) => html`<cinetrack-media-tile .hass=${this.hass} .media=${this.collectionMediaCard(entry.media)} .posterOnly=${true} status=${formatHassDate(this.hass, entry.added_at)} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : html`<div class="empty">${t("Your watchlist is empty. Search for a title in Discover to add one.")}</div>`}
      <div class="subhead"><h2>${t("Recently added")}</h2><button @click=${() => this.navigate("library")}>${t("Open library")}</button></div>
      ${this.recentLibrary.length ? html`<div class="rail">${this.recentLibrary.slice(0, 5).map((entry) => html`<cinetrack-media-tile .hass=${this.hass} .media=${this.collectionMediaCard(entry.media)} .posterOnly=${true} status=${formatHassDate(this.hass, entry.added_at)} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : html`<div class="empty">${t("Your library is empty. Add a title from Discover to get started.")}</div>`}
      ${this.suggestions.length ? html`<div class="subhead"><h2>${t("Suggested for you")}</h2></div><div class="rail">${this.suggestions.slice(0, 6).map((summary) => html`<cinetrack-media-tile .hass=${this.hass} .media=${this.cardFromSummary(summary)} .posterOnly=${true} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : nothing}
      ${this.suggestions.length || this.overviewMedia().some((media) => media.external_ids.some((id) => id.namespace === "tmdb")) ? html`<p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${tmdbLogoUrl} alt="The Movie Database" loading="lazy"></a> · ${t(tmdbNotice)} ${t("Poster images load from TMDB's image host and may disclose your IP address to it.")}</p>` : nothing}
    `;
  }

  private renderCollection() {
    const items = this.filteredMedia();
    const t = (text: TranslationKey) => localize(this.hass, text);
    return html`
      <div class="toolbar collection-toolbar">
        <form class="discover-search collection-search" @submit=${(event: SubmitEvent) => event.preventDefault()}>
          <label for="collection-search">${t("Search this collection")}</label>
          <div class="search-field">
            <input id="collection-search" type="search" .value=${this.filterQuery}
              @input=${(event: InputEvent) => { this.filterQuery = (event.target as HTMLInputElement).value; }}
              placeholder=${t("Search by title")}>
            ${this.filterQuery ? html`<button type="button" aria-label=${t("Clear search")} title=${t("Clear search")}
              @click=${() => { this.filterQuery = ""; this.shadowRoot?.querySelector<HTMLInputElement>("#collection-search")?.focus(); }}><ha-icon icon="mdi:close"></ha-icon></button>` : nothing}
            <button type="submit" aria-label=${t("Search collection")} title=${t("Search collection")}><ha-icon icon="mdi:magnify"></ha-icon></button>
          </div>
        </form>
        <button type="button" class="action collection-refresh refresh-control" aria-label=${t("Refresh collection")} title=${t("Refresh collection")}
          ?disabled=${this.collectionRefreshBusy} @click=${this.refreshCollection}><ha-icon icon="mdi:refresh"></ha-icon></button>
        <label>${t("Type")}<select .value=${this.filterType} @change=${(event: Event) => { this.filterType = (event.target as HTMLSelectElement).value as "all" | MediaType; }}><option value="all">${t("All titles")}</option><option value="movie">${t("Movies")}</option><option value="tv">${t("TV shows")}</option></select></label>
        ${this.section === "library" ? html`<label>${t("Viewing status")}<select .value=${this.filterStatus} @change=${(event: Event) => { this.filterStatus = (event.target as HTMLSelectElement).value as "all" | "watched" | "unwatched"; }}><option value="all">${t("All")}</option><option value="watched">${t("Watched")}</option><option value="unwatched">${t("Unwatched")}</option></select></label>` : nothing}
        <label>${t("Sort")}<select .value=${this.sortOrder} @change=${(event: Event) => { this.sortOrder = (event.target as HTMLSelectElement).value as SortOrder; }}><option value="recent">${t("Recently added")}</option><option value="title">${t("Title")}</option><option value="type">${t("Media type")}</option></select></label>
      </div>
      ${items.length ? html`<div class="media-grid">${items.map((media) => html`<cinetrack-media-tile .hass=${this.hass} .media=${this.collectionMediaCard(media)} .posterOnly=${true} status=${this.statusFor(media)} @select-media=${this.onSelectMedia}></cinetrack-media-tile>`)}</div>` : html`<div class="empty">${t(this.collectionItems().length ? "No titles match these filters." : this.section === "library" ? "Your library is empty. Find a movie or show in Discover." : "Your watchlist is empty. Find a movie or show in Discover.")}</div>`}
    `;
  }

  private renderDiscover() {
    const t = (text: TranslationKey) => localize(this.hass, text);
    return html`
      <form class="search-form discover-form" @submit=${(event: SubmitEvent) => this.search(event)}>
        <div class="discover-search">
          <label for="discover-search">${t("Search movies and shows")}</label>
          <div class="search-field">
            <input id="discover-search" type="search" maxlength="500" .value=${this.discoverQuery}
              @input=${(event: InputEvent) => this.updateSearchQuery((event.target as HTMLInputElement).value, event.isComposing)}
              @compositionend=${(event: CompositionEvent) => this.updateSearchQuery((event.target as HTMLInputElement).value)}
              placeholder=${t("Search by title")}>
            ${this.discoverQuery ? html`<button type="button" aria-label=${t("Clear search")} title=${t("Clear search")}
              @click=${() => { this.updateSearchQuery(""); this.shadowRoot?.querySelector<HTMLInputElement>("#discover-search")?.focus(); }}><ha-icon icon="mdi:close"></ha-icon></button>` : nothing}
            <button type="submit" aria-label=${t("Search")} title=${t("Search")}><ha-icon icon="mdi:magnify"></ha-icon></button>
          </div>
        </div>
        <button type="button" class="action discover-refresh refresh-control" aria-label=${t("Refresh search and library")} title=${t("Refresh search and library")} @click=${this.refreshDiscover}><ha-icon icon="mdi:refresh"></ha-icon></button>
        <div class="search-type" role="group" aria-label=${t("Media type")}>
          <button type="button" aria-pressed=${this.discoverType === "movie"} @click=${() => this.changeDiscoverType("movie")}><ha-icon icon="mdi:movie-open-outline" aria-hidden="true"></ha-icon>${t("Movies")}</button>
          <button type="button" aria-pressed=${this.discoverType === "tv"} @click=${() => this.changeDiscoverType("tv")}><ha-icon icon="mdi:television" aria-hidden="true"></ha-icon>${t("TV shows")}</button>
        </div>
      </form>
      ${this.searchState === "loading" ? this.renderState("mdi:loading", this.discoverQuery.trim() ? t("Searching TMDB") : t("Loading recommendations"), this.discoverQuery.trim() ? t("Looking for matching titles.") : t("Loading popular titles from TMDB.")) : nothing}
      ${this.searchState === "error" ? html`<div class="empty error" role="alert">${this.searchError}<button class="retry" @click=${() => this.discoverQuery.trim() ? this.search() : this.loadDiscover()}>${t("Try again")}</button></div>` : nothing}
      ${this.searchState === "ready" && this.searchResults?.items.length
        ? html`${this.discoverQuery.trim() ? nothing : html`<h2>${this.discoverType === "movie" ? t("Recommended movies") : t("Recommended TV shows")}</h2>`}<div class="media-grid discover-grid">${this.searchResults.items.map((item) => {
            const media = this.cardFromSummary(item);
            return html`<cinetrack-media-tile .hass=${this.hass} .media=${media} .quickActions=${true}
              .preview=${this.previewKey === this.mediaKey(media)} .busy=${this.busy}
              .inWatchlist=${this.watchlist.some((local) => this.matchesMedia(local, media))}
              .inLibrary=${this.library.some((local) => this.matchesMedia(local, media))}
              .seen=${this.isWatched(media)}
              .upcoming=${this.isUpcoming(media)} .requestInfo=${this.requestInfo(media)}
              .animateAction=${this.animatedQuickAction?.key === this.mediaKey(media) ? this.animatedQuickAction.action : undefined}
              @inspect-media=${this.inspectMedia}
              @preview-media=${(event: Event) => { this.previewKey = this.mediaKey(media); void this.inspectMedia(event); }}
              @quick-action=${this.handleQuickAction}
              @select-media=${this.onSelectMedia}></cinetrack-media-tile>`;
          })}</div>
          <div class="pagination"><button class="action" ?disabled=${this.searchPage <= 1} @click=${() => this.search(undefined, this.searchPage - 1)}>${t("Previous")}</button><span>${t("Page")} ${this.searchResults.page} ${t("of")} ${this.searchResults.total_pages}</span><button class="action" ?disabled=${this.searchPage >= this.searchResults.total_pages} @click=${() => this.search(undefined, this.searchPage + 1)}>${t("Next")}</button></div>` : nothing}
      ${this.searchState === "ready" && !this.searchResults?.items.length
        ? html`<div class="empty">${t(this.discoverQuery.trim() ? "No results found. Try another title." : "No recommendations available. Try again later.")}</div>`
        : nothing}
      ${this.searchState === "idle" ? html`<div class="empty">${t("Search TMDB to find a movie or TV show. Your local library is not changed until you choose an action on a title.")}</div>` : nothing}
      <p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${tmdbLogoUrl} alt="The Movie Database" loading="lazy"></a> · ${t(tmdbNotice)} ${t("Poster images load from TMDB's image host and may disclose your IP address to it.")}</p>
    `;
  }

  private renderHistory() {
    const seen = new Set<string>();
    return html`
      <cinetrack-letterboxd-import .hass=${this.hass}
        .entryId=${this.entryId} .profileId=${this.profileId}
        @diary-imported=${(event: CustomEvent<{ count: number }>) => {
          this.notice = localizeFormat(this.hass, "Imported {count} viewing sessions. Personal ratings were not changed.", { count: event.detail.count });
          void this.loadWorkspace();
        }}></cinetrack-letterboxd-import>
      ${this.history.length
        ? html`<div class="history-list">${this.history.map((item) => {
          const lastLogged = !seen.has(item.media.id);
          seen.add(item.media.id);
          return html`<cinetrack-viewing-row .item=${item} .hass=${this.hass}
            .posterPath=${this.collectionArtwork[item.media.id]} .lastLogged=${lastLogged}
            .busy=${this.historyBusy} @open-media=${this.onSelectMedia} @remove-viewing=${this.onHistoryRemove} @edit-viewing=${this.onHistoryEdit}></cinetrack-viewing-row>`;
        })}</div>`
        : html`<div class="empty">${localize(this.hass, "No viewings yet. Record each watch session on a title's detail page; rewatches are saved as separate sessions.")}</div>`}
      ${this.renderPosterAttribution(this.history.map((item) => item.media))}
    `;
  }

  private renderPosterAttribution(items: Media[]) {
    return items.some((media) => media.external_ids.some((id) => id.namespace === "tmdb"))
      ? html`<p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${tmdbLogoUrl} alt="The Movie Database" loading="lazy"></a> · ${localize(this.hass, tmdbNotice)} ${localize(this.hass, "Poster images load from TMDB's image host and may disclose your IP address to it.")}</p>`
      : nothing;
  }

  private renderRequests() {
    const t = (text: TranslationKey) => localize(this.hass, text);
    const stateLabel = (status: RequestHistoryItem["request"]["status"]): string => t(({
      pending: "Pending approval",
      approved: "Approved · not yet available",
      declined: "Declined",
      available: "Available",
      failed: "Failed",
      unknown: "Outcome not confirmed",
    } as const)[status]);
    return html`
      <section class="request-search">
        <h2>${t("Search Jellyseerr")}</h2>
        <p class="muted">${t("Search Jellyseerr's catalog and see whether a title is already in your media server library.")}</p>
        <form class="search-form" @submit=${(event: SubmitEvent) => this.searchJellyseerrCatalog(event)}>
          <label>${t("Search movies and TV shows")}
            <input type="search" required maxlength="200" .value=${this.jellyseerrQuery}
              @input=${(event: InputEvent) => { this.jellyseerrQuery = (event.target as HTMLInputElement).value; }}>
          </label>
          <button type="submit" class="action" ?disabled=${this.jellyseerrSearchState === "loading"}>
            ${t(this.jellyseerrSearchState === "loading" ? "Searching…" : "Search Jellyseerr")}
          </button>
        </form>
        ${this.jellyseerrSearchState === "unconfigured"
          ? html`<p class="empty">${t("Jellyseerr is optional and is not configured. Set it up in Settings › Devices & services › CineTrack › Configure.")}</p>`
          : nothing}
        ${this.jellyseerrSearchState === "error"
          ? html`<p class="empty error" role="alert">${this.jellyseerrSearchError}</p>`
          : nothing}
        ${this.jellyseerrSearchState === "ready" && this.jellyseerrSearchResults.length
          ? html`<div class="media-grid">${this.jellyseerrSearchResults.map((item) => {
            const status = item.library_status === "available"
              ? t("Available in library")
              : item.library_status === "partially_available"
                ? t("Partially available")
                : item.library_status === "processing"
                  ? t("Being added")
                  : item.request_status
                    ? `${t("Request")} ${this.requestStatusLabel(item.request_status)}`
                    : t("Not in library");
            return html`<cinetrack-media-tile
              .hass=${this.hass}
              .media=${{
                media_type: item.media_type,
                title: item.title,
                overview: item.overview,
                release_date: item.release_date,
                poster_path: item.poster_path,
                external_id: item.external_id,
              }}
              status=${status}
              @select-media=${this.onSelectMedia}
            ></cinetrack-media-tile>`;
          })}</div>`
          : this.jellyseerrSearchState === "ready"
            ? html`<p class="empty">${t("No Jellyseerr results found.")}</p>`
            : nothing}
      </section>
      <div class="subhead"><h2>${t("Your requests")}</h2></div>
      ${this.requests.length
        ? html`<div class="availability-list">${this.requests.map((item) => html`
          <article class="availability-card">
            <cinetrack-row-poster .mediaType=${item.media.media_type} .posterPath=${this.collectionArtwork[item.media.id]}></cinetrack-row-poster>
            <div>
              <button class="availability-title" @click=${() => this.openMedia(localMediaCard(item.media))}>
                ${item.media.title}
              </button>
              <p>${t(item.request.request_type === "movie" ? "Movie" : "TV show")} · ${stateLabel(item.request.status)}</p>
              <p>${t("Created")} ${formatHassDateTime(this.hass, item.request.created_at)}</p>
            </div>
            <div class="request-actions">
              <button class="action refresh-control" aria-label="${t("Refresh request for")} ${item.media.title}" title=${t("Refresh request")} ?disabled=${this.busy}
                @click=${() => this.refreshRequestStatus(item.request.id)}><ha-icon icon="mdi:refresh"></ha-icon></button>
              <button class="action" aria-label="${t("Delete request for")} ${item.media.title}" title=${t("Delete request")} ?disabled=${this.busy}
                @click=${() => this.deleteRequest(item)}><ha-icon icon="mdi:delete-outline"></ha-icon></button>
            </div>
          </article>
        `)}</div>`
        : html`<p class="empty">${t("No CineTrack requests yet. Search Jellyseerr or request a title from its detail page.")}</p>`}
      ${this.renderPosterAttribution(this.requests.map((item) => item.media))}
    `;
  }

  private availabilitySummary(media: Media, check?: AvailabilityCheck): string {
    if (!media.external_ids.some((id) => id.namespace === "tmdb")) return localize(this.hass, "No TMDB reference");
    if (!check) return localize(this.hass, "Availability not yet checked");
    if (check.state === "loading") return localize(this.hass, "Checking availability…");
    if (check.state === "error") return localize(this.hass, "Could not check availability");
    if (availabilityIsStale(check.availability)) {
      return localizeFormat(this.hass, "Last checked {date}; refresh to confirm", { date: formatHassDateTime(this.hass, check.availability.fetched_at) });
    }
    const providers = check.availability.providers;
    if (providers.some((provider) => provider.included_in_subscription)) {
      return localizeFormat(this.hass, "Available through your subscription in {region}", { region: check.availability.region });
    }
    return localizeFormat(this.hass, "No matching subscriptions in {region}", { region: check.availability.region });
  }

  private availabilityMatchesFilter(media: Media): boolean {
    if (this.availabilityQuery &&
      !media.title.toLocaleLowerCase().includes(this.availabilityQuery.toLocaleLowerCase())) {
      return false;
    }
    const check = this.availabilityChecks[media.id];
    if (this.availabilityFilter === "all") return true;
    if (this.availabilityFilter === "unavailable") return check?.state === "error";
    if (!check || check.state !== "ready") return false;
    if (availabilityIsStale(check.availability)) return false;
    const matches = check.availability.providers.some((provider) => provider.included_in_subscription);
    if (this.availabilityFilter === "my-subscriptions") {
      return matches;
    }
    return !matches;
  }

  private renderAvailability() {
    const t = (text: TranslationKey) => localize(this.hass, text);
    if (this.availabilityState === "loading") {
      return this.renderState("mdi:loading", t("Loading titles"), t("Getting your local CineTrack titles."));
    }
    if (this.availabilityState === "error") {
      return this.renderState("mdi:alert-circle-outline", t("Could not load titles"), t("Your local titles could not be loaded. Try again."), true);
    }
    const items = this.availabilityMedia.filter((media) => this.availabilityMatchesFilter(media));
    const filters: [AvailabilityFilter, TranslationKey][] = [
      ["all", "All titles"],
      ["my-subscriptions", "My subscriptions"],
      ["no-matching", "No matching subscriptions"],
      ["unavailable", "Availability check failed"],
    ];
    return html`
      <div class="toolbar">
        <label>${t("Search titles")}<input type="search" .value=${this.availabilityQuery}
          @input=${(event: InputEvent) => { this.availabilityQuery = (event.target as HTMLInputElement).value; }}></label>
        <label>${t("Availability")}<select @change=${(event: Event) => {
          this.availabilityFilter = (event.target as HTMLSelectElement).value as AvailabilityFilter;
        }}>
          ${filters.map(([value, label]) => html`<option value=${value} ?selected=${value === this.availabilityFilter}>${t(label)}</option>`)}
        </select></label>
      </div>
      ${items.length ? html`<div class="availability-list">
        ${items.map((media) => {
          const check = this.availabilityChecks[media.id];
          const hasTmdb = media.external_ids.some((id) => id.namespace === "tmdb");
          const canRefresh = check?.state === "ready";
          const forceRefresh = check?.state === "ready" || check?.state === "error";
          const actionLabel = t(check?.state === "loading" ? "Checking availability"
            : canRefresh ? "Refresh availability"
            : check?.state === "error" ? "Retry availability"
            : hasTmdb ? "Check availability" : "No TMDB ID");
          const server = this.availabilityServerChecks[media.id];
          const remote = server && typeof server !== "string" && server.configured ? server : undefined;
          const localRequest = this.requests.find((item) =>
            item.media.id === media.id &&
            ["pending", "approved", "available", "unknown"].includes(item.request.status),
          );
          const requestStatus = remote?.request_status && remote.request_status !== "declined"
            ? `${t("Jellyseerr request")}: ${this.requestStatusLabel(remote.request_status)}`
            : localRequest ? `${t("Last recorded request")}: ${this.requestStatusLabel(localRequest.request.status)}` : undefined;
          const serverStatusKey = remote?.library_status === "available" ? "Available on media server"
            : remote?.library_status === "partially_available" ? "Partially available on media server"
            : remote?.library_status === "processing" ? "Processing on media server"
            : remote?.library_status === "pending" ? "Pending on media server"
            : remote && (!remote.library_status || remote.library_status === "unknown") ? "Media server status unknown"
            : server === "error" ? "Jellyseerr status unavailable" : undefined;
          const serverStatus = serverStatusKey ? t(serverStatusKey) : undefined;
          const matchingProviders = check?.state === "ready"
            ? check.availability.providers.filter((provider) => provider.included_in_subscription)
            : [];
          return html`<article class="availability-card">
            <cinetrack-row-poster .mediaType=${media.media_type} .posterPath=${this.collectionArtwork[media.id]}></cinetrack-row-poster>
            <div>
              <button class="availability-title" @click=${() => this.openMedia(localMediaCard(media))}>${media.title}</button>
              <p>${t(media.media_type === "movie" ? "Movie" : "TV show")} · ${this.availabilitySummary(media, check)}</p>
              ${requestStatus || serverStatus ? html`<div class="availability-badges">
                ${requestStatus ? html`<span class="availability-badge" title=${requestStatus}><ha-icon icon="mdi:download-outline"></ha-icon>${requestStatus}</span>` : nothing}
                ${serverStatus ? html`<span class="availability-badge" title="${serverStatus} (${t("via Jellyseerr")})"><ha-icon icon=${server === "error" || remote?.library_status === "unknown" || (remote && !remote.library_status) ? "mdi:alert-circle-outline" : "mdi:play-network-outline"}></ha-icon>${serverStatus}</span>` : nothing}
              </div>` : nothing}
              ${matchingProviders.length && check?.state === "ready"
                ? html`<div class="provider-list">${matchingProviders.map((provider) => html`
                    <p>${artworkUrl(provider.logo_path, "w92") ? html`<img src=${artworkUrl(provider.logo_path, "w92")} alt="" loading="lazy" referrerpolicy="no-referrer" @error=${(event: Event) => { (event.currentTarget as HTMLImageElement).hidden = true; }}>` : nothing}<strong>${provider.name}</strong> · ${t("Included in your subscription")}</p>
                  `)}</div>
                  ${check.availability.link ? html`<a href=${check.availability.link} target="_blank" rel="noopener noreferrer">${t("View options on TMDB ↗")}</a>` : nothing}`
                : nothing}
              ${check?.state === "error" ? html`<p role="alert">${t("Provider data could not be refreshed; no availability conclusion is available.")}</p>` : nothing}
            </div>
            <button class="action refresh-control" type="button" aria-label="${actionLabel} ${t("for")} ${media.title}" title=${actionLabel} ?disabled=${!hasTmdb || check?.state === "loading"}
              @click=${() => this.refreshAvailabilityRow(media, forceRefresh)}>
              <ha-icon icon=${check?.state === "loading" ? "mdi:loading" : forceRefresh ? "mdi:refresh" : "mdi:television-play"}></ha-icon>
            </button>
          </article>`;
        })}
      </div>` : html`<div class="empty">${this.availabilityMedia.length
        ? t("No titles match this availability filter.")
        : t("No titles in your library, watchlist, or active requests.")}</div>`}
      <p class="attribution">
        <a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${tmdbLogoUrl} alt="The Movie Database" loading="lazy"></a>
        · ${t(tmdbNotice)} ${t("Streaming availability data provided by")}
        <a href="https://www.justwatch.com/" target="_blank" rel="noopener noreferrer">JustWatch</a>.
        ${t("Availability varies by region and may be incomplete. Posters and provider logos load from TMDB's image host and may disclose your IP address.")}
      </p>
    `;
  }

  private renderDetails() {
    if (this.detailState === "loading") {
      return this.renderState("mdi:loading", localize(this.hass, "Loading title"), localize(this.hass, "Getting metadata and personal tracking details."));
    }
    if (this.detailState === "error" || !this.selected) {
      return this.renderState("mdi:alert-circle-outline", localize(this.hass, "Title unavailable"), localize(this.hass, "Could not load this title. Try again."), true);
    }
    return html`
      ${this.notice ? html`<p class="notice" role="status">${this.notice}</p>` : nothing}
      <button class="action detail-back" @click=${() => { this.selected = undefined; this.localDetails = undefined; this.metadataDetails = undefined; }}>← ${localize(this.hass, "Back to")} ${localize(this.hass, navigation.find((item) => item.id === this.section)!.label)}</button>
      <cinetrack-media-detail
        .hass=${this.hass}
        .media=${this.selected}
        .local=${this.localDetails}
        .metadata=${this.metadataDetails}
        .availability=${this.selectedAvailability}
        .availabilityState=${this.selectedAvailabilityState}
        .availabilityError=${this.selectedAvailabilityError}
        .jellyseerr=${this.selectedJellyseerr}
        .jellyseerrState=${this.selectedJellyseerrState}
        .jellyseerrError=${this.selectedJellyseerrError}
        .busy=${this.busy}
        @tracking-action=${this.handleTrackingAction}
        @select-media=${this.onSelectMedia}
      ></cinetrack-media-detail>
    `;
  }

  private renderCredits() {
    const t = (text: TranslationKey) => localize(this.hass, text);
    return html`
      <section class="credits-page" aria-label=${t("CineTrack credits")}>
        <article class="credit-card">
          <h2>CineTrack on GitHub</h2>
          <p>Explore the project, report issues, or suggest improvements.</p>
          <p>I'm primarily a C# developer, not a Python or TypeScript developer. I use AI to help set up and maintain CineTrack.</p>
          <div class="credit-actions">
            <a class="action" href="https://github.com/rick2909/CineTrack" target="_blank" rel="noopener noreferrer"><ha-icon icon="mdi:github" aria-hidden="true"></ha-icon>${t("CineTrack repository")}</a>
            <a class="action" href="https://github.com/rick2909/CineTrack/issues" target="_blank" rel="noopener noreferrer"><ha-icon icon="mdi:alert-circle-outline" aria-hidden="true"></ha-icon>${t("Report an issue or request a feature")}</a>
            <a class="action" href="https://github.com/rick2909/CineTrack/discussions" target="_blank" rel="noopener noreferrer"><ha-icon icon="mdi:forum-outline" aria-hidden="true"></ha-icon>${t("Join the discussion")}</a>
          </div>
          <span class="credit-version">${t("Version")} ${manifest.version}</span>
        </article>
        <article class="credit-card">
          <h2>${t("Movie and TV data")}</h2>
          <a class="credit-logo" href="https://www.themoviedb.org" target="_blank" rel="noopener noreferrer">
            <img src=${tmdbLogoUrl} alt="The Movie Database">
          </a>
          <p>${t(tmdbNotice)}</p>
        </article>
        <article class="credit-card">
          <h2>${t("Streaming availability")}</h2>
          <p>${t("Availability data is provided by JustWatch via TMDB.")}</p>
          <a href="https://www.justwatch.com/" target="_blank" rel="noopener noreferrer">JustWatch</a>
        </article>
      </section>
    `;
  }

  private renderContent() {
    if (this.state === "loading") return this.renderState("mdi:loading", localize(this.hass, "Loading CineTrack"), localize(this.hass, "Connecting to your library."));
    if (this.state === "offline") return this.renderState("mdi:cloud-off-outline", localize(this.hass, "Connection lost"), localize(this.hass, "Waiting for Home Assistant to reconnect."));
    if (this.state === "error") return this.renderState("mdi:alert-circle-outline", localize(this.hass, "Could not load CineTrack"), localize(this.hass, "Check that the integration is available, then try again."), true);
    if (this.selected) return this.renderDetails();
    if (this.section === "overview") return this.renderOverview();
    if (this.section === "discover") return this.renderDiscover();
    if (this.section === "library" || this.section === "watchlist") return this.renderCollection();
    if (this.section === "history") return this.renderHistory();
    if (this.section === "availability") return this.renderAvailability();
    if (this.section === "requests") return this.renderRequests();
    if (this.section === "credits") return this.renderCredits();
    const placeholder = placeholders[this.section];
    return placeholder
      ? this.renderState(placeholder.icon, localize(this.hass, placeholder.title), localize(this.hass, placeholder.text))
      : nothing;
  }

  protected render() {
    const selected = this.selected
      ? { label: this.selected.title }
      : { label: localize(this.hass, navigation.find((item) => item.id === this.section)!.label) };
    return html`
      <header>
        ${this.narrow ? html`<button class="menu" type="button" aria-label=${localize(this.hass, "Open Home Assistant navigation menu")} @click=${this.openSidebar}><ha-icon icon="mdi:menu"></ha-icon></button>` : nothing}
        <div class="brand"><ha-icon icon="mdi:movie-open-play-outline"></ha-icon> CineTrack</div>
      </header>
      <div class="layout">
        <nav aria-label=${localize(this.hass, "CineTrack navigation")}>
          <div class="nav-label">${localize(this.hass, "Your cinema")}</div>
          <div class="nav-items">${navigation.map((item) => html`<button type="button" class="nav-button" aria-current=${item.id === this.section ? "page" : nothing} @click=${() => this.navigate(item.id)}><ha-icon icon=${item.icon}></ha-icon><span>${localize(this.hass, item.label)}</span></button>`)}</div>
        </nav>
        <main>
          ${!this.selected || this.detailState !== "ready" ? html`<div class="heading"><h1>${selected.label}</h1>${this.state === "ready" && !this.selected && this.section !== "discover" && this.section !== "library" && this.section !== "watchlist" && this.section !== "credits" && this.section !== "settings" ? html`<button type="button" class="refresh refresh-control" aria-label=${localize(this.hass, "Refresh")} title=${localize(this.hass, "Refresh")} @click=${this.refresh}><ha-icon icon="mdi:refresh"></ha-icon></button>` : nothing}</div>` : nothing}
          ${this.notice && !this.selected ? html`<p class="notice" role="status">${this.notice}</p>` : nothing}
          ${this.renderContent()}
        </main>
      </div>
      ${this.quickLogMedia ? html`<cinetrack-quick-log
        .hass=${this.hass} .media=${this.quickLogMedia} .busy=${this.busy}
        .suggestedEpisode=${this.quickLogEpisode}
        .result=${this.quickLogResult} .message=${this.quickLogMessage}
        @quick-log-save=${this.saveQuickLog}
        @quick-close=${() => { this.quickLogMedia = undefined; }}
      ></cinetrack-quick-log>` : nothing}`;
  }
}

if (!customElements.get("cinetrack-panel")) {
  customElements.define("cinetrack-panel", CineTrackPanel);
}
