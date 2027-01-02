// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { LitElement } from "lit";
import type { Hass } from "./client";
import "./cinetrack-panel";
import "./cinetrack-cards";

type Card = LitElement & { hass: Hass; setConfig(config: Record<string, unknown>): void };
const film = { id: "film", title: "Film", media_type: "movie", external_ids: [{ namespace: "tmdb", value: "42" }] };
const show = { id: "show", title: "Show", media_type: "tv", external_ids: [{ namespace: "tmdb", value: "43" }] };
const tags = [
  "cinetrack-watchlist-card",
  "cinetrack-recently-watched-card",
  "cinetrack-subscriptions-card",
  "cinetrack-random-card",
  "cinetrack-requests-card",
];

function response(message: Record<string, unknown>) {
  switch (message.type) {
    case "config_entries/get": return [{ entry_id: "entry", state: "loaded" }];
    case "cinetrack/v1/overview": return { profile: { id: "profile", name: "Home" }, revision: 1 };
    case "cinetrack/v1/collection/recent": return { items: [{ media: film }, { media: show }] };
    case "cinetrack/v1/library": return { items: [film, show] };
    case "cinetrack/v1/watchlist": return { items: [film] };
    case "cinetrack/v1/history/detailed": return { items: [
      { media: film, viewing: { id: "v1", watched_at: "2025-01-01T12:00:00Z", season: null } },
      { media: film, viewing: { id: "v2", watched_at: "2025-01-02T12:00:00Z", season: null } },
    ] };
    case "cinetrack/v1/requests": return { items: [
      { media: film, request: { id: "r1", status: "approved" } },
      { media: show, request: { id: "r2", status: "unknown" } },
      { media: show, request: { id: "r3", status: "declined" } },
    ] };
    case "cinetrack/v1/metadata/availability": return {
      availability: {
        region: "NL", fetched_at: new Date().toISOString(), link: null,
        providers: message.external_id === "42"
          ? [{ name: "Stream", included_in_subscription: true, categories: ["subscription"] }]
          : [{ name: "Store", included_in_subscription: false, categories: ["rent"] }],
      },
    };
    default: throw new Error(`Unexpected command ${String(message.type)}`);
  }
}

