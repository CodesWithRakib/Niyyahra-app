import type { Locale } from "@niyyahra/validation";
import { ar } from "./locales/ar.js";
import { bn } from "./locales/bn.js";
import { en } from "./locales/en.js";
import type { PluralFormMap, TranslationDictionary } from "./types.js";

export type { PluralFormMap, TranslationDictionary } from "./types.js";
export { ar, bn, en };

const DICTIONARIES: Record<Locale, TranslationDictionary> = {
  en,
  bn,
  ar,
};

const BCP47_MAP: Record<Locale, string> = {
  en: "en-US",
  bn: "bn-BD",
  ar: "ar-SA",
};

export function getDictionary(locale: Locale): TranslationDictionary {
  return DICTIONARIES[locale];
}

export function getDirectionForLocale(locale: Locale): "ltr" | "rtl" {
  return locale === "ar" ? "rtl" : "ltr";
}

/**
 * Formats integers/decimals with locale-aware numerals (`en`, `bn` Bengali digits, `ar` digits).
 */
export function formatLocaleNumber(
  value: number,
  locale: Locale,
  options?: Intl.NumberFormatOptions
): string {
  return new Intl.NumberFormat(BCP47_MAP[locale], options).format(value);
}

/**
 * Formats Gregorian dates cleanly per active locale.
 */
export function formatGregorianDate(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(BCP47_MAP[locale], {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

/**
 * Formats pluralized strings honoring CLDR plural categories
 * (including all 6 Arabic plural forms: zero, one, two, few, many, other).
 */
export function formatPlural(
  locale: Locale,
  forms: PluralFormMap,
  count: number
): string {
  const rules = new Intl.PluralRules(BCP47_MAP[locale]);
  const category = rules.select(count);
  const template =
    (category === "zero" && count === 0 ? forms.zero : undefined) ??
    forms[category] ??
    forms.other;

  const formattedCount = formatLocaleNumber(count, locale);
  return template.replace(/\{count\}/g, formattedCount);
}

// Unicode Directional Isolates (prevent bidi punctuation reversal in mixed scripts)
const LRI = "\u2066";
const RLI = "\u2067";
const PDI = "\u2069";

/**
 * Wraps an embedded RTL span (e.g. Arabic Surah name) inside LTR text safely.
 */
export function isolateRtl(text: string): string {
  return `${RLI}${text}${PDI}`;
}

/**
 * Wraps an embedded LTR span (e.g. `2:255` or `01:24:36`) inside RTL text safely.
 */
export function isolateLtr(text: string): string {
  return `${LRI}${text}${PDI}`;
}

/**
 * Formats mixed Surah + `surah:ayah` references cleanly for any UI direction.
 */
export function formatAyahReference(
  surahName: string,
  surahId: number,
  ayahNumber: number,
  uiLocale: Locale
): string {
  const ref = isolateLtr(`${String(surahId)}:${String(ayahNumber)}`);
  const safeName = uiLocale === "ar" ? isolateRtl(surahName) : surahName;
  return `${safeName} (${ref})`;
}
