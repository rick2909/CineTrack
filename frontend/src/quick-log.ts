import { LitElement, css, html, nothing } from "lit";
import { cardSurfaceStyles } from "./theme";
import { dateTimeLocal, letterboxdLink, type Hass, type MediaCard } from "./client";
import { localize, type TranslationKey } from "./localize";

export class CineTrackQuickLog extends LitElement {
  static properties = {
    media: { attribute: false },
    hass: { attribute: false },
    busy: { type: Boolean },
    result: { type: String },
    message: { type: String },
    suggestedEpisode: { attribute: false },
  };

  declare media: MediaCard;
  declare hass?: Hass;
  declare busy: boolean;
  declare result: "form" | "saved" | "uncertain";
  declare message: string;
  declare suggestedEpisode?: { season: number; episode: number };
  private readonly now = dateTimeLocal(new Date().toISOString());

  constructor() {
    super();
    this.busy = false;
    this.result = "form";
    this.message = "";
  }

  static styles = css`
    dialog { width: min(440px, calc(100vw - 32px)); max-height: calc(100vh - 32px); overflow: auto; box-sizing: border-box; ${cardSurfaceStyles} border-radius: var(--ha-card-border-radius, 12px); padding: 22px; background: var(--card-background-color); color: var(--primary-text-color); font: inherit; }
    dialog::backdrop { background: color-mix(in srgb, var(--primary-text-color) 45%, transparent); }
    h2 { margin: 0 0 12px; font-size: 1.2rem; }
    p { line-height: 1.5; color: var(--secondary-text-color); }
    form { display: grid; gap: 14px; }
    label { display: grid; gap: 5px; color: var(--secondary-text-color); font-size: .9rem; }
    input, select, button, a { font: inherit; }
    input, select { box-sizing: border-box; width: 100%; min-height: 40px; padding: 8px; border: 1px solid var(--divider-color); border-radius: 8px; background: var(--card-background-color); color: var(--primary-text-color); }
    .episodes { display: flex; gap: 10px; }
    .episodes label { flex: 1; min-width: 0; }
    .actions { display: flex; gap: 8px; flex-wrap: wrap; }
    button, .link { cursor: pointer; border: 1px solid var(--divider-color); border-radius: 8px; padding: 9px 12px; background: var(--card-background-color); color: var(--primary-text-color); }
    .primary { border-color: var(--primary-color); background: var(--primary-color); color: var(--text-primary-color, var(--primary-text-color)); }
    .link { display: inline-block; text-decoration: none; }
    :focus-visible { outline: 2px solid var(--primary-color); outline-offset: 3px; }
  `;

  protected firstUpdated(): void {
    this.shadowRoot!.querySelector("dialog")!.showModal();
  }

  private close(): void {
    if (!this.busy) this.dispatchEvent(new CustomEvent("quick-close", { bubbles: true, composed: true }));
  }

  private submit(event: SubmitEvent): void {
    event.preventDefault();
    if (this.busy) return;
    const form = event.currentTarget as HTMLFormElement;
    const values = new FormData(form);
    const watchedAt = String(values.get("watched_at") ?? "");
    const season = String(values.get("season") ?? "");
    const episode = String(values.get("episode") ?? "");
    if ((season === "") !== (episode === "")) {
      const input = form.querySelector<HTMLInputElement>(season === "" ? '[name="season"]' : '[name="episode"]')!;
      input.setCustomValidity(localize(this.hass, "Enter both season and episode, or leave both blank."));
      input.reportValidity();
      input.setCustomValidity("");
      return;
    }
    const date = new Date(watchedAt);
    if (!watchedAt || !Number.isFinite(date.getTime())) {
      form.querySelector<HTMLInputElement>('[name="watched_at"]')?.reportValidity();
      return;
    }
    const rating = String(values.get("rating") ?? "");
    this.dispatchEvent(new CustomEvent("quick-log-save", {
      detail: {
        watchedAt: date.toISOString(),
        ...(rating ? { rating: Number(rating) } : {}),
        ...(season !== "" ? { season: Number(season), episode: Number(episode) } : {}),
      },
      bubbles: true, composed: true,
    }));
  }

  protected render() {
    const t = (text: TranslationKey) => localize(this.hass, text);
    return html`<dialog aria-labelledby="quick-log-title" @cancel=${(event: Event) => { event.preventDefault(); this.close(); }}>
      <h2 id="quick-log-title">${this.result === "form" ? `${t("Log")} ${this.media.title}` : t(this.result === "saved" ? "Viewing saved" : "Viewing not confirmed")}</h2>
      ${this.message ? html`<p role="status">${this.message}</p>` : nothing}
      ${this.result === "form" ? html`<form @submit=${this.submit}>
        <label>${t("Watched at")}<input name="watched_at" type="datetime-local" required .value=${this.now} ?disabled=${this.busy}></label>
        <label>${t("Personal rating for this title")}
          <select name="rating" ?disabled=${this.busy}>
            <option value="">${t("Leave rating unchanged")}</option>
            ${Array.from({ length: 10 }, (_, index) => index + 1).map((value) => html`<option value=${value}>${value / 2} / 5</option>`)}
          </select>
        </label>
        <p>${t("Choosing a rating replaces any existing personal rating for this title.")}</p>
        ${this.media.media_type === "tv" ? html`<div class="episodes">
          <label>${t("Season")}<input name="season" type="number" min="0" max="10000" .value=${String(this.suggestedEpisode?.season ?? 1)} ?disabled=${this.busy}></label>
          <label>${t("Episode")}<input name="episode" type="number" min="1" max="10000" .value=${String(this.suggestedEpisode?.episode ?? 1)} ?disabled=${this.busy}></label>
        </div><p>${t("Enter both to log an episode, or leave both blank to log the whole show.")}</p>` : nothing}
        <div class="actions">
          <button type="submit" class="primary" ?disabled=${this.busy}>${t(this.busy ? "Saving…" : "Save viewing")}</button>
          <button type="button" ?disabled=${this.busy} @click=${this.close}>${t("Cancel")}</button>
        </div>
      </form>` : html`
        ${this.result === "saved" && this.media.media_type === "movie" ? html`
          <p>${t("Would you also like to log this on Letterboxd? Open it and complete the diary entry there; CineTrack cannot post it for you.")}</p>
          <div class="actions"><a class="link primary" href=${letterboxdLink(this.media.title)} target="_blank" rel="noopener noreferrer">${t("Open Letterboxd ↗")}</a><button type="button" @click=${this.close}>${t("Done")}</button></div>
        ` : html`<button type="button" @click=${this.close}>${t("Done")}</button>`}
      `}
    </dialog>`;
  }
}

if (!customElements.get("cinetrack-quick-log")) {
  customElements.define("cinetrack-quick-log", CineTrackQuickLog);
}
