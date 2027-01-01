import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { cardBorderStyles, cardSurfaceStyles } from "./theme";
import { localize, localizeFormat, type TranslationKey } from "./localize";
import {
  availabilityIsStale,
  artworkUrl,
  dateTimeLocal,
  formatHassDate,
  formatHassDateTime,
  letterboxdLink,
  metadataMediaCard,
  nextEpisode,
  type AvailabilityDetails,
  type AvailabilityProvider,
  type LocalDetails,
  type JellyseerrStatus,
  type Hass,
  type MediaCard,
  type MetadataDetails,
} from "./client";
import "./media-tile";
import "./cine-score";

const tmdbLogoUrl = new URL("./tmdb-logo.svg", import.meta.url).href;
type DetailAction =
  | { action: "collection"; kind: "library" | "watchlist"; present: boolean }
  | { action: "rating"; value: number }
  | { action: "record-viewing"; watchedAt: string; season?: number; episode?: number }
  | { action: "progress"; season: number; episode: number }
  | { action: "availability-refresh" }
  | { action: "request" }
  | { action: "request-refresh"; requestId: string }
  | { action: "edit-viewing"; viewingId: string; watchedAt: string }
  | { action: "remove-viewing"; viewingId: string };

export class CineTrackMediaDetail extends LitElement {
  static properties = {
    media: { attribute: false },
    hass: { attribute: false },
    local: { attribute: false },
    metadata: { attribute: false },
    availability: { attribute: false },
    jellyseerr: { attribute: false },
    availabilityState: { type: String },
    availabilityError: { type: String },
    jellyseerrState: { type: String },
    jellyseerrError: { type: String },
    busy: { type: Boolean },
    ratingDraft: { state: true },
  };

  declare media?: MediaCard;
  declare hass?: Hass;
  declare local?: LocalDetails;
  declare metadata?: MetadataDetails;
  declare availability?: AvailabilityDetails;
  declare jellyseerr?: JellyseerrStatus;
  declare availabilityState: "idle" | "loading" | "ready" | "error";
  declare availabilityError?: string;
  declare jellyseerrState: "idle" | "loading" | "ready" | "unconfigured" | "error";
  declare jellyseerrError?: string;
  declare busy: boolean;
  declare private ratingDraft: number | null;

