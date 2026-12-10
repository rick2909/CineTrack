import { LitElement, css, html, nothing } from "lit";
import type { Media } from "./client";

export class CineTrackMediaTile extends LitElement {
  static properties = { media: { attribute: false } };
  declare media?: Media;

  static styles = css`
    :host { display: block; min-width: 0; color: var(--primary-text-color); }
    .poster { aspect-ratio: 2 / 3; display: grid; place-items: center; border-radius: var(--ha-card-border-radius, 12px); background: var(--secondary-background-color, var(--card-background-color)); color: var(--secondary-text-color); border: 1px solid var(--divider-color); }
    ha-icon { --mdc-icon-size: 36px; }
    h3 { margin: 10px 0 3px; font-size: .95rem; line-height: 1.3; overflow-wrap: anywhere; }
    p { margin: 0; color: var(--secondary-text-color); font-size: .8rem; }
  `;

  protected render() {
    if (!this.media) return nothing;
    return html`<article><div class="poster" aria-hidden="true"><ha-icon icon="mdi:movie-open-outline"></ha-icon></div><h3>${this.media.title}</h3><p>${this.media.media_type === "movie" ? "Movie" : "TV show"}</p></article>`;
  }
}

if (!customElements.get("cinetrack-media-tile")) {
  customElements.define("cinetrack-media-tile", CineTrackMediaTile);
}
