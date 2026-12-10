import { LitElement, css, html, nothing } from "lit";
import { artworkUrl, type MediaCard } from "./client";

export class CineTrackMediaTile extends LitElement {
  static properties = {
    media: { attribute: false },
    status: { type: String },
    compact: { type: Boolean },
  };
  declare media?: MediaCard;
  declare status?: string;
  declare compact: boolean;

  constructor() {
    super();
    this.compact = false;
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
  `;

  private select(): void {
    if (!this.media) return;
    this.dispatchEvent(new CustomEvent("select-media", {
      detail: { media: this.media },
      bubbles: true,
      composed: true,
    }));
  }

  protected render() {
    if (!this.media) return nothing;
    const poster = artworkUrl(this.media.poster_path);
    const year = this.media.release_date?.slice(0, 4);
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
