import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { availabilityCheckSummary, localize, localizeFormat } from "./localize";
import english from "./translations/en.json";
import dutch from "./translations/nl.json";

const integration = new URL("../../custom_components/cinetrack/", import.meta.url);
const readJson = (name) =>
  JSON.parse(readFileSync(new URL(name, integration), "utf8"));
const hass = (language) => ({ connected: true, connection: {}, callWS: async () => { throw new Error(); }, language });
const placeholders = (text) => [...new Set(text.match(/\{\w+\}/g) ?? [])].sort();

function keys(value, prefix = "") {
  return Object.entries(value).flatMap(([key, item]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return typeof item === "object" && item !== null && !Array.isArray(item)
      ? keys(item, path)
      : [path];
  }).sort();
}

function messages(value, prefix = "") {
  return Object.entries(value).flatMap(([key, item]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return typeof item === "string" ? [[path, item]]
      : item && typeof item === "object" && !Array.isArray(item) ? messages(item, path) : [];
  });
}

describe("integration translations", () => {
  it("keeps translation keys and placeholders in sync, including all actions", () => {
    const source = readJson("strings.json");
    const translations = new URL("translations/", integration);
    const files = readdirSync(translations).filter((name) => name.endsWith(".json"));
    expect(files).toEqual(expect.arrayContaining(["en.json", "nl.json"]));
    for (const file of files) {
      const catalog = JSON.parse(readFileSync(new URL(file, translations), "utf8"));
      expect(keys(catalog), file).toEqual(keys(source));
      const translated = Object.fromEntries(messages(catalog));
      for (const [key, value] of messages(source)) {
        expect(typeof translated[key], `${file}: ${key}`).toBe("string");
        expect(placeholders(translated[key]), `${file}: ${key}`).toEqual(placeholders(value));
      }
    }
    const yaml = readFileSync(new URL("services.yaml", integration), "utf8");
    const actions = [...yaml.matchAll(/^([a-z_]+):$/gm)].map((match) => match[1]).sort();
    expect(Object.keys(source.services).sort()).toEqual(actions);
  });
});

describe("frontend translations", () => {
  it("keeps catalog keys and placeholders consistent with the English source", () => {
    const directory = new URL("./translations/", import.meta.url);
    const files = readdirSync(directory).filter((name) => name.endsWith(".json"));
    expect(files).toContain("nl.json");
    for (const [key, value] of Object.entries(english)) expect(value).toBe(key);
    for (const file of files) {
      expect(file).toMatch(/^[a-z]+(?:-[a-z0-9]+)*\.json$/);
      const catalog = JSON.parse(readFileSync(new URL(file, directory), "utf8"));
      for (const [key, value] of Object.entries(catalog)) {
        expect(Object.hasOwn(english, key), `${file}: unknown key ${key}`).toBe(true);
        expect(typeof value, `${file}: ${key}`).toBe("string");
        expect(placeholders(value), `${file}: ${key}`).toEqual(placeholders(key));
      }
    }
    expect(Object.keys(dutch).sort()).toEqual(Object.keys(english).sort());
  });

  it("selects regional languages and falls back for missing translations", () => {
    expect(localize(hass("NL_be"), "Watchlist")).toBe("Kijklijst");
    expect(localize({ ...hass(undefined), locale: { language: "nl-NL" } }, "Watchlist")).toBe("Kijklijst");
    expect(localize(hass("fr"), "Watchlist")).toBe("Watchlist");
    const value = dutch.Watchlist;
    try {
      delete dutch.Watchlist;
      expect(localize(hass("nl"), "Watchlist")).toBe("Watchlist");
    } finally {
      dutch.Watchlist = value;
    }
  });

  it("preserves availability summary wording with and without failures", () => {
    expect(availabilityCheckSummary(hass("en"), 2, 5, 0)).toBe("Checked 2 of 5 titles. Results may be incomplete. Streaming data provided by JustWatch via TMDB.");
    expect(availabilityCheckSummary(hass("en"), 2, 5, 1)).toBe("Checked 2 of 5 titles; 1 checks failed or expired. Results may be incomplete. Streaming data provided by JustWatch via TMDB.");
    expect(availabilityCheckSummary(hass("nl"), 2, 5, 0)).toBe("2 van 5 titels gecontroleerd. Resultaten kunnen onvolledig zijn. Streaminggegevens van JustWatch via TMDB.");
    expect(availabilityCheckSummary(hass("nl"), 2, 5, 1)).toBe("2 van 5 titels gecontroleerd; 1 controles mislukt of verlopen. Resultaten kunnen onvolledig zijn. Streaminggegevens van JustWatch via TMDB.");
  });

  it("interpolates values without interpreting them as markup or placeholders", () => {
    expect(localizeFormat(hass("nl"),
      "{title} is on your watchlist.", { title: "{count} <Film>" })).toBe("{count} <Film> staat op je kijklijst.");
  });
});
