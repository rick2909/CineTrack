import { LitElement, css, html } from "lit";
import { themeStyles } from "./theme";

export class CineTrackPanel extends LitElement {
  static properties = {
    narrow: { type: Boolean },
  };

  declare narrow: boolean;

  constructor() {
    super();
    this.narrow = false;
  }

  static styles = [
    themeStyles,
    css`
      header {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 16px;
        color: var(--app-header-text-color, var(--primary-text-color));
        background: var(--app-header-background-color, var(--primary-background-color));
      }

      h1 {
        font-size: 1.25rem;
        font-weight: 500;
        margin: 0;
      }

      button {
        border: 0;
        background: transparent;
        cursor: pointer;
        padding: 8px;
      }

      main {
        padding: 24px 16px;
        max-width: 960px;
        margin: 0 auto;
      }

      p {
        color: var(--secondary-text-color);
      }
    `,
  ];

  private openSidebar(): void {
    this.dispatchEvent(
      new Event("hass-toggle-menu", { bubbles: true, composed: true }),
    );
  }

  protected render() {
    return html`
      <header>
        ${this.narrow
          ? html`<button
              type="button"
              aria-label="Open navigation menu"
              @click=${this.openSidebar}
            >&#9776;</button>`
          : null}
        <h1>CineTrack</h1>
      </header>
      <main>
        <p>CineTrack is ready. Movie and TV tracking is not available yet.</p>
      </main>
    `;
  }
}

if (!customElements.get("cinetrack-panel")) {
  customElements.define("cinetrack-panel", CineTrackPanel);
}
