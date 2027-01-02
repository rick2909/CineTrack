import { LitElement, css, html, nothing } from "lit";
import { dateTimeLocal, formatHassDateTime, letterboxdLink, localMediaCard, type Hass, type ViewingHistoryItem } from "./client";
import { cardSurfaceStyles } from "./theme";
import { localize, type TranslationKey } from "./localize";
import "./row-poster";

export class CineTrackViewingRow extends LitElement {
  static properties = {
    item: { attribute: false },
    hass: { attribute: false },
    posterPath: { attribute: false },
    lastLogged: { type: Boolean },
    busy: { type: Boolean },
    editing: { type: Boolean },
  };
  declare item?: ViewingHistoryItem;
  declare hass?: Hass;
  declare posterPath?: string | null;
  declare lastLogged: boolean;
  declare busy: boolean;
  declare editing: boolean;

  constructor() {
    super();
    this.lastLogged = false;
    this.busy = false;
    this.editing = false;
  }

  static styles = css`
    :host { display: block; }
    article { display: grid; grid-template-columns: 60px minmax(0, 1fr) auto; gap: 12px; align-items: center; ${cardSurfaceStyles} border-radius: var(--ha-card-border-radius, 10px); background: var(--card-background-color); padding: 14px; }
    button, input { font: inherit; color: inherit; }
    button { cursor: pointer; }
    .title { background: transparent; border: 0; color: var(--primary-color); padding: 0; text-align: left; font-weight: 600; }
    .meta { color: var(--secondary-text-color); font-size: .84rem; margin-top: 5px; }
    .actions { display: flex; gap: 6px; }
    .action { border: 1px solid var(--divider-color); background: var(--card-background-color); border-radius: 7px; padding: 7px 10px; }
    .actions .action { display: grid; place-items: center; width: 40px; height: 40px; padding: 8px; }
    .actions ha-icon, a ha-icon { --mdc-icon-size: 19px; }
    a { display: inline-flex; align-items: center; gap: 5px; margin-top: 6px; color: var(--primary-color); font-size: .8rem; }
    form { grid-column: 1 / -1; display: flex; gap: 8px; align-items: end; flex-wrap: wrap; }
    label { display: grid; gap: 4px; color: var(--secondary-text-color); font-size: .8rem; }
    input { min-height: 36px; border: 1px solid var(--divider-color); border-radius: 6px; padding: 6px; background: var(--card-background-color); }
    :focus-visible { outline: 2px solid var(--primary-color); outline-offset: 3px; }
    @media (max-width: 480px) { article { gap: 8px; padding: 10px; } .actions { flex-direction: column; } }
  `;

  private emit(name: string, detail: Record<string, unknown> = {}): void {
    this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }));
  }

  private save(event: SubmitEvent): void {
    event.preventDefault();
    const date = new FormData(event.currentTarget as HTMLFormElement).get("watched_at");
    if (typeof date !== "string" || !date) return;
    this.emit("edit-viewing", {
      viewingId: this.item!.viewing.id,
      watchedAt: new Date(date).toISOString(),
    });
    this.editing = false;
  }

  protected render() {
    if (!this.item) return nothing;
    const { viewing, media, rating } = this.item;
    const t = (text: TranslationKey) => localize(this.hass, text);
    return html`<article>
      <cinetrack-row-poster .mediaType=${media.media_type} .posterPath=${this.posterPath}></cinetrack-row-poster>
      <div>
        <button class="title" @click=${() => this.emit("open-media", { media: localMediaCard(media) })}>${media.title}</button>
        <div class="meta">${t(media.media_type === "movie" ? "Movie" : "TV show")} · ${t(this.lastLogged ? "Last logged" : "Logged")}: ${viewing.diary_date ? `${t("Letterboxd diary date")} ${formatHassDateTime(this.hass, viewing.diary_date, true)}${viewing.updated_at !== viewing.created_at ? ` · ${t("Updated viewing")}: ${formatHassDateTime(this.hass, viewing.watched_at)}` : ""}` : formatHassDateTime(this.hass, viewing.watched_at)}${viewing.season !== null ? ` · ${t("Season")} ${viewing.season}, ${t("Episode").toLowerCase()} ${viewing.episode}` : ""}${rating ? ` · ${t("Personal rating")} ${rating.value.toFixed(1)} / 10` : ""}${viewing.diary_rating != null ? ` · ${t("Diary rating")} ${viewing.diary_rating / 2} / 5` : ""}</div>
        ${media.media_type === "movie" ? html`<a href=${letterboxdLink(media.title, viewing.diary_url)} target="_blank" rel="noopener noreferrer"><ha-icon icon="mdi:open-in-new"></ha-icon>${t("Open Letterboxd to log manually")}</a>` : nothing}
      </div>
      <div class="actions">
        <button class="action" type="button" aria-label="${t("Edit viewing of")} ${media.title}" title=${t("Edit viewing")} ?disabled=${this.busy} @click=${() => { this.editing = !this.editing; }}><ha-icon icon="mdi:pencil-outline"></ha-icon></button>
        <button class="action" type="button" aria-label="${t("Remove viewing of")} ${media.title}" title=${t("Remove viewing")} ?disabled=${this.busy} @click=${() => this.emit("remove-viewing", { viewingId: viewing.id })}><ha-icon icon="mdi:delete-outline"></ha-icon></button>
      </div>
      ${this.editing ? html`<form @submit=${this.save}>
        <label>${t("Watched at")}<input name="watched_at" type="datetime-local" required .value=${dateTimeLocal(viewing.watched_at)}></label>
        <button class="action" type="submit" ?disabled=${this.busy}>${t("Save")}</button>
        <button class="action" type="button" @click=${() => { this.editing = false; }}>${t("Cancel")}</button>
      </form>` : nothing}
    </article>`;
  }
}

if (!customElements.get("cinetrack-viewing-row")) {
  customElements.define("cinetrack-viewing-row", CineTrackViewingRow);
}
