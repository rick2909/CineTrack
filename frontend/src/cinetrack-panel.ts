import { LitElement, css, html, nothing } from "lit";
import { themeStyles } from "./theme";
import { getOverview, getCollection, type Hass, type Media, type Overview } from "./client";
import "./media-tile";

type Section = "overview" | "discover" | "library" | "watchlist" | "history" | "availability" | "requests" | "settings";
type PanelConfig = { config?: { config_entry_id?: string } };
type LoadState = "loading" | "ready" | "error" | "offline";

const navigation: { id: Section; label: string; icon: string }[] = [
  { id: "overview", label: "Overview", icon: "mdi:view-dashboard-outline" },
  { id: "discover", label: "Discover", icon: "mdi:compass-outline" },
  { id: "library", label: "My Library", icon: "mdi:movie-open-outline" },
  { id: "watchlist", label: "Watchlist", icon: "mdi:bookmark-outline" },
  { id: "history", label: "History", icon: "mdi:history" },
  { id: "availability", label: "Where to Watch", icon: "mdi:television-play" },
  { id: "requests", label: "Requests", icon: "mdi:inbox-arrow-down-outline" },
  { id: "settings", label: "Settings", icon: "mdi:cog-outline" },
];

const placeholders: Partial<Record<Section, { title: string; text: string; icon: string }>> = {
  discover: { title: "Discover something new", text: "Explore movies and shows here in a future update.", icon: "mdi:compass-outline" },
  history: { title: "Your viewing story", text: "A place for your viewing history is coming in a future update.", icon: "mdi:history" },
  availability: { title: "Find where to watch", text: "Streaming availability is not available yet.", icon: "mdi:television-play" },
  requests: { title: "Keep track of requests", text: "Requests are not available yet.", icon: "mdi:inbox-arrow-down-outline" },
  settings: { title: "CineTrack settings", text: "Manage your integration and TMDB key in Home Assistant under Settings › Devices & services › CineTrack.", icon: "mdi:cog-outline" },
};

export class CineTrackPanel extends LitElement {
  static properties = {
    hass: { attribute: false },
    panel: { attribute: false },
    narrow: { type: Boolean },
    section: { state: true },
    state: { state: true },
    overview: { state: true },
    items: { state: true },
  };

  declare hass?: Hass;
  declare panel?: PanelConfig;
  declare narrow: boolean;
  declare private section: Section;
  declare private state: LoadState;
  declare private overview?: Overview;
  declare private items: Media[];
  private requestId = 0;
  private connection?: Hass["connection"];
  private connected?: boolean;
  private entryId?: string;

  constructor() {
    super();
    this.narrow = false;
    this.section = "overview";
    this.state = "loading";
    this.items = [];
  }

