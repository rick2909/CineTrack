import { LitElement, css, html, nothing } from "lit";
import { artworkUrl, type MediaCard } from "./client";

export class CineTrackMediaTile extends LitElement {
  static properties = {
    media: { attribute: false },
    status: { type: String },
    compact: { type: Boolean },
    quickActions: { type: Boolean },
    preview: { type: Boolean },
    busy: { type: Boolean },
    inWatchlist: { type: Boolean },
    upcoming: { type: Boolean },
    requestInfo: { attribute: false },
    animateAction: { type: String },
  };
  declare media?: MediaCard;
  declare status?: string;
  declare compact: boolean;
  declare quickActions: boolean;
  declare preview: boolean;
  declare busy: boolean;
  declare inWatchlist: boolean;
  declare upcoming: boolean;
  declare requestInfo?: { label: string; uncertain: boolean };
  declare animateAction?: "watchlist" | "request";
  private touchPointer = false;

  constructor() {
    super();
    this.compact = false;
    this.quickActions = false;
    this.preview = false;
    this.busy = false;
    this.inWatchlist = false;
    this.upcoming = false;
  }

  static styles = css`
    :host { display: block; min-width: 0; color: var(--primary-text-color); }
    button { width: 100%; padding: 0; border: 0; text-align: left; background: transparent; color: inherit; font: inherit; cursor: pointer; }
    .poster { position: relative; aspect-ratio: 2 / 3; display: grid; place-items: center; overflow: hidden; border-radius: var(--ha-card-border-radius, 12px); background: var(--secondary-background-color, var(--card-background-color)); color: var(--secondary-text-color); border: 1px solid var(--divider-color); }
    img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    ha-icon { --mdc-icon-size: 36px; }
    .status { position: absolute; left: 8px; bottom: 8px; padding: 5px 8px; border-radius: 20px; color: var(--primary-text-color); background: var(--card-background-color); font-size: .72rem; }
    h3 { margin: 10px 0 3px; font-size: .95rem; line-height: 1.3; overflow-wrap: anywhere; }
    p { margin: 0; color: var(--secondary-text-color); font-size: .8rem; }
    .overview { margin-top: 6px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; line-height: 1.35; }
    button:hover h3 { color: var(--primary-color); }
    button:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 3px; border-radius: 8px; }
    .search-card { position: relative; }
    .search-card .poster { display: block; }
    .open-card { position: absolute; inset: 0; z-index: 1; }
    .fallback-icon { position: absolute; inset: 0; display: grid; place-items: center; }
    .overlay { position: absolute; inset: 0; z-index: 2; display: flex; flex-direction: column; justify-content: flex-end; overflow: hidden; padding: 96px 10px 56px; color: var(--primary-text-color); background: linear-gradient(transparent, color-mix(in srgb, var(--card-background-color) 96%, transparent) 40%); pointer-events: none; opacity: 0; transition: opacity .15s; }
    .overlay h3 { margin: 3px 0; font-size: 1rem; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .overlay .overview { -webkit-line-clamp: 2; }
    .overlay.upcoming { padding-bottom: 10px; }
    .overlay.upcoming .overview { -webkit-line-clamp: 5; }
    .quick-controls { position: absolute; inset: 0; z-index: 3; pointer-events: none; }
    .search-card:hover .overlay, .search-card:focus-within .overlay, .search-card.active .overlay { opacity: 1; }
    .quick-controls button { visibility: hidden; opacity: 0; transition: opacity .15s, color .2s, transform .2s; pointer-events: auto; position: absolute; display: flex; align-items: center; justify-content: center; border: 1px solid var(--divider-color); border-radius: 8px; background: var(--card-background-color); color: var(--primary-text-color); }
    .search-card:hover .quick-controls button, .search-card:focus-within .quick-controls button, .search-card.active .quick-controls button { visibility: visible; opacity: 1; }
    .quick-controls button:disabled { opacity: .6; cursor: wait; }
    .quick-controls .watchlist.marked { color: var(--state-active-color, var(--amber-color, var(--warning-color, var(--primary-color)))); }
    .quick-controls .request.marked { color: var(--primary-color); }
    .quick-controls .request.uncertain { color: var(--warning-color, var(--primary-color)); }
    .quick-controls button.celebrate ha-icon { animation: saved-pop .55s ease; }
    @keyframes saved-pop { 0% { transform: scale(1); } 35% { transform: scale(1.45) rotate(-12deg); } 65% { transform: scale(.85) rotate(8deg); } 100% { transform: scale(1); } }
    @media (prefers-reduced-motion: reduce) { .quick-controls button, .overlay { transition: none; } .quick-controls button.celebrate ha-icon { animation: none; } }
    .quick-controls ha-icon { --mdc-icon-size: 20px; }
    .icon-action { right: 8px; width: 40px; height: 40px; }
    .watchlist { top: 8px; }
    .request { top: 54px; }
    .quick-controls .log { right: 8px; bottom: 8px; left: 8px; width: auto; min-height: 40px; gap: 6px; background: var(--primary-color); color: var(--text-primary-color, var(--primary-text-color)); }
  `;

