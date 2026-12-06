import { describe, expect, it } from "vitest";
import {
  ar,
  bn,
  en,
  formatAyahReference,
  formatLocaleNumber,
  formatPlural,
  getDictionary,
  getDirectionForLocale,
  isolateLtr,
  isolateRtl,
} from "../src/index.js";

function collectLeafKeys(obj: Record<string, unknown>, prefix = ""): string[] {
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (typeof v === "object" && v !== null && !Array.isArray(v)) {
      if ("other" in v) {
        keys.push(path);
      } else {
        keys.push(...collectLeafKeys(v as Record<string, unknown>, path));
      }
    } else {
      keys.push(path);
    }
  }
  return keys.sort();
}

describe("@niyyahra/i18n", () => {
  it("maintains strict 1:1 key parity across English, Bangla, and Arabic dictionaries", () => {
    const enKeys = collectLeafKeys(en as unknown as Record<string, unknown>);
    const bnKeys = collectLeafKeys(bn as unknown as Record<string, unknown>);
    const arKeys = collectLeafKeys(ar as unknown as Record<string, unknown>);

    expect(bnKeys).toEqual(enKeys);
    expect(arKeys).toEqual(enKeys);
    expect(enKeys.length).toBeGreaterThan(45);
  });

  it("maps UI direction accurately per locale", () => {
    expect(getDirectionForLocale("en")).toBe("ltr");
    expect(getDirectionForLocale("bn")).toBe("ltr");
    expect(getDirectionForLocale("ar")).toBe("rtl");
    expect(getDictionary("bn").brand.name).toBe("নিয়্যাহরা");
  });

  it("handles Arabic 6-form pluralization and Bangla/English plurals", () => {
    expect(formatPlural("ar", ar.plurals.prayersRemaining, 0)).toBe("لا توجد صلوات متبقية");
    expect(formatPlural("ar", ar.plurals.prayersRemaining, 1)).toBe("صلاة واحدة متبقية");
    expect(formatPlural("ar", ar.plurals.prayersRemaining, 2)).toBe("صلاتان متبقيتان");
    expect(formatPlural("ar", ar.plurals.prayersRemaining, 5)).toContain("صلوات متبقية");
    expect(formatPlural("ar", ar.plurals.prayersRemaining, 15)).toContain("صلاة متبقية");

    expect(formatPlural("en", en.plurals.prayersRemaining, 1)).toBe("1 prayer remaining");
    expect(formatPlural("en", en.plurals.prayersRemaining, 3)).toBe("3 prayers remaining");
    expect(formatPlural("bn", bn.plurals.prayersRemaining, 3)).toContain("৩");
  });

  it("formats locale-aware numerals and wraps mixed bidi isolates safely", () => {
    expect(formatLocaleNumber(25, "bn")).toBe("২৫");
    const wrappedRtl = isolateRtl("الفاتحة");
    expect(wrappedRtl.startsWith("\u2067")).toBe(true);
    expect(wrappedRtl.endsWith("\u2069")).toBe(true);

    const wrappedLtr = isolateLtr("2:255");
    expect(wrappedLtr.startsWith("\u2066")).toBe(true);
    expect(wrappedLtr.endsWith("\u2069")).toBe(true);

    const ref = formatAyahReference("البقرة", 2, 255, "ar");
    expect(ref).toContain("\u20662:255\u2069");
  });
});