  constructor() {
    super();
    this.busy = false;
    this.ratingDraft = null;
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("local")) {
      const previous = changed.get("local");
      if (previous?.media.id !== this.local?.media.id || previous?.rating?.value !== this.local?.rating?.value) {
        this.ratingDraft = this.local?.rating?.value ?? null;
      }
    }
  }

  static styles = css`
    :host { display: block; color: var(--primary-text-color); container-type: inline-size; }
    * { box-sizing: border-box; }
    button, input, select { font: inherit; color: inherit; }
    button { cursor: pointer; }
    .hero { position: relative; overflow: hidden; display: grid; grid-template-columns: minmax(150px, 220px) minmax(0, 1fr); gap: clamp(20px, 3vw, 36px); padding: clamp(20px, 3vw, 36px); ${cardSurfaceStyles} border-radius: var(--ha-card-border-radius, 12px); background: var(--card-background-color); }
    .backdrop { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: .14; pointer-events: none; }
    .poster, .hero-copy { position: relative; min-width: 0; }
    .poster { width: 100%; aspect-ratio: 2 / 3; object-fit: cover; border-radius: 12px; ${cardBorderStyles} background: var(--secondary-background-color, var(--card-background-color)); }
    .poster-empty { display: grid; place-items: center; color: var(--secondary-text-color); }
    .hero-copy { align-self: center; }
    .hero h1 { margin: 8px 0; font-size: clamp(1.7rem, 3vw, 2.5rem); line-height: 1.15; overflow-wrap: anywhere; }
    .hero p { line-height: 1.55; }
    .hero .actions { margin: 20px 0 0; }
    .eyebrow, .muted { color: var(--secondary-text-color); }
    h2 { font-size: 1.15rem; margin: 0 0 14px; }
    h3 { margin: 0 0 10px; }
    .metadata-line { display: flex; flex-wrap: wrap; gap: 8px 14px; margin: 12px 0; color: var(--secondary-text-color); font-size: .9rem; }
    .genres { display: flex; gap: 7px; flex-wrap: wrap; margin-top: 14px; }
    .recommendations { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 14px; margin-top: 12px; }
    .chip { border-radius: 99px; padding: 5px 10px; background: var(--secondary-background-color, var(--card-background-color)); font-size: .8rem; }
    .sections { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; margin: 24px 0; }
    section { ${cardSurfaceStyles} border-radius: var(--ha-card-border-radius, 12px); background: var(--card-background-color); padding: 18px; min-width: 0; }
    .credits, .recommended { margin-top: 16px; }
    .credit-list { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 12px; list-style: none; margin: 0; padding: 0; }
    .credit-list li { min-width: 0; overflow-wrap: anywhere; }
    .credit-list span { display: block; margin-top: 3px; color: var(--secondary-text-color); font-size: .84rem; }
    .crew-heading { margin-top: 24px; }
    .actions { display: flex; gap: 8px; flex-wrap: wrap; }
    .action { border: 1px solid var(--divider-color); border-radius: 8px; background: var(--card-background-color); padding: 8px 12px; }
    .action.primary { border-color: var(--primary-color); background: var(--primary-color); color: var(--text-primary-color, var(--primary-text-color)); }
    .rating-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
    .rating-actions .action { display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 40px; }
    .rating-actions ha-icon { --mdc-icon-size: 18px; }
    .rating-actions .destructive { color: var(--error-color, var(--error-state-color, var(--primary-text-color))); }
    .rating-actions .action:disabled { opacity: .55; cursor: default; }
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
    .provider-group { margin: 14px 0; }
    .provider-group h3 { margin: 0 0 8px; color: var(--secondary-text-color); font-size: .85rem; }
    .provider-list { display: flex; flex-wrap: wrap; gap: 8px; list-style: none; margin: 0; padding: 0; }
    .provider-logo { display: block; width: 40px; height: 40px; object-fit: cover; border-radius: 7px; }
    .provider-fallback { display: inline-flex; min-height: 40px; align-items: center; max-width: 180px; padding: 6px 9px; border: 1px solid var(--divider-color); border-radius: 7px; font-size: .8rem; overflow-wrap: anywhere; }
    .provider-fallback[hidden], .provider-logo[hidden] { display: none; }
    .availability-status { margin: 8px 0; }
    a { color: var(--primary-color); }
    :focus-visible { outline: 2px solid var(--primary-color); outline-offset: 3px; }
    @container (max-width: 640px) {
      .hero { grid-template-columns: minmax(90px, 130px) minmax(0, 1fr); gap: 16px; padding: 16px; }
      .sections { grid-template-columns: 1fr; margin-top: 20px; }
      input[type="datetime-local"] { min-width: 0; width: 100%; }
    }
    @container (max-width: 400px) {
      .hero { grid-template-columns: 1fr; }
      .poster { width: min(45%, 150px); }
      .credit-list { grid-template-columns: repeat(2, minmax(0, 1fr)); }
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
    if (this.ratingDraft != null && !this.busy) this.emit({ action: "rating", value: this.ratingDraft });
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
      inputs.forEach((input) => input.setCustomValidity(localize(this.hass, "Enter both season and episode, or leave both blank.")));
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
    const t = (text: TranslationKey) => localize(this.hass, text);
    const summary = this.metadata?.summary;
    const title = summary?.title ?? this.media.title;
    const overview = summary?.overview ?? this.media.overview;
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
    const suggestedEpisode = nextEpisode(this.local?.viewings ?? [], this.metadata?.seasons);
    const hasSubscription = this.availability?.providers.some(
      (provider) => provider.categories.includes("subscription"),
    );
    const matchedSubscription = this.availability?.providers.some(
      (provider) => provider.included_in_subscription && provider.categories.includes("subscription"),
    );
    const availabilityStale = this.availability
      ? availabilityIsStale(this.availability)
      : false;
    const providers = this.availability?.providers ?? [];
    const providerGroups = [
      {
        title: t(availabilityStale ? "Included in your subscriptions (last checked)" : "Included in your subscriptions"),
        providers: providers.filter((provider) =>
          provider.included_in_subscription && provider.categories.includes("subscription")),
      },
      {
        title: t("Other subscriptions"),
        providers: providers.filter((provider) =>
          !provider.included_in_subscription && provider.categories.includes("subscription")),
      },
      ...([
        ["Free", "free"],
        ["Free with ads", "free_with_ads"],
        ["Rent", "rent"],
        ["Buy", "buy"],
      ] as const).map(([title, category]) => ({
        title: t(title),
        providers: providers.filter((provider) => provider.categories.includes(category)),
      })),
    ];
    const requestStatus = this.jellyseerr?.local_request_status ??
      this.jellyseerr?.request_status ?? null;
    const activeRequest = ["pending", "approved", "available", "unknown"].includes(
      requestStatus ?? "",
    );
    const requestLabels: Record<string, string> = {
      pending: t("Pending approval"),
      approved: t("Approved, not yet available"),
      declined: t("Declined"),
      available: t("Available"),
      failed: t("Failed"),
      unknown: t("Outcome not confirmed"),
    };
    return html`
      <div class="hero">
        ${backdrop ? html`<img class="backdrop" src=${backdrop} alt="" loading="lazy" referrerpolicy="no-referrer">` : nothing}
        ${poster ? html`<img class="poster" src=${poster} alt="${t("Poster for")} ${title}" loading="lazy" referrerpolicy="no-referrer">` : html`<div class="poster poster-empty" aria-hidden="true"><ha-icon icon="mdi:movie-open-outline"></ha-icon></div>`}
        <div class="hero-copy">
          <div class="eyebrow">${t(this.media.media_type === "movie" ? "Movie" : "TV show")}${date ? ` · ${date.slice(0, 4)}` : ""}${watched ? ` · ${t("Watched")}` : ""}</div>
          <h1>${title}</h1>
          ${this.metadata?.genres.length ? html`<div class="genres">${this.metadata.genres.map((genre) => html`<span class="chip">${genre.name}</span>`)}</div>` : nothing}
          <p>${overview || t("No overview is available for this title.")}</p>
          <div class="actions">
            <button class="action ${this.local?.in_library ? "" : "primary"}" ?disabled=${this.busy}
              @click=${() => this.emit({ action: "collection", kind: "library", present: !this.local?.in_library })}>
              ${t(this.local?.in_library ? "Remove from library" : "Add to library")}
            </button>
            <button class="action" ?disabled=${this.busy}
              @click=${() => this.emit({ action: "collection", kind: "watchlist", present: !this.local?.in_watchlist })}>
              ${t(this.local?.in_watchlist ? "Remove from watchlist" : "Add to watchlist")}
            </button>
          </div>
          <div class="metadata-line">
            ${this.media.media_type === "tv" && progress
              ? html`<span>${t("Currently watching")} · ${t("Season")} ${progress.season}, ${t("Episode").toLowerCase()} ${progress.episode}</span>`
              : this.media.media_type === "tv" && !watched
                ? html`<span>${t(this.local?.viewings.length ? "No TV progress saved · an episode viewing is logged" : "Unstarted")}</span>`
                : nothing}
            ${this.media.media_type === "tv" && this.local?.viewings.length ? html`<span>${t("Viewing history recorded · episode sessions do not mark the show watched")}</span>` : nothing}
            ${externalUrl ? html`<a href=${externalUrl} target="_blank" rel="noopener noreferrer">${t("View on TMDB ↗")}</a>` : nothing}
            ${this.media.media_type === "movie" ? html`<a href=${letterboxdLink(title, this.local?.viewings.find((viewing) => viewing.diary_url)?.diary_url)} target="_blank" rel="noopener noreferrer">${t("Open Letterboxd ↗")}</a>` : nothing}
          </div>
        </div>
      </div>
      <div class="sections">
        ${this.media.media_type === "movie" ? html`<section aria-label=${t("Letterboxd assisted logging")}>
          <h2>Letterboxd</h2>
          <p class="muted">${t("CineTrack does not write to Letterboxd. Open Letterboxd and complete your diary entry there.")}</p>
          <a href=${letterboxdLink(title, this.local?.viewings.find((viewing) => viewing.diary_url)?.diary_url)} target="_blank" rel="noopener noreferrer">${t("Open Letterboxd ↗")}</a>
        </section>` : nothing}
        <section class="jellyseerr" aria-label=${t("Jellyseerr request status")}>
          <h2>${t("Media server requests")}</h2>
          ${this.jellyseerrState === "loading"
            ? html`<p role="status">${t("Checking Jellyseerr…")}</p>`
            : nothing}
          ${this.jellyseerrState === "unconfigured"
            ? html`<p class="muted">${t("Jellyseerr is optional and is not configured. Set it up in Settings › Devices & services › CineTrack › Configure.")}</p>`
            : nothing}
          ${this.jellyseerrState === "error"
            ? html`<p class="muted" role="alert">${this.jellyseerrError ?? t("Jellyseerr is unavailable. Local CineTrack tracking is unaffected.")}</p>`
            : nothing}
          ${this.jellyseerrState === "ready" && this.jellyseerr?.configured
            ? html`
              <p class="muted">
                ${t("Library status")}: ${t(this.jellyseerr.library_status === "available"
                  ? "Available"
                  : this.jellyseerr.library_status === "partially_available"
                    ? "Partially available"
                    : this.jellyseerr.library_status === "processing"
                      ? "Being added"
                      : this.jellyseerr.library_status === "pending"
                        ? "Pending in the media server"
                        : this.jellyseerr.library_status === "removed"
                          ? "Previously removed"
                          : "Not in the library")}
              </p>
              ${requestStatus
                ? html`<p class="muted">${t("Request status")}: ${requestLabels[requestStatus] ?? t("Unknown")}</p>`
                : nothing}
              ${requestStatus === "unknown"
                ? html`<p class="muted" role="status">${t("CineTrack will reconcile this uncertain request before another submission.")}</p>`
                : nothing}
              ${this.jellyseerr.local_request_id
                ? html`<button class="action" ?disabled=${this.busy}
                    @click=${() => this.emit({
                      action: "request-refresh",
                      requestId: this.jellyseerr!.local_request_id!,
                    })}>${t("Refresh request status")}</button>`
                : nothing}
              ${!this.jellyseerr.already_in_library && !activeRequest
                ? html`<button class="action primary" ?disabled=${this.busy || !tmdbId}
                    @click=${() => this.emit({ action: "request" })}>
                    ${t(this.media.media_type === "movie" ? "Request movie" : "Request TV show")}
                  </button>`
                : nothing}
            `
            : nothing}
        </section>
        <section class="availability" aria-label=${t("Streaming availability")}>
          <h2>${t("Where to watch")}</h2>
          <p class="muted availability-status">${t("Region")}: ${this.availability?.region ?? t("your configured region")}</p>
          ${this.availabilityState === "loading" ? html`<p role="status">${t("Checking provider availability…")}</p>` : nothing}
          ${this.availabilityState === "error" ? html`<p class="muted" role="alert">${this.availabilityError ?? t("Availability could not be checked. Try again.")}</p>` : nothing}
          ${this.availabilityState === "idle" && !tmdbId ? html`<p class="muted">${t("This title has no TMDB reference, so availability has not been checked.")}</p>` : nothing}
          ${this.availabilityState === "ready" && availabilityStale
            ? html`<p class="muted availability-status" role="status">${t("Last checked")} ${Number.isNaN(Date.parse(this.availability!.fetched_at)) ? t("Unknown") : formatHassDateTime(this.hass, this.availability!.fetched_at)}. ${t("This availability data may be out of date.")}</p>`
            : nothing}
          ${this.availabilityState === "ready" && this.availability?.providers.length
            ? html`
              ${hasSubscription && !matchedSubscription
                ? html`<p class="muted availability-status">${t(availabilityStale
                  ? "At the last check, subscription services were listed, but none matched your subscriptions."
                  : "Subscription services are available, but none match your subscriptions.")}</p>`
                : nothing}
              ${providerGroups.filter((group) => group.providers.length).map((group) => html`
                <div class="provider-group">
                  <h3>${group.title}</h3>
                  <ul class="provider-list" aria-label=${group.title}>
                    ${group.providers.map((provider) => this.renderProvider(provider))}
                  </ul>
                </div>`)}
            `
            : this.availabilityState === "ready"
              ? html`<p class="muted">${availabilityStale
                ? t("No providers were listed at the last check; refresh to confirm.")
                : localizeFormat(this.hass, "No known availability in {region}.", { region: this.availability?.region ?? "" })}</p>`
              : nothing}
          <button class="action" ?disabled=${this.availabilityState === "loading" || !tmdbId}
            @click=${() => this.emit({ action: "availability-refresh" })}>
            ${t(this.availabilityState === "ready" ? "Refresh availability" : "Check availability")}
          </button>
          <p class="muted small">${t("Streaming availability data provided by")} <a href="https://www.justwatch.com/" target="_blank" rel="noopener noreferrer">JustWatch</a>. ${t("Regional listings can be incomplete or change over time.")}</p>
        </section>
        <section>
          <h2>${t("Your tracking")}</h2>
          ${!mediaId ? html`<p class="muted">${t("Add this title to your CineTrack library to start tracking it.")}</p>` : nothing}
          ${mediaId ? html`
            <p class="muted">${t(this.local?.in_library ? "In your library" : "Not in your library")} · ${t(this.local?.in_watchlist ? "On your watchlist" : "Not on your watchlist")}</p>
            <form @submit=${this.setRating}>
              <cinetrack-cine-score .hass=${this.hass} .value=${this.ratingDraft} ?disabled=${this.busy}
                @rating-change=${(event: CustomEvent<{ value: number | null }>) => { this.ratingDraft = event.detail.value; }}></cinetrack-cine-score>
              <div class="rating-actions">
                <button class="action primary" ?disabled=${this.busy || this.ratingDraft === null} type="submit"><ha-icon icon="mdi:content-save-outline" aria-hidden="true"></ha-icon>${t(this.local?.rating ? "Update rating" : "Set rating")}</button>
                ${this.local?.rating ? html`<button class="action destructive" type="button" ?disabled=${this.busy} @click=${() => this.emit({ action: "rating", value: 0 })}><ha-icon icon="mdi:delete-outline" aria-hidden="true"></ha-icon>${t("Remove rating")}</button>` : nothing}
              </div>
            </form>
          ` : nothing}
        </section>
        ${this.media.media_type === "tv" && mediaId ? html`
          <section>
            <h2>${t("TV progress")}</h2>
            <p class="muted">${progress ? `${t("Currently watching")} · ${t("Season")} ${progress.season}, ${t("Episode").toLowerCase()} ${progress.episode}` : t("Unstarted · progress is tracked separately from watched episodes.")}</p>
            <form @submit=${this.setProgress}>
              <div class="fields">
                <label>${t("Season")}<input name="season" type="number" min="0" max="10000" required .value=${String(progress?.season ?? 0)}></label>
                <label>${t("Episode")}<input name="episode" type="number" min="1" max="10000" required .value=${String(progress?.episode ?? 1)}></label>
                <button class="action" ?disabled=${this.busy} type="submit">${t("Save progress")}</button>
              </div>
            </form>
            <p class="muted small">${t("Completed and paused states are not supported by the tracking model.")}</p>
          </section>` : nothing}
        ${mediaId ? html`
          <section>
            <h2>${t("Record a viewing")}</h2>
            <form @submit=${this.recordViewing}>
              <div class="fields">
                <label>${t("Watched at")}<input name="watched_at" type="datetime-local" required .value=${dateTimeLocal(new Date().toISOString())}></label>
                ${this.media.media_type === "tv" ? html`
                  <label>${t("Season")}<input name="season" type="number" min="0" max="10000" .value=${String(suggestedEpisode.season)}></label>
                  <label>${t("Episode")}<input name="episode" type="number" min="1" max="10000" .value=${String(suggestedEpisode.episode)}></label>` : nothing}
                <button class="action primary" ?disabled=${this.busy} type="submit">${t("Record viewing")}</button>
              </div>
            </form>
          </section>
          <section>
            <h2>${t("Viewing history")}</h2>
            ${this.local?.viewings.length ? html`<div class="history">${this.local.viewings.map((viewing) => html`<div class="viewing"><span class="small">${viewing.diary_date ? `${t("Letterboxd diary date")} ${formatHassDate(this.hass, viewing.diary_date)}${viewing.updated_at !== viewing.created_at ? ` · ${t("Updated viewing")}: ${formatHassDateTime(this.hass, viewing.watched_at)}` : ""}` : formatHassDateTime(this.hass, viewing.watched_at)}${viewing.diary_rating != null ? ` · ${t("Diary rating")} ${viewing.diary_rating / 2} / 5` : ""}${viewing.season !== null ? ` · S${viewing.season} E${viewing.episode}` : ""}</span><button class="action small" ?disabled=${this.busy} @click=${() => this.emit({ action: "remove-viewing", viewingId: viewing.id })}>${t("Remove")}</button></div>`)}</div>` : html`<p class="muted">${t("No viewings recorded.")}</p>`}
          </section>` : nothing}
      </div>
      ${this.metadata ? html`<section class="credits" aria-label=${t("Cast and crew")}>
        <h2>${t("Cast")}</h2>
        ${this.metadata.cast.length ? html`<ul class="credit-list">${this.metadata.cast.slice(0, 8).map((credit) => html`<li><strong>${credit.name}</strong>${credit.role ? html`<span>${credit.role}</span>` : nothing}</li>`)}</ul>` : html`<p class="muted">${t("No cast information available.")}</p>`}
        ${this.metadata.crew.length ? html`<h2 class="crew-heading">${t("Crew")}</h2><ul class="credit-list">${this.metadata.crew.slice(0, 4).map((credit) => html`<li><strong>${credit.name}</strong>${credit.role ? html`<span>${credit.role}</span>` : nothing}</li>`)}</ul>` : nothing}
      </section>` : nothing}
      ${this.metadata?.recommendations.length ? html`<section class="recommended"><h2>${t("Recommended")}</h2><div class="recommendations">${this.metadata.recommendations.slice(0, 6).map((item) => html`<cinetrack-media-tile .hass=${this.hass} .media=${metadataMediaCard(item)} compact></cinetrack-media-tile>`)}</div></section>` : nothing}
      ${this.metadata ? html`<p class="attribution"><a href="https://www.themoviedb.org/about/logos-attribution" target="_blank" rel="noopener noreferrer"><img src=${tmdbLogoUrl} alt="The Movie Database" loading="lazy"></a> · ${t("This product uses the TMDB API but is not endorsed or certified by TMDB.")} ${t("Artwork is loaded from TMDB and may disclose your IP address to its image host.")}</p>` : nothing}
    `;
  }

  private renderProvider(provider: AvailabilityProvider) {
    const logo = artworkUrl(provider.logo_path, "w92");
    return html`<li title=${provider.name}>
      ${logo ? html`<img class="provider-logo" src=${logo} alt=${provider.name} loading="lazy" referrerpolicy="no-referrer" @load=${(event: Event) => {
        const image = event.currentTarget as HTMLImageElement;
        image.hidden = false;
        const fallback = image.nextElementSibling;
        if (fallback instanceof HTMLElement) fallback.hidden = true;
      }} @error=${(event: Event) => {
        const image = event.currentTarget as HTMLImageElement;
        image.hidden = true;
        const fallback = image.nextElementSibling;
        if (fallback instanceof HTMLElement) fallback.hidden = false;
      }}>` : nothing}
      <span class="provider-fallback" ?hidden=${Boolean(logo)}>${provider.name}</span>
    </li>`;
  }
}

if (!customElements.get("cinetrack-media-detail")) {
  customElements.define("cinetrack-media-detail", CineTrackMediaDetail);
}