function hassFor(callWS: (message: Record<string, unknown>) => Promise<unknown> = vi.fn(async (message) => response(message))): Hass {
  return { connected: true, connection: {}, callWS: callWS as Hass["callWS"] };
}
async function settled(card: Card) {
  await card.updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 0));
  await card.updateComplete;
}
async function mount(tag: string, hass = hassFor(), config: Record<string, unknown> = {}) {
  const card = document.createElement(tag) as Card;
  card.setConfig({ type: `custom:${tag}`, ...config });
  card.hass = hass;
  document.body.append(card);
  await settled(card);
  return card;
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe("CineTrack Lovelace cards", () => {
  it("reloads recent viewings when the signed-in user changes", async () => {
    const connection = {};
    const forUser = (id: string): Hass => ({
      connected: true,
      connection,
      user: { id },
      callWS: (async (message: Record<string, unknown>) => {
        if (message.type === "cinetrack/v1/overview") {
          return { profile: { id, name: id }, revision: 1, role: "user" };
        }
        if (message.type === "cinetrack/v1/history/detailed") {
          return { items: [{
            media: { ...film, title: `${id} private title` },
            viewing: { id, watched_at: "2025-01-01T12:00:00Z", season: null },
          }] };
        }
        return response(message);
      }) as Hass["callWS"],
    });
    const card = await mount(tags[1], forUser("alice"));
    expect(card.shadowRoot?.textContent).toContain("alice private title");
    card.hass = forUser("bob");
    await settled(card);
    expect(card.shadowRoot?.textContent).not.toContain("alice private title");
    expect(card.shadowRoot?.textContent).toContain("bob private title");
  });

  it("uses the Home Assistant language, falls back to English, and preserves custom titles", async () => {
    const hass = { ...hassFor(), language: "nl-NL" };
    const card = await mount(tags[0], hass);
    expect(card.shadowRoot?.textContent).toContain("CineTrack-kijklijst");
    expect(card.shadowRoot?.textContent).toContain("Serie");
    expect(card.shadowRoot?.textContent).toContain("CineTrack openen");
    const calls = vi.mocked(hass.callWS).mock.calls.length;
    card.hass = { ...hass, language: "fr" };
    await settled(card);
    expect(card.shadowRoot?.textContent).toContain("CineTrack Watchlist");
    expect(card.shadowRoot?.textContent).toContain("TV show");
    expect(hass.callWS).toHaveBeenCalledTimes(calls);

    const custom = await mount(tags[0], hass, { title: "My own title" });
    expect(custom.shadowRoot?.textContent).toContain("My own title");
  });

  it("translates the visual editor using Home Assistant language", async () => {
    const constructor = customElements.get(tags[0]) as CustomElementConstructor & { getConfigElement(): HTMLElement };
    const editor = constructor.getConfigElement() as LitElement & { hass: Hass; setConfig(config: Record<string, unknown>): void };
    editor.hass = { ...hassFor(), language: "nl" };
    editor.setConfig({ type: `custom:${tags[0]}` });
    document.body.append(editor);
    await editor.updateComplete;
    expect(editor.shadowRoot?.textContent).toContain("Maximumaantal");
    expect(editor.shadowRoot?.textContent).toContain("Films en series");
  });

  it("registers cards alongside the sidebar and validates configuration", () => {
    for (const tag of tags) {
      expect(customElements.get(tag)).toBeDefined();
      const card = document.createElement(tag) as Card;
      expect(() => card.setConfig({ type: `custom:${tag}`, limit: 0 })).toThrow();
      expect(() => card.setConfig({ type: `custom:${tag}`, media_type: "other" })).toThrow();
      expect(() => card.setConfig({ type: `custom:${tag}`, source: "other" })).toThrow();
    }
    expect(customElements.get("cinetrack-panel")).toBeDefined();
    const registry = (window as Window & { customCards?: { type: string }[] }).customCards;
    for (const tag of tags) expect(registry?.filter((item) => item.type === tag)).toHaveLength(1);
  });

  it("uses the HA connection and filters watchlist results", async () => {
    const hass = hassFor();
    const card = await mount(tags[0], hass, { limit: 1, media_type: "tv" });
    expect(card.shadowRoot?.textContent).toContain("Show");
    expect(card.shadowRoot?.textContent).not.toContain("Film");
    expect(hass.callWS).toHaveBeenCalledWith({ type: "config_entries/get", domain: "cinetrack" });
    expect(hass.callWS).toHaveBeenCalledWith(expect.objectContaining({
      type: "cinetrack/v1/collection/recent", config_entry_id: "entry", profile_id: "profile", kind: "watchlist",
    }));
    const before = vi.mocked(hass.callWS).mock.calls.length;
    card.hass = { ...hass };
    await settled(card);
    expect(hass.callWS).toHaveBeenCalledTimes(before);
  });

  it("shows each recent session and clearly labels request status", async () => {
    const recent = await mount(tags[1]);
    expect(recent.shadowRoot?.querySelectorAll("li")).toHaveLength(2);
    const requests = await mount(tags[4]);
    expect(requests.shadowRoot?.textContent).toContain("Approved · availability not confirmed");
    expect(requests.shadowRoot?.textContent).toContain("Outcome not confirmed");
    expect(requests.shadowRoot?.querySelectorAll("li")).toHaveLength(2);
  });

  it("formats recent dates with current Home Assistant preferences without reloading", async () => {
    const callWS = vi.fn(async (message: Record<string, unknown>) => {
      if (message.type === "cinetrack/v1/history/detailed") return { items: [
        { media: film, viewing: { id: "v1", watched_at: "2025-01-02T01:00:00Z", season: null } },
        { media: show, viewing: { id: "v2", diary_date: "2025-01-02", watched_at: "2025-01-02T01:00:00Z", season: 1, episode: 2 } },
      ] };
      return response(message);
    });
    const hass: Hass = {
      ...hassFor(callWS),
      locale: { language: "en-US", date_format: "DMY", time_format: "24", time_zone: "server" },
      config: { time_zone: "America/New_York" },
    };
    const card = await mount(tags[1], hass);
    expect(Array.from(card.shadowRoot!.querySelectorAll(".subtitle"), (item) => item.textContent)).toEqual([
      "1/1/2025", "2/1/2025 · S1 E2",
    ]);
    const calls = callWS.mock.calls.length;
    card.hass = { ...hass, locale: { ...hass.locale!, date_format: "YMD" } };
    await settled(card);
    expect(Array.from(card.shadowRoot!.querySelectorAll(".subtitle"), (item) => item.textContent)).toEqual([
      "2025/1/1", "2025/1/2 · S1 E2",
    ]);
    expect(callWS).toHaveBeenCalledTimes(calls);
  });

  it("matches subscriptions, excludes rentals and reports failures", async () => {
    const callWS = vi.fn(async (message: Record<string, unknown>) => {
      if (message.type === "cinetrack/v1/metadata/availability" && message.external_id === "43") throw new Error("offline");
      return response(message);
    });
    const card = await mount(tags[2], hassFor(callWS));
    expect(card.shadowRoot?.textContent).toContain("Film");
    expect(card.shadowRoot?.textContent).toContain("Stream");
    expect(card.shadowRoot?.textContent).toContain("1 checks failed");
    expect(card.shadowRoot?.textContent).toContain("JustWatch");
    expect(card.shadowRoot?.textContent).not.toContain("Store");
  });

  it("does not present stale availability as a subscription match", async () => {
    const card = await mount(tags[2], hassFor(vi.fn(async (message) => {
      if (message.type === "cinetrack/v1/metadata/availability") {
        const result = response(message) as { availability: { fetched_at: string } };
        result.availability.fetched_at = "2020-01-01T00:00:00Z";
        return result;
      }
      return response(message);
    })));
    expect(card.shadowRoot?.textContent).toContain("No confirmed subscription matches");
    expect(card.shadowRoot?.textContent).toContain("2 checks failed or expired");
    expect(card.shadowRoot?.querySelectorAll("li")).toHaveLength(0);
  });

  it("selects a random local title and renders an empty state", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    const card = await mount(tags[3], hassFor(), { source: "watchlist" });
    expect(card.shadowRoot?.textContent).toContain("Film");
    const empty = await mount(tags[0], hassFor(vi.fn(async (message) => {
      if (message.type === "cinetrack/v1/collection/recent") return { items: [] };
      return response(message);
    })));
    expect(empty.shadowRoot?.textContent).toContain("No matching titles");
  });

  it("handles errors, connection loss, and reconnect", async () => {
    const callWS = vi.fn(async (message: Record<string, unknown>) => response(message));
    const hass = hassFor(callWS);
    const card = await mount(tags[0], hass);
    card.hass = { ...hass, connected: false };
    await settled(card);
    expect(card.shadowRoot?.textContent).toContain("disconnected");
    callWS.mockRejectedValueOnce(new Error("not allowed"));
    card.hass = { ...hass, connected: true };
    await settled(card);
    expect(card.shadowRoot?.querySelector('[role="alert"]')?.textContent).toContain("administrator");
    card.shadowRoot?.querySelector("button")?.click();
    await settled(card);
    expect(card.shadowRoot?.textContent).toContain("Film");
  });

  it("offers a visual editor and inherits HA theme variables", async () => {
    const constructor = customElements.get(tags[0]) as CustomElementConstructor & { getConfigElement(): HTMLElement };
    const editor = constructor.getConfigElement() as LitElement & { setConfig(config: Record<string, unknown>): void };
    editor.setConfig({ type: `custom:${tags[0]}` });
    document.body.append(editor);
    await editor.updateComplete;
    const changed = vi.fn();
    editor.addEventListener("config-changed", changed);
    const select = editor.shadowRoot!.querySelector("select")!;
    select.value = "tv";
    select.dispatchEvent(new Event("change"));
    expect(changed).toHaveBeenCalledWith(expect.objectContaining({ detail: expect.objectContaining({ config: expect.objectContaining({ media_type: "tv" }) }) }));
    const card = await mount(tags[0]);
    expect(card.shadowRoot?.textContent).toContain("var(--primary-text-color)");
    expect(card.shadowRoot?.textContent).toContain("var(--primary-color)");
    expect(card.shadowRoot?.querySelector("ha-card")).not.toBeNull();
  });
});
