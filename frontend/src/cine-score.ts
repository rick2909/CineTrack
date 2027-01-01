import { LitElement, css, html, nothing } from "lit";
import { localize, type TranslationKey } from "./localize";
import type { Hass } from "./client";

const descriptions: TranslationKey[] = [
  "Terrible", "Very Poor", "Poor", "Below Average", "Average",
  "Good", "Great", "Excellent", "Masterpiece",
];

export class CineTrackCineScore extends LitElement {
  static properties = {
    value: { attribute: false },
    hass: { attribute: false },
    disabled: { type: Boolean },
    allowClear: { type: Boolean },
  };

  declare value: number | null;
  declare hass?: Hass;
  declare disabled: boolean;
  declare allowClear: boolean;
  private pointerId: number | null = null;

  constructor() {
    super();
    this.value = null;
    this.disabled = false;
    this.allowClear = false;
  }

  static styles = css`
    :host { display: block; min-width: 0; max-width: 440px; }
    .heading { color: var(--secondary-text-color); font-size: .82rem; }
    .score { display: flex; align-items: baseline; gap: 6px; margin-top: 8px; line-height: 1; }
    .number { font-size: clamp(2.6rem, 8vw, 3.5rem); font-weight: 700; letter-spacing: -.05em; }
    .out-of { color: var(--secondary-text-color); font-size: .9rem; }
    .description { min-height: 1.2em; margin: 7px 0 10px; color: var(--primary-color); font-size: .72rem; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; }
    .film { --film-rail: color-mix(in srgb, var(--primary-text-color) 22%, var(--card-background-color)); box-sizing: border-box; position: relative; display: flex; width: 100%; height: 68px; padding: 11px 2px; border: 1px solid var(--divider-color); border-radius: 5px; background: var(--film-rail); cursor: pointer; touch-action: none; user-select: none; }
    .film::before, .film::after { content: ""; position: absolute; left: 3px; right: 3px; height: 6px; background: repeating-linear-gradient(to right, var(--secondary-text-color) 0 5px, transparent 5px 11px); opacity: .8; pointer-events: none; }
    .film::before { top: 2px; }
    .film::after { bottom: 2px; }
    .frame { box-sizing: border-box; flex: 1; min-width: 0; border-right: 2px solid var(--film-rail); background: color-mix(in srgb, var(--secondary-text-color) 12%, var(--card-background-color)); overflow: hidden; }
    .fill { height: 100%; background: var(--primary-color); transition: width 150ms ease; }
    .film:focus-visible, button:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 3px; }
    .film[aria-disabled="true"] { opacity: .6; cursor: default; }
    .scale { display: flex; justify-content: space-between; margin-top: 5px; color: var(--secondary-text-color); font-size: .72rem; }
    button { margin-top: 8px; padding: 3px 0; border: 0; background: none; color: var(--primary-color); font: inherit; font-size: .82rem; cursor: pointer; }
    @media (prefers-reduced-motion: reduce) { .fill { transition: none; } }
  `;

  private change(value: number | null): void {
    if (this.disabled || value === this.value) return;
    this.value = value;
    this.dispatchEvent(new CustomEvent("rating-change", {
      detail: { value }, bubbles: true, composed: true,
    }));
  }

  private updatePointer(event: PointerEvent): void {
    const film = event.currentTarget as HTMLElement;
    const bounds = film.getBoundingClientRect();
    if (!bounds.width) return;
    const position = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    this.change(Math.max(1, Math.ceil(position * 20) / 2));
  }

  private pointerDown(event: PointerEvent): void {
    if (this.disabled || !event.isPrimary || event.button !== 0) return;
    this.pointerId = event.pointerId;
    const film = event.currentTarget as HTMLElement;
    film.focus();
    film.setPointerCapture(event.pointerId);
    this.updatePointer(event);
    event.preventDefault();
  }

  private pointerMove(event: PointerEvent): void {
    if (event.pointerId === this.pointerId) this.updatePointer(event);
  }

  private pointerEnd(event: PointerEvent): void {
    if (event.pointerId === this.pointerId) this.pointerId = null;
  }

  private keyDown(event: KeyboardEvent): void {
    if (this.disabled) return;
    let value: number;
    switch (event.key) {
      case "ArrowRight": case "ArrowUp": value = this.value === null ? 1 : this.value + .5; break;
      case "ArrowLeft": case "ArrowDown": value = this.value === null ? 1 : this.value - .5; break;
      case "Home": value = 1; break;
      case "End": value = 10; break;
      case "PageUp": value = (this.value ?? 1) + 1; break;
      case "PageDown": value = (this.value ?? 1) - 1; break;
      default: return;
    }
    event.preventDefault();
    this.change(Math.max(1, Math.min(10, value)));
  }

  protected render() {
    const t = (text: TranslationKey) => localize(this.hass, text);
    const description = this.value === null ? t("Not rated") : t(descriptions[Math.min(8, Math.floor(this.value) - 1)]);
    return html`
      <div class="heading">${t("Personal rating")}</div>
      <div class="score"><span class="number">${this.value === null ? "—" : this.value.toFixed(1)}</span><span class="out-of">/ 10</span></div>
      <div class="description">${description}</div>
      <div class="film" role="slider" tabindex=${this.disabled ? -1 : 0}
        aria-label=${t("Personal rating")} aria-valuemin="1" aria-valuemax="10"
        aria-valuenow=${this.value ?? 1} aria-valuetext=${this.value === null ? description : `${this.value.toFixed(1)} / 10 · ${description}`}
        aria-disabled=${String(this.disabled)}
        @pointerdown=${this.pointerDown} @pointermove=${this.pointerMove}
        @pointerup=${this.pointerEnd} @pointercancel=${this.pointerEnd}
        @lostpointercapture=${this.pointerEnd} @keydown=${this.keyDown}>
        ${Array.from({ length: 10 }, (_, index) => html`<div class="frame" aria-hidden="true"><div class="fill" style="width: ${Math.max(0, Math.min(1, (this.value ?? 0) - index)) * 100}%"></div></div>`)}
      </div>
      <div class="scale" aria-hidden="true"><span>1.0</span><span>10.0</span></div>
      ${this.allowClear && this.value !== null ? html`<button type="button" ?disabled=${this.disabled} @click=${() => this.change(null)}>${t("Leave rating unchanged")}</button>` : nothing}
    `;
  }
}

if (!customElements.get("cinetrack-cine-score")) {
  customElements.define("cinetrack-cine-score", CineTrackCineScore);
}
