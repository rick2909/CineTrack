import { LitElement, css, html, nothing } from "lit";
import {
  artworkUrl,
  dateTimeLocal,
  type LocalDetails,
  type MediaCard,
  type MetadataDetails,
} from "./client";
import "./media-tile";

const tmdbLogoUrl = new URL("./tmdb-logo.svg", import.meta.url).href;

type DetailAction =
  | { action: "collection"; kind: "library" | "watchlist"; present: boolean }
  | { action: "rating"; value: number }
  | { action: "record-viewing"; watchedAt: string; season?: number; episode?: number }
  | { action: "progress"; season: number; episode: number }
  | { action: "edit-viewing"; viewingId: string; watchedAt: string }
  | { action: "remove-viewing"; viewingId: string };

export class CineTrackMediaDetail extends LitElement {
  static properties = {
    media: { attribute: false },
    local: { attribute: false },
    metadata: { attribute: false },
    busy: { type: Boolean },
  };

  declare media?: MediaCard;
  declare local?: LocalDetails;
  declare metadata?: MetadataDetails;
  declare busy: boolean;

  constructor() {
    super();
    this.busy = false;
  }

  static styles = css`
    :host { display: block; color: var(--primary-text-color); }
    * { box-sizing: border-box; }
    button, input, select { font: inherit; color: inherit; }
    button { cursor: pointer; }
    .backdrop { width: 100%; max-height: 260px; aspect-ratio: 3.8 / 1; object-fit: cover; border-radius: 14px; background: var(--secondary-background-color, var(--card-background-color)); }
    .hero { display: grid; grid-template-columns: minmax(150px, 220px) minmax(0, 1fr); gap: 28px; margin: -36px 22px 0; position: relative; }
    .poster { width: 100%; aspect-ratio: 2 / 3; object-fit: cover; border-radius: 12px; border: 1px solid var(--divider-color); background: var(--secondary-background-color, var(--card-background-color)); }
    .poster-empty { display: grid; place-items: center; color: var(--secondary-text-color); }
    .hero-copy { padding-top: 48px; }
    .eyebrow, .muted { color: var(--secondary-text-color); }
    h2 { font-size: 1.15rem; margin: 0 0 14px; }
    h3 { margin: 0 0 10px; }
    .metadata-line { display: flex; flex-wrap: wrap; gap: 8px 14px; margin: 12px 0; color: var(--secondary-text-color); font-size: .9rem; }
    .genres { display: flex; gap: 7px; flex-wrap: wrap; margin-top: 14px; }
    .recommendations { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 14px; margin-top: 12px; }
    .chip { border-radius: 99px; padding: 5px 10px; background: var(--secondary-background-color, var(--card-background-color)); font-size: .8rem; }
    .sections { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; margin: 30px 0; }
    section { border: 1px solid var(--divider-color); border-radius: var(--ha-card-border-radius, 12px); background: var(--card-background-color); padding: 18px; min-width: 0; }
    .actions { display: flex; gap: 8px; flex-wrap: wrap; }
    .action { border: 1px solid var(--divider-color); border-radius: 8px; background: var(--card-background-color); padding: 8px 12px; }
    .action.primary { border-color: var(--primary-color); background: var(--primary-color); color: var(--text-primary-color, var(--primary-text-color)); }
    .fields { display: flex; gap: 10px; flex-wrap: wrap; align-items: end; margin: 12px 0; }
    label { display: grid; gap: 5px; font-size: .82rem; color: var(--secondary-text-color); }
    input, select { border: 1px solid var(--input-idle-line-color, var(--divider-color)); border-radius: 7px; background: var(--card-background-color); min-height: 38px; padding: 7px 9px; }
    input[type="number"] { width: 86px; }
    input[type="datetime-local"] { min-width: 210px; }
    .history { display: grid; gap: 10px; margin-top: 12px; }
    .viewing { display: flex; justify-content: space-between; align-items: center; gap: 10px; border-top: 1px solid var(--divider-color); padding-top: 10px; }
    .small { font-size: .84rem; }
    .attribution { color: var(--secondary-text-color); font-size: .78rem; margin-top: 24px; }
    .attribution img { display: inline-block; vertical-align: middle; width: 120px; height: auto; margin-right: 7px; }
    a { color: var(--primary-color); }
    :focus-visible { outline: 2px solid var(--primary-color); outline-offset: 3px; }
    @media (max-width: 560px) {
      .hero { grid-template-columns: 110px minmax(0, 1fr); gap: 14px; margin: -24px 12px 0; }
      .hero-copy { padding-top: 28px; }
      .sections { grid-template-columns: 1fr; margin-top: 20px; }
      .backdrop { max-height: 160px; }
      input[type="datetime-local"] { min-width: 0; width: 100%; }
    }
  `;

