import { LitElement, css, html, nothing } from "lit";
import { cardSurfaceStyles } from "./theme";
import { formatHassDate, type Hass, type Media } from "./client";
import { localize, localizeFormat, type TranslationKey } from "./localize";

interface Candidate {
  id: string;
  title: string;
  duplicate: boolean;
}

interface DiaryRow {
  index: number;
  title: string;
  year: number | null;
  watched_date: string;
  rating: number | null;
  url: string | null;
  candidates: Candidate[];
}

interface Preview {
  revision: number;
  rows: DiaryRow[];
  media: Media[];
}

export class CineTrackLetterboxdImport extends LitElement {
  static properties = {
    hass: { attribute: false },
    entryId: { attribute: false },
    profileId: { attribute: false },
    preview: { state: true },
    busy: { state: true },
    message: { state: true },
  };

  declare hass?: Hass;
  declare entryId?: string;
  declare profileId?: string;
  declare private preview?: Preview;
  declare private busy: boolean;
  declare private message: string;
  private csv = "";

  constructor() {
    super();
    this.busy = false;
    this.message = "";
  }

  static styles = css`
    :host { display: block; color: var(--primary-text-color); }
    section { ${cardSurfaceStyles} border-radius: var(--ha-card-border-radius, 10px); background: var(--card-background-color); padding: 18px; margin-bottom: 20px; }
    h2 { margin: 0 0 10px; font-size: 1.1rem; }
    p { color: var(--secondary-text-color); line-height: 1.5; }
    label { display: grid; gap: 5px; }
    input, select, button { font: inherit; color: inherit; max-width: 100%; }
    select, button { border: 1px solid var(--divider-color); border-radius: 7px; background: var(--card-background-color); padding: 8px; }
    button { cursor: pointer; margin-top: 12px; }
    .row { border-top: 1px solid var(--divider-color); padding: 12px 0; display: grid; gap: 6px; }
    .row p { margin: 0; }
    .error { color: var(--error-color, var(--error-state-color)); }
    :focus-visible { outline: 2px solid var(--primary-color); outline-offset: 3px; }
  `;

  private async selectFile(event: Event): Promise<void> {
    this.preview = undefined;
    this.csv = "";
    this.message = "";
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = "";
    if (!file || !this.hass || !this.entryId || !this.profileId) return;
    if (file.size > 1_000_000) {
      this.message = localize(this.hass, "The file must be at most 1 MB.");
      return;
    }
    this.busy = true;
    try {
      const csv = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
      const preview = await this.hass.callWS<Preview>({
        type: "cinetrack/v1/letterboxd/preview",
        config_entry_id: this.entryId,
        profile_id: this.profileId,
        csv,
      });
      this.csv = csv;
      this.preview = preview;
    } catch {
      this.message = localize(this.hass, "Could not read the diary CSV. Check the format, dates, ratings and 500-row limit.");
    } finally {
      this.busy = false;
    }
  }

  private async importRows(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    if (!this.preview || !this.hass || !this.entryId || !this.profileId || this.busy) return;
    const form = event.currentTarget as HTMLFormElement;
    const selections = Array.from(form.querySelectorAll<HTMLSelectElement>("select"))
      .filter((select) => select.value !== "skip")
      .map((select) => ({ index: Number(select.name), media_id: select.value }));
    if (!selections.length) {
      this.message = localize(this.hass, "Choose at least one entry to import.");
      return;
    }
    if (!window.confirm(localizeFormat(this.hass, "Import {count} selected diary entries into CineTrack?", { count: selections.length }))) return;
    this.busy = true;
    this.message = "";
    try {
      const result = await this.hass.callWS<{ count: number }>({
        type: "cinetrack/v1/letterboxd/import",
        config_entry_id: this.entryId,
        profile_id: this.profileId,
        expected_revision: this.preview.revision,
        csv: this.csv,
        selections,
      });
      this.csv = "";
      this.preview = undefined;
      this.message = localizeFormat(this.hass, "Imported {count} viewing sessions. Personal ratings were not changed.", { count: result.count });
      this.dispatchEvent(new CustomEvent("diary-imported", {
        detail: { count: result.count },
        bubbles: true,
        composed: true,
      }));
    } catch {
      this.message = localize(this.hass, "Import failed: the library may have changed or a selected viewing already exists. Select the file again to refresh the preview.");
    } finally {
      this.busy = false;
    }
  }

  protected render() {
    const t = (text: TranslationKey) => localize(this.hass, text);
    return html`<section>
      <h2>${t("Import Letterboxd diary")}</h2>
      <p>${t("Choose your exported diary.csv. Review each match before importing; skipped rows are not changed. Imported ratings are kept with the viewing and never overwrite your personal rating.")}</p>
      <label>${t("Diary CSV")}<input type="file" accept=".csv,text/csv" ?disabled=${this.busy} @change=${this.selectFile}></label>
      ${this.message ? html`<p role="status">${this.message}</p>` : nothing}
      ${this.preview ? html`<form @submit=${this.importRows}>
        <p>${t("Choose an existing movie or create a new one. Titles and years are hints, not verified matches. Entries on a date with an existing viewing are rejected to prevent duplicates.")}</p>
        ${this.preview.rows.map((row) => {
          const candidates = new Map(row.candidates.map((candidate) => [candidate.id, candidate]));
          return html`<div class="row">
            <strong>${row.title}${row.year ? ` (${row.year})` : ""}</strong>
            <p>${formatHassDate(this.hass, row.watched_date)}${row.rating !== null ? ` · ${t("Diary rating")} ${row.rating / 2} / 5` : ""}</p>
            <label>${t("Import as")}<select name=${String(row.index)} ?disabled=${this.busy}>
              <option value="skip">${t("Skip")}</option>
              <option value="new" ?disabled=${row.candidates.length > 0}>${t("Create a new movie")}${row.candidates.length ? ` · ${t("review the possible matches")}` : ""}</option>
              ${this.preview!.media.map((media) => html`<option value=${media.id} ?disabled=${candidates.get(media.id)?.duplicate ?? false}>${media.title}${candidates.has(media.id) ? ` · ${t("possible match")}` : ""}${candidates.get(media.id)?.duplicate ? ` · ${t("already viewed on this date")}` : ""}</option>`)}
            </select></label>
          </div>`;
        })}
        <button type="submit" ?disabled=${this.busy}>${t("Confirm selected imports")}</button>
      </form>` : nothing}
    </section>`;
  }
}

if (!customElements.get("cinetrack-letterboxd-import")) {
  customElements.define("cinetrack-letterboxd-import", CineTrackLetterboxdImport);
}