  static styles = [
    themeStyles,
    css`
      :host { min-height: 100%; container-type: inline-size; }
      * { box-sizing: border-box; }
      header { display: flex; align-items: center; gap: 12px; min-height: 56px; padding: 0 20px; color: var(--app-header-text-color, var(--primary-text-color)); background: var(--app-header-background-color, var(--primary-background-color)); border-bottom: 1px solid var(--divider-color); }
      .brand { display: flex; align-items: center; gap: 10px; font-size: 1.15rem; font-weight: 600; letter-spacing: -.02em; }
      .brand ha-icon { color: var(--primary-color); }
      button { font: inherit; color: inherit; cursor: pointer; }
      .menu { border: 0; background: transparent; padding: 8px; border-radius: 8px; }
      .layout { max-width: 1440px; margin: auto; display: grid; grid-template-columns: 220px minmax(0, 1fr); min-height: calc(100vh - 56px); }
      nav { padding: 28px 12px; border-right: 1px solid var(--divider-color); }
      .nav-label, .eyebrow { color: var(--secondary-text-color); font-size: .72rem; font-weight: 700; text-transform: uppercase; letter-spacing: .1em; }
      .nav-label { padding: 0 12px 12px; }
      .nav-items { display: flex; flex-direction: column; gap: 4px; }
      .nav-button { display: flex; align-items: center; gap: 12px; width: 100%; padding: 11px 12px; border: 0; border-radius: 10px; background: transparent; color: var(--secondary-text-color); text-align: left; white-space: nowrap; }
      .nav-button:hover { background: var(--secondary-background-color, var(--card-background-color)); color: var(--primary-text-color); }
      .nav-button[aria-current="page"] { color: var(--primary-color); background: var(--secondary-background-color, var(--card-background-color)); font-weight: 600; }
      ha-icon { --mdc-icon-size: 21px; flex: none; }
      main { min-width: 0; padding: 36px clamp(20px, 4vw, 56px) 64px; }
      .heading { display: flex; align-items: end; justify-content: space-between; gap: 16px; margin-bottom: 28px; }
      h1 { margin: 8px 0 6px; font-size: clamp(1.7rem, 3vw, 2.4rem); line-height: 1.15; letter-spacing: -.035em; }
      .subtitle, .muted { color: var(--secondary-text-color); line-height: 1.5; margin: 0; }
      .summary { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
      .stat { border: 1px solid var(--divider-color); background: var(--card-background-color); border-radius: var(--ha-card-border-radius, 12px); padding: 20px; min-width: 0; }
      .stat ha-icon { color: var(--primary-color); }
      .stat strong { display: block; font-size: 1.75rem; margin: 14px 0 3px; }
      .stat span { color: var(--secondary-text-color); font-size: .88rem; }
      .section-title { margin: 36px 0 16px; font-size: 1.1rem; }
      .welcome, .state { border: 1px solid var(--divider-color); background: var(--card-background-color); border-radius: var(--ha-card-border-radius, 12px); }
      .welcome { display: flex; align-items: center; gap: 20px; padding: 24px; }
      .welcome-icon, .state-icon { color: var(--primary-color); background: var(--secondary-background-color, var(--primary-background-color)); border-radius: 16px; padding: 16px; display: flex; }
      .welcome h2, .state h2 { font-size: 1.1rem; margin: 0 0 8px; }
      .state { padding: 48px 24px; text-align: center; display: grid; justify-items: center; gap: 16px; }
      .state p { max-width: 440px; }
      .retry { padding: 9px 16px; border: 1px solid var(--primary-color); border-radius: 8px; color: var(--primary-color); background: transparent; }
      .refresh { border: 1px solid var(--divider-color); border-radius: 8px; background: var(--card-background-color); padding: 9px 14px; white-space: nowrap; }
      .media-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 20px; }
      :focus-visible { outline: 2px solid var(--primary-color); outline-offset: 3px; }
      @container (max-width: 800px) {
        .layout { display: block; }
        nav { padding: 12px 16px; border-right: 0; border-bottom: 1px solid var(--divider-color); overflow-x: auto; }
        .nav-label { display: none; }
        .nav-items { flex-direction: row; width: max-content; }
        .nav-button { width: auto; }
        main { padding-top: 28px; }
        .summary { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
      @container (max-width: 400px) {
        header { padding: 0 12px; }
        main { padding: 24px 16px 48px; }
        .stat { padding: 15px; }
        .welcome { align-items: flex-start; }
        .media-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
      }
    `,
  ];

  protected updated(): void {
    const connection = this.hass?.connection;
    const connected = this.hass?.connected;
    const entryId = this.panel?.config?.config_entry_id;
    if (connection !== this.connection || connected !== this.connected || entryId !== this.entryId) {
      this.connection = connection;
      this.connected = connected;
      this.entryId = entryId;
      void this.load();
    }
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.requestId++;
  }

  connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) void this.load();
  }

  private async load(): Promise<void> {
    const requestId = ++this.requestId;
    const hass = this.hass;
    const entryId = this.panel?.config?.config_entry_id;
    this.overview = undefined;
    this.items = [];
    if (!hass || !entryId) {
      this.state = hass && !entryId ? "error" : "loading";
      return;
    }
    if (!hass.connected) {
      this.state = "offline";
      return;
    }
    this.state = "loading";
    try {
      const overview = await getOverview(hass, entryId);
      const items = this.section === "library" || this.section === "watchlist"
        ? await getCollection(hass, entryId, overview.profile.id, this.section)
        : [];
      if (requestId !== this.requestId || !this.isConnected) return;
      this.overview = overview;
      this.items = items;
      this.state = "ready";
    } catch {
      if (requestId !== this.requestId || !this.isConnected) return;
      this.state = this.hass?.connected ? "error" : "offline";
    }
  }

  private navigate(section: Section): void {
    if (section === this.section) return;
    this.section = section;
    void this.load();
  }

  private openSidebar(): void {
    this.dispatchEvent(new Event("hass-toggle-menu", { bubbles: true, composed: true }));
  }

  private renderState(icon: string, title: string, text: string, retry = false) {
    return html`<div class="state" role="status">
      <div class="state-icon"><ha-icon icon=${icon}></ha-icon></div>
      <div><h2>${title}</h2><p class="muted">${text}</p></div>
      ${retry ? html`<button class="retry" @click=${this.load}>Try again</button>` : nothing}
    </div>`;
  }

  private renderContent() {
    if (this.state === "loading") return this.renderState("mdi:loading", "Loading CineTrack", "Connecting to your library.");
    if (this.state === "offline") return this.renderState("mdi:cloud-off-outline", "Connection lost", "Waiting for Home Assistant to reconnect.");
    if (this.state === "error") return this.renderState("mdi:alert-circle-outline", "Could not load CineTrack", "Check that the integration is available, then try again.", true);
    if (this.section === "overview" && this.overview) {
      const counts = this.overview.counts;
      const stats = [
        { label: "In your library", value: counts.library, icon: "mdi:movie-open-outline" },
        { label: "On your watchlist", value: counts.watchlist, icon: "mdi:bookmark-outline" },
        { label: "Titles watched", value: counts.watched, icon: "mdi:check-circle-outline" },
        { label: "Viewing sessions", value: counts.viewings, icon: "mdi:history" },
      ];
      return html`
        <div class="summary">${stats.map((stat) => html`<div class="stat"><ha-icon icon=${stat.icon}></ha-icon><strong>${stat.value}</strong><span>${stat.label}</span></div>`)}</div>
        <h2 class="section-title">Your collection, your way</h2>
        <div class="welcome"><div class="welcome-icon"><ha-icon icon="mdi:movie-open-play-outline"></ha-icon></div><div><h2>Make room for your next favorite</h2><p class="muted">Your library, watchlist, and viewing history stay yours, right here in Home Assistant.</p></div></div>`;
    }
    if (this.section === "library" || this.section === "watchlist") {
      if (!this.items.length) return this.renderState("mdi:movie-open-outline", this.section === "library" ? "Your library is empty" : "Your watchlist is empty", "Titles you add will appear here.");
      return html`<div class="media-grid">${this.items.map((item) => html`<cinetrack-media-tile .media=${item}></cinetrack-media-tile>`)}</div>`;
    }
    const placeholder = placeholders[this.section];
    return placeholder ? this.renderState(placeholder.icon, placeholder.title, placeholder.text) : nothing;
  }

  protected render() {
    const selected = navigation.find((item) => item.id === this.section)!;
    return html`
      <header>
        ${this.narrow ? html`<button class="menu" type="button" aria-label="Open Home Assistant navigation menu" @click=${this.openSidebar}><ha-icon icon="mdi:menu"></ha-icon></button>` : nothing}
        <div class="brand"><ha-icon icon="mdi:movie-open-play-outline"></ha-icon> CineTrack</div>
      </header>
      <div class="layout">
        <nav aria-label="CineTrack navigation">
          <div class="nav-label">Your cinema</div>
          <div class="nav-items">${navigation.map((item) => html`<button type="button" class="nav-button" aria-current=${item.id === this.section ? "page" : nothing} @click=${() => this.navigate(item.id)}><ha-icon icon=${item.icon}></ha-icon><span>${item.label}</span></button>`)}</div>
        </nav>
        <main>
          <div class="heading"><div><div class="eyebrow">CineTrack / ${selected.label}</div><h1>${selected.label}</h1><p class="subtitle">${this.section === "overview" ? "A little space for everything you watch." : "Your movies and shows, in one place."}</p></div>${this.state === "ready" && (this.section === "overview" || this.section === "library" || this.section === "watchlist") ? html`<button class="refresh" @click=${this.load}>Refresh</button>` : nothing}</div>
          ${this.renderContent()}
        </main>
      </div>`;
  }
}

if (!customElements.get("cinetrack-panel")) {
  customElements.define("cinetrack-panel", CineTrackPanel);
}