  private emit(detail: DetailAction): void {
    this.dispatchEvent(new CustomEvent("tracking-action", {
      detail,
      bubbles: true,
      composed: true,
    }));
  }

  private async setRating(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    this.emit({ action: "rating", value: Number(new FormData(form).get("rating")) });
  }

  private async recordViewing(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    const values = new FormData(form);
    const datetime = String(values.get("watched_at"));
    const season = String(values.get("season") ?? "");
    const episode = String(values.get("episode") ?? "");
    if (this.media?.media_type === "tv" && (season === "") !== (episode === "")) {
      const inputs = form.querySelectorAll<HTMLInputElement>("[name=season], [name=episode]");
      inputs.forEach((input) => input.setCustomValidity("Enter both season and episode, or leave both blank."));
      inputs[0]?.reportValidity();
      inputs.forEach((input) => input.setCustomValidity(""));
      return;
    }
    this.emit({
      action: "record-viewing",
      watchedAt: new Date(datetime).toISOString(),
      ...(this.media?.media_type === "tv" && season !== "" && episode !== ""
        ? { season: Number(season), episode: Number(episode) }
        : {}),
    });
  }

  private async setProgress(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    const values = new FormData(event.currentTarget as HTMLFormElement);
    this.emit({
      action: "progress",
      season: Number(values.get("season")),
      episode: Number(values.get("episode")),
    });
  }

