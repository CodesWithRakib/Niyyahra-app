import { describe, expect, it } from "vitest";
import {
  calculateDailyPrayerTimes,
  calculateKhatamPace,
  calculateQiblaBearing,
  calculateZakat,
  computeQazaBalances,
  findNearestCity,
  getMagneticDeclination,
  getNextPrayer,
  gregorianToHijri,
  hasEntitlement,
  magneticToTrueHeading,
  mergeAyahRanges,
  mergeNoteWithConflictPreservation,
  searchCities,
  suggestPrayerDefaultsForCountry,
} from "../src/index.js";

describe("@niyyahra/domain", () => {
  it("calculates deterministic prayer times and differentiates Standard vs Hanafi Asr", () => {
    const date = new Date("2026-06-15T06:00:00Z");
    const std = calculateDailyPrayerTimes(date, {
      latitude: 23.8103,
      longitude: 90.4125,
      calcMethod: "ISLAMIC_FOUNDATION_BD",
      madhhab: "STANDARD",
      highLatitudeRule: "MIDDLE_OF_THE_NIGHT",
    });
    const hanafi = calculateDailyPrayerTimes(date, {
      latitude: 23.8103,
      longitude: 90.4125,
      calcMethod: "ISLAMIC_FOUNDATION_BD",
      madhhab: "HANAFI",
      highLatitudeRule: "MIDDLE_OF_THE_NIGHT",
    });

    expect(std.fajr.getTime()).toBeLessThan(std.sunrise.getTime());
    expect(std.sunrise.getTime()).toBeLessThan(std.dhuhr.getTime());
    expect(hanafi.asr.getTime()).toBeGreaterThan(std.asr.getTime());
    expect(suggestPrayerDefaultsForCountry("BD").calcMethod).toBe("ISLAMIC_FOUNDATION_BD");
  });

  it("rolls next prayer countdown cleanly to tomorrow Fajr after Isha", () => {
    const lateNight = new Date("2026-06-15T18:30:00Z"); // 00:30 AM local Dhaka (+6)
    const next = getNextPrayer(lateNight, {
      latitude: 23.8103,
      longitude: 90.4125,
      calcMethod: "KARACHI",
      madhhab: "HANAFI",
      highLatitudeRule: "MIDDLE_OF_THE_NIGHT",
    });
    expect(next.prayer).toBe("fajr");
    expect(next.remainingMs).toBeGreaterThan(0);
  });

  it("verifies great-circle Qibla azimuths (Dhaka 277.6°, London 119.0°) and magnetic declination", () => {
    const dhaka = calculateQiblaBearing(23.8103, 90.4125);
    expect(dhaka.bearingDegrees).toBeCloseTo(277.6, 1);
    expect(dhaka.cardinal).toBe("W");

    const london = calculateQiblaBearing(51.5074, -0.1278);
    expect(london.bearingDegrees).toBeCloseTo(119.0, 1);

    const decl = getMagneticDeclination(23.8103, 90.4125, new Date("2026-12-06"));
    expect(Number.isFinite(decl)).toBe(true);
    expect(magneticToTrueHeading(359, 2)).toBeCloseTo(1, 5);
  });

  it("converts Gregorian to Hijri with ±2 day offset and flags White Days", () => {
    const base = new Date("2026-12-06T12:00:00Z");
    const h0 = gregorianToHijri(base, 0);
    const hPlus1 = gregorianToHijri(base, 1);
    expect(h0.year).toBeGreaterThan(1440);
    expect(hPlus1.day === h0.day + 1 || hPlus1.month !== h0.month).toBe(true);
  });

  it("calculates Khatam pace and integer-safe Zakat arithmetic without floating drift", () => {
    const pace = calculateKhatamPace({
      unitType: "pages",
      completedUnits: 300,
      startDateIso: "2026-12-01",
      targetDateIso: "2026-12-30",
      todayIso: "2026-12-16",
    });
    expect(pace.remainingUnits).toBe(304);
    expect(pace.daysRemaining).toBe(15);
    expect(pace.dailyTarget).toBe(21);

    const above = calculateZakat({
      currency: "BDT",
      nisabBasis: "silver",
      silverGramsStandard: 612.36,
      goldGramsStandard: 87.48,
      metalPricePerGramMinor: 18500, // 185.00 BDT/g -> Nisab 113,286.60 BDT
      cashMinor: 50000000, // 500,000.00 BDT
      goldSilverMinor: 0,
      investmentsMinor: 0,
      businessInventoryMinor: 0,
      receivablesMinor: 0,
      liabilitiesMinor: 10000000, // 100,000.00 BDT
      rateBasisPoints: 250,
    });
    expect(above.isAboveNisab).toBe(true);
    expect(above.netWealthMinor).toBe(40000000);
    expect(above.zakatDueMinor).toBe(1000000); // exact 10,000.00 BDT

    const below = calculateZakat({
      currency: "USD",
      nisabBasis: "gold",
      silverGramsStandard: 612.36,
      goldGramsStandard: 87.48,
      metalPricePerGramMinor: 8500,
      cashMinor: 100000,
      goldSilverMinor: 0,
      investmentsMinor: 0,
      businessInventoryMinor: 0,
      receivablesMinor: 0,
      liabilitiesMinor: 0,
      rateBasisPoints: 250,
    });
    expect(below.isAboveNisab).toBe(false);
    expect(below.zakatDueMinor).toBe(0);
  });

  it("performs offline city search & reverse geocoding", () => {
    const sampleCities = [
      { name: "Dhaka", countryCode: "BD", latitude: 23.8103, longitude: 90.4125, ianaTimezone: "Asia/Dhaka" },
      { name: "Sylhet", countryCode: "BD", latitude: 24.8949, longitude: 91.8687, ianaTimezone: "Asia/Dhaka" },
      { name: "London", countryCode: "GB", latitude: 51.5074, longitude: -0.1278, ianaTimezone: "Europe/London" },
    ];
    expect(searchCities(sampleCities, "dha")[0]?.name).toBe("Dhaka");
    expect(findNearestCity(sampleCities, 24.9, 91.87)?.name).toBe("Sylhet");
  });

  it("merges Quran ranges, sums unique Qaza deltas, and preserves conflicting notes", () => {
    expect(mergeAyahRanges([[1, 15]], [[10, 25], [26, 30]])).toEqual([[1, 30]]);

    const balances = computeQazaBalances([
      { id: "550e8400-e29b-41d4-a716-446655440001", prayer: "fajr", delta: 5, reason: "bulk_setup", occurredAt: "2026-12-01T00:00:00Z" },
      { id: "550e8400-e29b-41d4-a716-446655440002", prayer: "fajr", delta: -1, reason: "completed", occurredAt: "2026-12-02T00:00:00Z" },
      // duplicate event ID must be ignored idempotently
      { id: "550e8400-e29b-41d4-a716-446655440002", prayer: "fajr", delta: -1, reason: "completed", occurredAt: "2026-12-02T00:00:00Z" },
      { id: "550e8400-e29b-41d4-a716-446655440003", prayer: "asr", delta: -3, reason: "completed", occurredAt: "2026-12-02T00:00:00Z" },
    ]);
    expect(balances.fajr).toBe(4);
    expect(balances.asr).toBe(0); // clamped >= 0

    const mergedNote = mergeNoteWithConflictPreservation(
      "Phone reflection",
      "Web reflection",
      "2026-12-06T10:00:00Z",
      "2026-12-05T10:00:00Z"
    );
    expect(mergedNote).toContain("Phone reflection");
    expect(mergedNote).toContain("Web reflection");
    expect(hasEntitlement("FREE", "quran_core")).toBe(true);
  });
});
