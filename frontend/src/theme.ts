import { css } from "lit";

export const cardBorderStyles = css`
  border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color));
`;

export const cardSurfaceStyles = css`
  ${cardBorderStyles}
  box-shadow: var(--ha-card-box-shadow, none);
`;

export const themeStyles = css`
  :host {
    display: block;
    color: var(--primary-text-color);
    background: var(--primary-background-color);
    font-family: var(--paper-font-body1_-_font-family, Roboto, sans-serif);
    min-height: 100%;
  }

  button {
    color: inherit;
    font: inherit;
  }
`;
