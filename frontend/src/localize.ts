import type { Hass } from "./client";
import english from "./translations/en.json";

export type TranslationKey = keyof typeof english;

const catalogs = import.meta.glob<Record<string, string>>("./translations/*.json", {
  eager: true,
  import: "default",
});

export function language(hass?: Hass): string {
  return (hass?.language ?? hass?.locale?.language ?? "en").toLowerCase().split(/[-_]/)[0];
}

export function localize(hass: Hass | undefined, text: TranslationKey): string {
  const locale = (hass?.language ?? hass?.locale?.language ?? "en").toLowerCase().replace(/_/g, "-");
  return catalogs[`./translations/${locale}.json`]?.[text]
    ?? catalogs[`./translations/${language(hass)}.json`]?.[text]
    ?? english[text];
}

export function localizeFormat(hass: Hass | undefined, text: TranslationKey, values: Record<string, string | number>): string {
  return localize(hass, text).replace(/\{(\w+)\}/g, (match, key: string) => key in values ? String(values[key]) : match);
}

export function availabilityCheckSummary(hass: Hass | undefined, checked: number, total: number, failures: number): string {
  const message = failures
    ? "Checked {checked} of {total} titles; {failures} checks failed or expired. Results may be incomplete. Streaming data provided by JustWatch via TMDB."
    : "Checked {checked} of {total} titles. Results may be incomplete. Streaming data provided by JustWatch via TMDB.";
  return localizeFormat(hass, message, { checked, total, failures });
}
