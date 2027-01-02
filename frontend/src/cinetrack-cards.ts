import { LitElement, css, html, nothing } from "lit";
import { availabilityCheckSummary, localize, type TranslationKey } from "./localize";
import {
  availabilityIsStale,
  formatHassDate,
  getAvailability,
  getCollection,
  getDetailedHistory,
  getOverview,
  getRecentCollection,
  getRequests,
  type Hass,
  type Media,
  type MediaType,
} from "./client";

type Kind = "watchlist" | "recent" | "available" | "random" | "requests";
type Filter = "all" | MediaType;
type Source = "both" | "library" | "watchlist";
interface CardConfig {
  type: string;
  title?: string;
  limit?: number;
  media_type?: Filter;
  source?: Source;
}
interface Row {
  key: string;
  title: string;
  subtitle: string;
  subtitleKey?: TranslationKey;
  subtitleDate?: string;
}
interface Entry {
  entry_id: string;
  state: string;
}

const cards: Record<Kind, { tag: string; name: TranslationKey; description: string }> = {
  watchlist: { tag: "cinetrack-watchlist-card", name: "CineTrack Watchlist", description: "Recently added watchlist titles." },
  recent: { tag: "cinetrack-recently-watched-card", name: "CineTrack Recently Watched", description: "Recent viewing sessions, including rewatches." },
  available: { tag: "cinetrack-subscriptions-card", name: "CineTrack Subscriptions", description: "Titles available through configured subscriptions." },
  random: { tag: "cinetrack-random-card", name: "CineTrack Random Recommendation", description: "Choose a random title from your library or watchlist." },
  requests: { tag: "cinetrack-requests-card", name: "CineTrack Pending Requests", description: "Local Jellyseerr request observations." },
};
const tmdbLogoUrl = new URL("./tmdb-logo.svg", import.meta.url).href;

function validateConfig(config: CardConfig): void {
  if (!config || typeof config !== "object" || typeof config.type !== "string" ||
      !Object.values(cards).some((item) => config.type === `custom:${item.tag}`)) {
    throw new Error("Invalid CineTrack card type");
  }
  if (config.title !== undefined && (typeof config.title !== "string" || config.title.length > 100)) {
    throw new Error("Title must be text of at most 100 characters");
  }
  if (config.limit !== undefined && (!Number.isInteger(config.limit) || config.limit < 1 || config.limit > 20)) {
    throw new Error("Limit must be an integer from 1 to 20");
  }
  if (config.media_type !== undefined && !["all", "movie", "tv"].includes(config.media_type)) {
    throw new Error("Invalid media type");
  }
  if (config.source !== undefined && !["both", "library", "watchlist"].includes(config.source)) {
    throw new Error("Invalid title source");
  }
}

class CineTrackCardEditor extends LitElement {
  static properties = { config: { state: true }, hass: { attribute: false } };
  declare private config?: CardConfig;
  declare hass?: Hass;

  setConfig(config: CardConfig): void {
    validateConfig(config);
    this.config = { ...config };
  }

  static styles = css`
    label { display: grid; gap: 5px; margin: 12px 0; color: var(--secondary-text-color); }
    input, select { font: inherit; color: var(--primary-text-color); background: var(--card-background-color); border: 1px solid var(--divider-color); border-radius: 6px; padding: 8px; }
  `;

  private updateField(key: "title" | "limit" | "media_type" | "source", value: string): void {
    if (!this.config) return;
    const updated = { ...this.config, [key]: key === "limit" ? Number(value) : value };
    try {
      validateConfig(updated);
    } catch {
      return;
    }
    this.config = updated;
    this.dispatchEvent(new CustomEvent("config-changed", {
      detail: { config: updated }, bubbles: true, composed: true,
    }));
  }