  private select(event?: MouseEvent): void {
    if (!this.media) return;
    if (this.quickActions && this.touchPointer && event && event.detail !== 0 && !this.preview) {
      this.dispatchEvent(new CustomEvent("preview-media", {
        detail: { media: this.media }, bubbles: true, composed: true,
      }));
      return;
    }
    this.dispatchEvent(new CustomEvent("select-media", {
      detail: { media: this.media },
      bubbles: true,
      composed: true,
    }));
  }

  private quickAction(action: "watchlist" | "request" | "log"): void {
    if (!this.media || this.busy) return;
    this.dispatchEvent(new CustomEvent("quick-action", {
      detail: { media: this.media, action }, bubbles: true, composed: true,
    }));
  }

  private inspect(): void {
    if (this.media && !this.upcoming) {
      this.dispatchEvent(new CustomEvent("inspect-media", {
        detail: { media: this.media }, bubbles: true, composed: true,
      }));
    }
  }

  protected render() {
    if (!this.media) return nothing;
    const poster = artworkUrl(this.media.poster_path);
    const year = this.media.release_date?.slice(0, 4);
    if (this.quickActions) return html`<div class="search-card ${this.preview ? "active" : ""}" @pointerenter=${this.inspect} @focusin=${this.inspect}>
      <div class="poster">
        <div class="fallback-icon"><ha-icon icon="mdi:movie-open-outline"></ha-icon></div>
        ${poster ? html`<img src=${poster} alt="" loading="lazy" referrerpolicy="no-referrer" @error=${(event: Event) => ((event.currentTarget as HTMLImageElement).hidden = true)}>` : nothing}
        <button class="open-card" type="button" aria-label="View details for ${this.media.title}"
          @pointerdown=${(event: PointerEvent) => { this.touchPointer = event.pointerType === "touch" || event.pointerType === "pen"; }}
          @click=${this.select}></button>
        <div class="overlay ${this.upcoming ? "upcoming" : ""}" aria-hidden="true">
          ${this.upcoming ? html`<p>Releases ${this.media.release_date}</p>` : year ? html`<p>${year}</p>` : nothing}
          <h3>${this.media.title}</h3>
          ${this.media.overview ? html`<p class="overview">${this.media.overview}</p>` : nothing}
        </div>
        <div class="quick-controls">
          <button type="button" class="icon-action watchlist ${this.inWatchlist ? "marked" : ""} ${this.animateAction === "watchlist" ? "celebrate" : ""}" aria-label="${this.inWatchlist ? "Remove from watchlist" : "Add to watchlist"}: ${this.media.title}" title=${this.inWatchlist ? "Remove from watchlist" : "Add to watchlist"} aria-pressed=${this.inWatchlist} ?disabled=${this.busy} @click=${() => this.quickAction("watchlist")}><ha-icon icon=${this.inWatchlist ? "mdi:bookmark" : "mdi:bookmark-plus-outline"}></ha-icon></button>
          ${!this.upcoming ? html`
            <button type="button" class="icon-action request ${this.requestInfo ? "marked" : ""} ${this.requestInfo?.uncertain ? "uncertain" : ""} ${this.animateAction === "request" ? "celebrate" : ""}" aria-label="${this.requestInfo ? this.requestInfo.label : "Request on Jellyseerr"}: ${this.media.title}" title=${this.requestInfo?.label ?? "Request on Jellyseerr"} ?disabled=${this.busy} @click=${() => this.requestInfo ? this.select() : this.quickAction("request")}><ha-icon icon=${this.requestInfo?.uncertain ? "mdi:help-circle-outline" : this.requestInfo ? "mdi:check-circle" : "mdi:download-outline"}></ha-icon></button>
            <button type="button" class="log" ?disabled=${this.busy} @click=${() => this.quickAction("log")}><ha-icon icon="mdi:eye-check-outline"></ha-icon>Log viewing</button>
          ` : nothing}
        </div>
      </div>
    </div>`;
    return html`<button type="button" aria-label="View details for ${this.media.title}" @click=${this.select}>
      <div class="poster">
        <ha-icon icon="mdi:movie-open-outline"></ha-icon>
        ${poster ? html`<img src=${poster} alt="Poster for ${this.media.title}" loading="lazy" referrerpolicy="no-referrer" @error=${(event: Event) => ((event.currentTarget as HTMLImageElement).hidden = true)}>` : nothing}
        ${this.status ? html`<span class="status">${this.status}</span>` : nothing}
      </div>
      <h3>${this.media.title}</h3>
      <p>${this.media.media_type === "movie" ? "Movie" : "TV show"}${year ? ` · ${year}` : ""}</p>
      ${!this.compact && this.media.overview ? html`<p class="overview">${this.media.overview}</p>` : nothing}
    </button>`;
  }
}

if (!customElements.get("cinetrack-media-tile")) {
  customElements.define("cinetrack-media-tile", CineTrackMediaTile);
}