  protected render() {
    if (!this.media) return nothing;
    const summary = this.metadata?.summary;
    const title = summary?.title ?? this.media.title;
    const overview = summary?.overview;
    const poster = artworkUrl(summary?.poster_path ?? this.media.poster_path);
    const backdrop = artworkUrl(summary?.backdrop_path ?? this.media.backdrop_path, "w500");
    const mediaId = this.local?.media.id;
    const date = summary?.release_date ?? this.media.release_date;
    const tmdbId = summary?.reference.external_id.value ?? this.media.external_id;
    const externalUrl = tmdbId && /^\d{1,12}$/.test(tmdbId)
      ? `https://www.themoviedb.org/${this.media.media_type}/${tmdbId}`
      : undefined;
    const watched = this.media.media_type === "movie"
      ? Boolean(this.local?.viewings.length)
      : Boolean(this.local?.viewings.some(
          (viewing) => viewing.season === null && viewing.episode === null,
        ));
    const progress = this.local?.progress;
    return html`
      ${backdrop ? html`<img class="backdrop" src=${backdrop} alt="" loading="lazy" referrerpolicy="no-referrer">` : nothing}
      <div class="hero">
        ${poster ? html`<img class="poster" src=${poster} alt="Poster for ${title}" loading="lazy" referrerpolicy="no-referrer">` : html`<div class="poster poster-empty" aria-hidden="true"><ha-icon icon="mdi:movie-open-outline"></ha-icon></div>`}
        <div class="hero-copy">
          <div class="eyebrow">${this.media.media_type === "movie" ? "Movie" : "TV show"}${date ? ` · ${date.slice(0, 4)}` : ""}${watched ? " · Watched" : ""}</div>
          <h1>${title}</h1>
          <p>${overview || "No overview is available for this title."}</p>
          ${this.metadata?.genres.length ? html`<div class="genres">${this.metadata.genres.map((genre) => html`<span class="chip">${genre.name}</span>`)}</div>` : nothing}
          <div class="metadata-line">
            ${this.media.media_type === "tv" && progress
              ? html`<span>Currently watching · Season ${progress.season}, episode ${progress.episode}</span>`
              : this.media.media_type === "tv" && !watched
                ? html`<span>${this.local?.viewings.length ? "No TV progress saved · an episode viewing is logged" : "Unstarted"}</span>`
                : nothing}
            ${this.media.media_type === "tv" && this.local?.viewings.length ? html`<span>Viewing history recorded · episode sessions do not mark the show watched</span>` : nothing}
            ${externalUrl ? html`<a href=${externalUrl} target="_blank" rel="noopener noreferrer">View on TMDB ↗</a>` : nothing}
          </div>
        </div>
      </div>
      <div class="sections">
        <section>
          <h2>Your tracking</h2>
          ${!mediaId ? html`<p class="muted">Add this title to your CineTrack library to start tracking it.</p>` : nothing}
          <div class="actions">
            <button class="action ${this.local?.in_library ? "" : "primary"}" ?disabled=${this.busy}
              @click=${() => this.emit({ action: "collection", kind: "library", present: !this.local?.in_library })}>
              ${this.local?.in_library ? "Remove from library" : "Add to library"}
            </button>
            <button class="action" ?disabled=${this.busy}
              @click=${() => this.emit({ action: "collection", kind: "watchlist", present: !this.local?.in_watchlist })}>
              ${this.local?.in_watchlist ? "Remove from watchlist" : "Add to watchlist"}
            </button>
          </div>
          ${mediaId ? html`
            <p class="muted">${this.local?.in_library ? "In your library" : "Not in your library"} · ${this.local?.in_watchlist ? "On your watchlist" : "Not on your watchlist"}</p>
            <form @submit=${this.setRating}>
              <div class="fields">
                <label>Personal rating · ${this.local?.rating ? `${this.local.rating.value / 2} / 5 stars` : "not rated"}
                  <select name="rating" ?disabled=${this.busy}>
                    ${Array.from({ length: 10 }, (_, index) => index + 1).map((value) => html`<option value=${value} ?selected=${value === (this.local?.rating?.value ?? 10)}>${value / 2} / 5</option>`)}
                  </select>
                </label>
                <button class="action" ?disabled=${this.busy} type="submit">${this.local?.rating ? "Update rating" : "Set rating"}</button>
              </div>
            </form>
            ${this.local?.rating ? html`<button class="action small" ?disabled=${this.busy} @click=${() => this.emit({ action: "rating", value: 0 })}>Remove rating</button>` : nothing}
          ` : nothing}
        </section>
        ${this.media.media_type === "tv" && mediaId ? html`
          <section>
            <h2>TV progress</h2>
            <p class="muted">${progress ? `Currently watching · Season ${progress.season}, episode ${progress.episode}` : "Unstarted · progress is tracked separately from watched episodes."}</p>
            <form @submit=${this.setProgress}>
              <div class="fields">
                <label>Season<input name="season" type="number" min="0" max="10000" required .value=${String(progress?.season ?? 0)}></label>
                <label>Episode<input name="episode" type="number" min="1" max="10000" required .value=${String(progress?.episode ?? 1)}></label>
                <button class="action" ?disabled=${this.busy} type="submit">Save progress</button>
              </div>
            </form>
            <p class="muted small">Completed and paused states are not supported by the tracking model.</p>
          </section>` : nothing}
        ${mediaId ? html`
          <section>
            <h2>Record a viewing</h2>
            <form @submit=${this.recordViewing}>
              <div class="fields">
                <label>Watched at<input name="watched_at" type="datetime-local" required .value=${dateTimeLocal(new Date().toISOString())}></label>
                ${this.media.media_type === "tv" ? html`
                  <label>Season<input name="season" type="number" min="0" max="10000"></label>
                  <label>Episode<input name="episode" type="number" min="1" max="10000"></label>` : nothing}
                <button class="action primary" ?disabled=${this.busy} type="submit">Record viewing</button>
              </div>
            </form>
          </section>
          <section>
            <h2>Viewing history</h2>
            ${this.local?.viewings.length ? html`<div class="history">${this.local.viewings.map((viewing) => html`<div class="viewing"><span class="small">${new Date(viewing.watched_at).toLocaleString()}${viewing.season !== null ? ` · S${viewing.season} E${viewing.episode}` : ""}</span><button class="action small" ?disabled=${this.busy} @click=${() => this.emit({ action: "remove-viewing", viewingId: viewing.id })}>Remove</button></div>`)}</div>` : html`<p class="muted">No viewings recorded.</p>`}
          </section>` : nothing}
      </div>
      ${this.metadata ? html`<section><h2>Cast & crew</h2><p>${this.metadata.cast.slice(0, 8).map((credit) => credit.role ? `${credit.name} as ${credit.role}` : credit.name).join(" · ") || "No cast information available."}</p><p class="muted small">${this.metadata.crew.slice(0, 4).map((credit) => credit.role ? `${credit.name} · ${credit.role}` : credit.name).join(" · ")}</p></section>` : nothing}
      ${this.metadata?.recommendations.length ? html`<section><h2>Recommended</h2><div class="recommendations">${this.metadata.recommendations.slice(0, 6).map((item) => html`<cinetrack-media-tile .media=${{ ...item, external_id: item.reference.external_id.value }} compact></cinetrack-media-tile>`)}</div></section>` : nothing}
      ${this.metadata ? html`<p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${tmdbLogoUrl} alt="The Movie Database" loading="lazy"></a> · This product uses the TMDB API but is not endorsed or certified by TMDB. Artwork is loaded from TMDB and may disclose your IP address to its image host.</p>` : nothing}
    `;
  }
}

if (!customElements.get("cinetrack-media-detail")) {
  customElements.define("cinetrack-media-detail", CineTrackMediaDetail);
}