  protected render() {
    if (!this.config) return nothing;
    const random = this.config.type === `custom:${cards.random.tag}`;
    const t = (text: TranslationKey) => localize(this.hass, text);
    return html`
      <label>${t("Title")}<input .value=${this.config.title ?? ""} maxlength="100"
        @change=${(event: Event) => this.updateField("title", (event.target as HTMLInputElement).value)}></label>
      ${!random ? html`<label>${t("Maximum items")}<input type="number" min="1" max="20" .value=${String(this.config.limit ?? 5)}
        @change=${(event: Event) => this.updateField("limit", (event.target as HTMLInputElement).value)}></label>` : nothing}
      <label>${t("Media type")}<select .value=${this.config.media_type ?? "all"}
        @change=${(event: Event) => this.updateField("media_type", (event.target as HTMLSelectElement).value)}>
        <option value="all">${t("Movies and TV shows")}</option><option value="movie">${t("Movies")}</option><option value="tv">${t("TV shows")}</option>
      </select></label>
      ${random ? html`<label>${t("Choose from")}<select .value=${this.config.source ?? "both"}
        @change=${(event: Event) => this.updateField("source", (event.target as HTMLSelectElement).value)}>
        <option value="both">${t("Library and watchlist")}</option><option value="library">${t("Library")}</option><option value="watchlist">${t("Watchlist")}</option>
      </select></label>` : nothing}
    `;
  }
}

class CineTrackCard extends LitElement {
  static properties = { hass: { attribute: false }, config: { state: true }, state: { state: true }, rows: { state: true }, message: { state: true } };
  declare hass?: Hass;
  declare private config?: CardConfig;
  declare private state: "loading" | "ready" | "error" | "offline";
  declare private rows: Row[];
  declare private message: string;
  private connection?: object;
  private connected?: boolean;
  private userId?: string;
  private messageKey?: TranslationKey;
  private messageSummary?: { checked: number; total: number; failures: number };
  private generation = 0;
  private configChanged = false;

  constructor() {
    super();
    this.state = "loading";
    this.rows = [];
    this.message = "";
  }

  static getConfigElement(): HTMLElement {
    return document.createElement("cinetrack-card-editor");
  }

  static getStubConfig(): Partial<CardConfig> {
    return { limit: 5, media_type: "all" };
  }

  setConfig(config: CardConfig): void {
    validateConfig(config);
    this.config = { ...config };
    this.configChanged = true;
    this.requestUpdate();
  }

  getCardSize(): number { return 4; }
  getGridOptions() { return { columns: 6, min_columns: 3, rows: "auto" }; }

  connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) void this.load();
  }

  disconnectedCallback(): void {
    this.generation++;
    super.disconnectedCallback();
  }

  protected updated(): void {
    if (this.configChanged || this.connection !== this.hass?.connection ||
      this.connected !== this.hass?.connected || this.userId !== this.hass?.user?.id) {
      this.configChanged = false;
      this.connection = this.hass?.connection;
      this.connected = this.hass?.connected;
      this.userId = this.hass?.user?.id;
      void this.load();
    }
  }

  private get kind(): Kind {
    return (Object.keys(cards) as Kind[]).find((key) => this.config?.type === `custom:${cards[key].tag}`)!;
  }

  private matchesFilter(media: Media): boolean {
    return !this.config?.media_type || this.config.media_type === "all" ||
      this.config.media_type === media.media_type;
  }

  private async collections(hass: Hass, entry: string, profile: string, source: Source): Promise<Media[]> {
    const [library, watchlist] = await Promise.all([
      source !== "watchlist" ? getCollection(hass, entry, profile, "library") : Promise.resolve([]),
      source !== "library" ? getCollection(hass, entry, profile, "watchlist") : Promise.resolve([]),
    ]);
    return [...new Map([...library, ...watchlist].filter((media) => this.matchesFilter(media)).map((media) => [media.id, media])).values()];
  }

  private async load(): Promise<void> {
    const generation = ++this.generation;
    const hass = this.hass;
    const config = this.config;
    if (!hass || !config || !this.isConnected) return;
    this.rows = [];
    this.message = "";
    this.messageKey = undefined;
    this.messageSummary = undefined;
    if (!hass.connected) { this.state = "offline"; return; }
    this.state = "loading";
    try {
      const entries = await hass.callWS<Entry[]>({ type: "config_entries/get", domain: "cinetrack" });
      const active = entries.filter((entry) => entry.state === "loaded");
      if (active.length !== 1) throw new Error("CineTrack is not loaded");
      const entry = active[0].entry_id;
      const overview = await getOverview(hass, entry);
      if (generation !== this.generation || !this.isConnected) return;
      const profile = overview.profile.id;
      let rows: Row[] = [];
      let message = "";
      let messageKey: TranslationKey | undefined;
      let messageSummary: { checked: number; total: number; failures: number } | undefined;
      if (this.kind === "watchlist") {
        const items = await getRecentCollection(hass, entry, profile, "watchlist");
        rows = items.filter((item) => this.matchesFilter(item.media)).map((item) => ({
          key: item.media.id, title: item.media.title, subtitle: "", subtitleKey: item.media.media_type === "tv" ? "TV show" : "Movie",
        }));
      } else if (this.kind === "recent") {
        const history = await getDetailedHistory(hass, entry, profile);
        rows = history.filter((item) => this.matchesFilter(item.media)).map((item) => ({
          key: item.viewing.id,
          title: item.media.title,
          subtitleDate: item.viewing.diary_date ?? item.viewing.watched_at,
          subtitle: item.viewing.season !== null ? ` · S${item.viewing.season} E${item.viewing.episode}` : "",
        }));
      } else if (this.kind === "requests") {
        const requests = await getRequests(hass, entry, profile);
        rows = requests.filter((item) => this.matchesFilter(item.media) && ["pending", "approved", "unknown"].includes(item.request.status)).map((item) => ({
          key: item.request.id, title: item.media.title,
          subtitle: "",
          subtitleKey: ({ pending: "Pending approval", approved: "Approved · availability not confirmed", unknown: "Outcome not confirmed" } as Record<string, TranslationKey>)[item.request.status],
        }));
        messageKey = "Last known local request status. Refresh in CineTrack to reconcile with Jellyseerr.";
      } else {
        const media = await this.collections(hass, entry, profile, this.kind === "random" ? config.source ?? "both" : "both");
        if (this.kind === "random") {
          const item = media[Math.floor(Math.random() * media.length)];
          rows = item ? [{ key: item.id, title: item.title, subtitle: "", subtitleKey: item.media_type === "tv" ? "TV show" : "Movie" }] : [];
        } else {
          const eligible = media.filter((item) => item.external_ids.some((id) => id.namespace === "tmdb"));
          const checked = eligible.slice(0, 40);
          let failures = 0;
          for (let offset = 0; offset < checked.length; offset += 4) {
            if (generation !== this.generation || !this.isConnected) return;
            const batch = await Promise.all(checked.slice(offset, offset + 4).map(async (item) => {
              const tmdb = item.external_ids.find((id) => id.namespace === "tmdb")!;
              try {
                const availability = await getAvailability(hass, entry, item.media_type, tmdb.value);
                if (availabilityIsStale(availability)) { failures++; return null; }
                const matches = availability.providers.filter((provider) => provider.included_in_subscription && provider.categories.includes("subscription"));
                return matches.length ? { key: item.id, title: item.title, subtitle: matches.map((provider) => provider.name).join(", ") } : null;
              } catch {
                failures++;
                return null;
              }
            }));
            rows.push(...batch.filter((item): item is Row => item !== null));
          }
          messageSummary = { checked: checked.length, total: media.length, failures };
        }
      }
      if (generation !== this.generation || !this.isConnected) return;
      this.rows = rows.slice(0, config.limit ?? 5);
      this.messageKey = messageKey;
      this.messageSummary = messageSummary;
      this.message = message;
      this.state = "ready";
    } catch {
      if (generation !== this.generation || !this.isConnected) return;
      this.state = "error";
      this.messageKey = "CineTrack could not be loaded. Check the integration and administrator access.";
      this.message = this.messageKey;
    }
  }

  static styles = css`
    :host { display: block; color: var(--primary-text-color); font-family: var(--paper-font-body1_-_font-family, Roboto, sans-serif); }
    ha-card { padding: 16px; }
    h2 { font-size: 1.1rem; margin: 0 0 12px; }
    ul { list-style: none; padding: 0; margin: 0; }
    li { padding: 9px 0; border-top: 1px solid var(--divider-color); overflow-wrap: anywhere; }
    .subtitle, p { display: block; color: var(--secondary-text-color); font-size: .85rem; margin: 4px 0; line-height: 1.4; }
    .actions { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 12px; }
    a { color: var(--primary-color); }
    .attribution img { width: 100px; height: auto; vertical-align: middle; }
    button { font: inherit; color: var(--primary-color); background: transparent; border: 1px solid var(--divider-color); border-radius: 6px; padding: 7px 10px; cursor: pointer; }
    :focus-visible { outline: 2px solid var(--primary-color); outline-offset: 3px; }
  `;

  protected render() {
    if (!this.config) return nothing;
    const t = (text: TranslationKey) => localize(this.hass, text);
    const title = this.config.title || t(cards[this.kind].name);
    const message = this.messageKey ? t(this.messageKey) : this.messageSummary
      ? availabilityCheckSummary(this.hass, this.messageSummary.checked, this.messageSummary.total, this.messageSummary.failures)
      : this.message;
    return html`<ha-card>
      <h2>${title}</h2>
      ${this.state === "loading" ? html`<p role="status">${t("Loading CineTrack…")}</p>` : nothing}
      ${this.state === "offline" ? html`<p role="status">${t("Home Assistant is disconnected.")}</p>` : nothing}
      ${this.state === "error" ? html`<p role="alert">${message}</p>` : nothing}
      ${this.state === "ready" ? html`
        ${this.rows.length ? html`<ul>${this.rows.map((row) => html`<li><strong>${row.title}</strong><span class="subtitle">${row.subtitleDate ? formatHassDate(this.hass, row.subtitleDate) : ""}${row.subtitleKey ? t(row.subtitleKey) : row.subtitle}</span></li>`)}</ul>` : html`<p>${t(this.kind === "available" ? "No confirmed subscription matches to show." : "No matching titles to show.")}</p>`}
        ${message ? html`<p>${message}</p>` : nothing}
        ${this.kind === "available" ? html`<p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${tmdbLogoUrl} alt="The Movie Database"></a> · ${t("This product uses the TMDB API but is not endorsed or certified by TMDB.")} ${t("Powered by")} <a href="https://www.justwatch.com/" target="_blank" rel="noopener noreferrer">JustWatch</a>.</p>` : nothing}
      ` : nothing}
      <div class="actions"><a href="/cinetrack">${t("Open CineTrack")}</a><button type="button" @click=${this.load}>${t(this.kind === "random" ? "Choose again" : "Refresh")}</button></div>
    </ha-card>`;
  }
}

if (!customElements.get("cinetrack-card-editor")) customElements.define("cinetrack-card-editor", CineTrackCardEditor);
type CustomCardRegistration = { type: string; name: string; description: string; preview: boolean };
const registry = window as Window & { customCards?: CustomCardRegistration[] };
registry.customCards ??= [];
for (const item of Object.values(cards)) {
  if (!customElements.get(item.tag)) customElements.define(item.tag, class extends CineTrackCard {});
  if (!registry.customCards.some((existing) => existing.type === item.tag)) {
    registry.customCards.push({ type: item.tag, name: item.name, description: item.description, preview: false });
  }
}
