import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { artworkUrl, type MediaType } from "./client";
import { cardBorderStyles } from "./theme";

export class CineTrackRowPoster extends LitElement {
  static properties = {
    mediaType: { attribute: false },
    posterPath: { attribute: false },
    failed: { state: true },
  };

  declare mediaType: MediaType;
  declare posterPath?: string | null;
  declare private failed: boolean;

  constructor() {
    super();
    this.mediaType = "movie";
    this.failed = false;
  }

  static styles = css`
    :host { display: block; width: 60px; height: 90px; flex: none; }
    .poster { position: relative; display: grid; place-items: center; width: 100%; height: 100%; overflow: hidden; ${cardBorderStyles} border-radius: 6px; background: var(--secondary-background-color, var(--card-background-color)); color: var(--secondary-text-color); box-sizing: border-box; }
    img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    ha-icon { --mdc-icon-size: 28px; }
  `;

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("posterPath")) this.failed = false;
  }

  protected render() {
    const poster = artworkUrl(this.posterPath);
    return html`<div class="poster" aria-hidden="true">
      <ha-icon icon=${this.mediaType === "movie" ? "mdi:movie-open-outline" : "mdi:television"}></ha-icon>
      ${poster && !this.failed ? html`<img src=${poster} alt="" loading="lazy" referrerpolicy="no-referrer" @error=${() => { this.failed = true; }}>` : nothing}
    </div>`;
  }
}

if (!customElements.get("cinetrack-row-poster")) {
  customElements.define("cinetrack-row-poster", CineTrackRowPoster);
}
