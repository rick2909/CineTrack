// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { CineTrackPanel } from "./cinetrack-panel";
import type { Hass } from "./client";
import type { CineTrackMediaTile } from "./media-tile";
import { themeStyles } from "./theme";

const overview = {
  revision: 1,
  profile: { id: "profile", name: "Default" },
  counts: { library: 1, watchlist: 0, watched: 2, viewings: 3 },
};

function makeHass(callWS = vi.fn(async (message: Record<string, unknown>) => {
  if (message.type === "cinetrack/v1/overview") return overview;
  return { items: [{ id: "local-id", media_type: "movie", title: "A film" }] };
})): Hass {
  return { connected: true, connection: {}, callWS: callWS as Hass["callWS"] };
}

async function settled(panel: CineTrackPanel): Promise<void> {
  await Promise.resolve();
  await Promise.resolve();
  await panel.updateComplete;
}

async function mount(hass = makeHass()): Promise<CineTrackPanel> {
  const panel = document.createElement("cinetrack-panel") as CineTrackPanel;
  panel.hass = hass;
  panel.panel = { config: { config_entry_id: "entry" } };
  document.body.append(panel);
  await panel.updateComplete;
  await settled(panel);
  return panel;
}

function click(panel: CineTrackPanel, label: string): void {
  const button = Array.from(panel.shadowRoot!.querySelectorAll<HTMLButtonElement>(".nav-button"))
    .find((item) => item.textContent?.includes(label));
  if (!button) throw new Error(`Missing navigation: ${label}`);
  button.click();
}

describe("CineTrack panel", () => {
  afterEach(() => {
    document.body.replaceChildren();
    vi.restoreAllMocks();
  });

  it("uses the HA connection and shows real overview and library data", async () => {
    const hass = makeHass();
    const panel = await mount(hass);
    expect(hass.callWS).toHaveBeenCalledWith({ type: "cinetrack/v1/overview", config_entry_id: "entry" });
    expect(panel.shadowRoot?.textContent).toContain("Titles watched");
    expect(panel.shadowRoot?.querySelector(".stat strong")?.textContent).toBe("1");
    click(panel, "My Library");
    await settled(panel);
    expect(hass.callWS).toHaveBeenCalledWith({
      type: "cinetrack/v1/library", config_entry_id: "entry", profile_id: "profile",
    });
    const tile = panel.shadowRoot?.querySelector<CineTrackMediaTile>("cinetrack-media-tile");
    await tile?.updateComplete;
    expect(tile?.shadowRoot?.textContent).toContain("A film");
    expect(panel.shadowRoot?.querySelector('[aria-current="page"]')?.textContent).toContain("My Library");
  });

  it("shows empty and unavailable sections without inventing media", async () => {
    const hass = makeHass(vi.fn(async (message) => message.type === "cinetrack/v1/overview" ? overview : { items: [] }));
    const panel = await mount(hass);
    click(panel, "Watchlist");
    await settled(panel);
    expect(panel.shadowRoot?.textContent).toContain("Your watchlist is empty");
    click(panel, "Discover");
    await settled(panel);
    expect(panel.shadowRoot?.textContent).toContain("future update");
    expect(panel.shadowRoot?.querySelector("cinetrack-media-tile")).toBeNull();
  });

  it("shows errors, retries, and reloads after reconnection", async () => {
    const callWS = vi.fn().mockRejectedValueOnce(new Error("failure")).mockResolvedValue(overview);
    const hass = makeHass(callWS);
    const panel = await mount(hass);
    expect(panel.shadowRoot?.textContent).toContain("Could not load CineTrack");
    panel.shadowRoot?.querySelector<HTMLButtonElement>(".retry")?.click();
    await settled(panel);
    expect(panel.shadowRoot?.textContent).toContain("Titles watched");
    panel.hass = { ...hass, connected: false };
    await panel.updateComplete;
    await settled(panel);
    expect(panel.shadowRoot?.textContent).toContain("Connection lost");
    panel.hass = { ...hass, connected: true };
    await panel.updateComplete;
    await settled(panel);
    expect(panel.shadowRoot?.textContent).toContain("Titles watched");
    expect(callWS).toHaveBeenCalledTimes(3);
  });

  it("does not refetch on unrelated hass updates and supports manual refresh", async () => {
    const hass = makeHass();
    const panel = await mount(hass);
    panel.hass = { ...hass };
    await panel.updateComplete;
    await settled(panel);
    expect(hass.callWS).toHaveBeenCalledTimes(1);
    panel.shadowRoot?.querySelector<HTMLButtonElement>(".refresh")?.click();
    await settled(panel);
    expect(hass.callWS).toHaveBeenCalledTimes(2);
  });

  it("reports missing panel configuration instead of querying an unknown entry", async () => {
    const hass = makeHass();
    const panel = document.createElement("cinetrack-panel") as CineTrackPanel;
    panel.hass = hass;
    document.body.append(panel);
    await panel.updateComplete;
    await settled(panel);
    expect(panel.shadowRoot?.textContent).toContain("Could not load CineTrack");
    expect(hass.callWS).not.toHaveBeenCalled();
  });

  it("discards stale responses when navigation changes", async () => {
    let resolve!: (value: typeof overview) => void;
    const pending = new Promise<typeof overview>((done) => { resolve = done; });
    const callWS = vi.fn().mockReturnValueOnce(pending).mockResolvedValue(overview);
    const panel = document.createElement("cinetrack-panel") as CineTrackPanel;
    panel.hass = makeHass(callWS);
    panel.panel = { config: { config_entry_id: "entry" } };
    document.body.append(panel);
    await panel.updateComplete;
    click(panel, "Discover");
    await settled(panel);
    resolve(overview);
    await settled(panel);
    expect(panel.shadowRoot?.textContent).toContain("Discover something new");
  });

  it("opens the HA sidebar in a narrow layout", async () => {
    const panel = await mount();
    panel.narrow = true;
    await panel.updateComplete;
    const handler = vi.fn();
    document.body.addEventListener("hass-toggle-menu", handler, { once: true });
    panel.shadowRoot?.querySelector<HTMLButtonElement>(".menu")?.click();
    expect(handler).toHaveBeenCalledOnce();
    expect(handler.mock.calls[0][0].composed).toBe(true);
  });

  it("uses inherited HA tokens and responsive styles", () => {
    expect(themeStyles.cssText).toContain("var(--primary-background-color)");
    expect(themeStyles.cssText).toContain("var(--primary-text-color)");
    const styles = CineTrackPanel.styles[1].cssText;
    expect(styles).toContain("var(--primary-color)");
    expect(styles).toContain("var(--card-background-color)");
    expect(styles).toContain("@container (max-width: 800px)");
    expect(styles).toContain("@container (max-width: 400px)");
  });
});
