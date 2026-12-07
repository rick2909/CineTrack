// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { CineTrackPanel } from "./cinetrack-panel";
import { themeStyles } from "./theme";

describe("CineTrack panel", () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  it("renders the scaffold and opens the HA sidebar in a narrow layout", async () => {
    const panel = document.createElement("cinetrack-panel") as CineTrackPanel;
    panel.narrow = true;
    document.body.append(panel);
    await panel.updateComplete;

    const handler = vi.fn();
    document.body.addEventListener("hass-toggle-menu", handler, { once: true });
    const button = panel.shadowRoot?.querySelector("button");
    expect(panel.shadowRoot?.textContent).toContain("CineTrack is ready");
    expect(button?.getAttribute("aria-label")).toBe("Open navigation menu");
    button?.click();
    expect(handler).toHaveBeenCalledOnce();
    expect(handler.mock.calls[0][0].composed).toBe(true);
  });

  it("uses inherited HA theme variables rather than a fixed theme", () => {
    const styles = themeStyles.cssText;
    expect(styles).toContain("var(--primary-background-color)");
    expect(styles).toContain("var(--primary-text-color)");
    expect(CineTrackPanel.styles[1].cssText).toContain("var(--secondary-text-color)");
  });
});
