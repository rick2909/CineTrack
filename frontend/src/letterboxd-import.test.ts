// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { letterboxdLink, type Hass } from "./client";
import "./letterboxd-import";
import type { CineTrackLetterboxdImport } from "./letterboxd-import";

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

it("only opens a trusted source URL or an encoded public search", () => {
  expect(letterboxdLink("Film", "https://boxd.it/abc")).toBe("https://boxd.it/abc");
  expect(letterboxdLink("Film / One", "https://evil.example/film/a"))
    .toBe("https://letterboxd.com/search/Film%20%2F%20One/");
});

it("previews without writing and imports only after confirmation", async () => {
  const csv = "Name,Year,Watched Date\nFilm,2000,2025-01-02\n";
  const callWS = vi.fn(async (message: Record<string, unknown>) =>
    message.type === "cinetrack/v1/letterboxd/preview"
      ? {
          revision: 3,
          rows: [{ index: 0, title: "Film", year: 2000, watched_date: "2025-01-02",
            rating: 7, url: null, candidates: [] }],
          media: [],
        }
      : { count: 1 });
  const component = document.createElement("cinetrack-letterboxd-import") as CineTrackLetterboxdImport;
  component.hass = {
    connected: true, connection: {}, callWS: callWS as Hass["callWS"],
    locale: { language: "en-US", date_format: "DMY", time_format: "24", time_zone: "server" },
    config: { time_zone: "America/New_York" },
  };
  component.entryId = "entry";
  component.profileId = "profile";
  document.body.append(component);
  await component.updateComplete;
  const input = component.shadowRoot!.querySelector<HTMLInputElement>("input")!;
  Object.defineProperty(input, "files", {
    configurable: true,
    value: [{ size: csv.length, arrayBuffer: async () => new TextEncoder().encode(csv).buffer }],
  });
  input.dispatchEvent(new Event("change"));
  await new Promise((resolve) => setTimeout(resolve, 0));
  await component.updateComplete;
  expect(callWS).toHaveBeenCalledTimes(1);
  expect(component.shadowRoot!.textContent).toContain("2/1/2025");
  expect(component.shadowRoot!.textContent).toContain("Diary rating 3.5 / 5");
  const select = component.shadowRoot!.querySelector<HTMLSelectElement>("select")!;
  select.value = "new";
  const form = component.shadowRoot!.querySelector<HTMLFormElement>("form")!;
  const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
  form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  expect(callWS).toHaveBeenCalledTimes(1);
  confirm.mockReturnValue(true);
  form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  await new Promise((resolve) => setTimeout(resolve, 0));
  await component.updateComplete;
  expect(callWS).toHaveBeenLastCalledWith(expect.objectContaining({
    type: "cinetrack/v1/letterboxd/import",
    expected_revision: 3,
    selections: [{ index: 0, media_id: "new" }],
  }));
  expect(component.shadowRoot!.textContent).toContain("Personal ratings were not changed");
});
