import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { localizeFormat } from "./localize";

const integration = new URL("../../custom_components/cinetrack/", import.meta.url);
const readJson = (name) =>
  JSON.parse(readFileSync(new URL(name, integration), "utf8"));

function keys(value, prefix = "") {
  return Object.entries(value).flatMap(([key, item]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return typeof item === "object" && item !== null && !Array.isArray(item)
      ? keys(item, path)
      : [path];
  }).sort();
}

describe("integration translations", () => {
  it("keeps English and Dutch translation keys in sync, including all actions", () => {
    const source = readJson("strings.json");
    const english = readJson("translations/en.json");
    const dutch = readJson("translations/nl.json");
    expect(keys(english)).toEqual(keys(source));
    expect(keys(dutch)).toEqual(keys(source));
    const yaml = readFileSync(new URL("services.yaml", integration), "utf8");
    const actions = [...yaml.matchAll(/^([a-z_]+):$/gm)].map((match) => match[1]).sort();
    expect(Object.keys(source.services).sort()).toEqual(actions);
  });

  it("interpolates values without interpreting them as markup or placeholders", () => {
    expect(localizeFormat({ connected: true, connection: {}, callWS: async () => { throw new Error(); }, language: "nl" },
      "{title} is on your watchlist.", { title: "{count} <Film>" })).toBe("{count} <Film> staat op je kijklijst.");
  });
});
