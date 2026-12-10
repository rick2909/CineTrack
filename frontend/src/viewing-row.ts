import { LitElement, css, html, nothing } from "lit";
import { dateTimeLocal, letterboxdLink, localMediaCard, type ViewingHistoryItem } from "./client";

export class CineTrackViewingRow extends LitElement {
  static properties = {
    item: { attribute: false },
    busy: { type: Boolean },
    editing: { type: Boolean },
  };
  declare item?: ViewingHistoryItem;
  declare busy: boolean;
  declare editing: boolean;

  constructor() {
    super();
    this.busy = false;
    this.editing = false;
  }

  static styles = css`
    :host { display: block; }
    article { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 12px; align-items: center; border: 1px solid var(--divider-color); border-radius: var(--ha-card-border-radius, 10px); background: var(--card-background-color); padding: 14px; }
    button, input { font: inherit; color: inherit; }
    button { cursor: pointer; }
    .title { background: transparent; border: 0; color: var(--primary-color); padding: 0; text-align: left; font-weight: 600; }
    .meta { color: var(--secondary-text-color); font-size: .84rem; margin-top: 5px; }
    .actions { display: flex; gap: 6px; }
    .action { border: 1px solid var(--divider-color); background: var(--card-background-color); border-radius: 7px; padding: 7px 10px; }
    a { color: var(--primary-color); }
    form { grid-column: 1 / -1; display: flex; gap: 8px; align-items: end; flex-wrap: wrap; }
    label { display: grid; gap: 4px; color: var(--secondary-text-color); font-size: .8rem; }
    input { min-height: 36px; border: 1px solid var(--divider-color); border-radius: 6px; padding: 6px; background: var(--card-background-color); }
    :focus-visible { outline: 2px solid var(--primary-color); outline-offset: 3px; }
    @media (max-width: 480px) { article { grid-template-columns: 1fr; } }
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
    return html`<article>
      <div>
        <button class="title" @click=${() => this.emit("open-media", { media: localMediaCard(media) })}>${media.title}</button>
        <div class="meta">${media.media_type === "movie" ? "Movie" : "TV show"} · ${viewing.diary_date ? `Letterboxd diary date ${viewing.diary_date}${viewing.updated_at !== viewing.created_at ? ` · Updated viewing: ${new Date(viewing.watched_at).toLocaleString()}` : ""}` : new Date(viewing.watched_at).toLocaleString()}${viewing.season !== null ? ` · Season ${viewing.season}, episode ${viewing.episode}` : ""}${rating ? ` · Personal rating ${rating.value / 2} / 5` : ""}${viewing.diary_rating != null ? ` · Diary rating ${viewing.diary_rating / 2} / 5` : ""}</div>
        ${media.media_type === "movie" ? html`<a href=${letterboxdLink(media.title, viewing.diary_url)} target="_blank" rel="noopener noreferrer">Open Letterboxd to log manually ↗</a>` : nothing}
      </div>
      <div class="actions">
        <button class="action" ?disabled=${this.busy} @click=${() => { this.editing = !this.editing; }}>Edit</button>
        <button class="action" ?disabled=${this.busy} @click=${() => this.emit("remove-viewing", { viewingId: viewing.id })}>Remove</button>
      </div>
      ${this.editing ? html`<form @submit=${this.save}>
        <label>Watched at<input name="watched_at" type="datetime-local" required .value=${dateTimeLocal(viewing.watched_at)}></label>
        <button class="action" type="submit" ?disabled=${this.busy}>Save</button>
        <button class="action" type="button" @click=${() => { this.editing = false; }}>Cancel</button>
      </form>` : nothing}
    </article>`;
  }
}

if (!customElements.get("cinetrack-viewing-row")) {
  customElements.define("cinetrack-viewing-row", CineTrackViewingRow);
}
