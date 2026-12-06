import { describe, expect, it } from "vitest";
import {
  DuaItemSchema,
  EmailOtpVerifySchema,
  HadithItemSchema,
  LocalBackupExportSchema,
  QazaEventSchema,
  QuranNoteSchema,
  QuranPackValidationSchema,
  QuranSurahProgressSchema,
  SyncPushRequestSchema,
  UserPreferencesSchema,
  ZakatInputSchema,
} from "../src/index.js";

describe("@niyyahra/validation", () => {
  it("parses valid user preferences with sane defaults", () => {
    const parsed = UserPreferencesSchema.parse({
      updatedAt: "2026-12-06T12:00:00Z",
    });
    expect(parsed.uiLocale).toBe("en");
    expect(parsed.arabicFontSize).toBe(28);
    expect(parsed.hijriOffsetDays).toBe(0);
  });

  it("rejects out-of-range coordinates and hijri offsets", () => {
    expect(() =>
      UserPreferencesSchema.parse({
        latitude: 120,
        hijriOffsetDays: 5,
        updatedAt: "2026-12-06T12:00:00Z",
      })
    ).toThrow();
  });

  it("enforces 6-digit OTP and non-zero Qaza delta", () => {
    expect(
      EmailOtpVerifySchema.safeParse({
        email: "Test@Example.com",
        otp: "123456",
        deviceName: "Pixel 8",
      }).success
    ).toBe(true);

    expect(
      EmailOtpVerifySchema.safeParse({
        email: "test@example.com",
        otp: "12ab",
        deviceName: "Pixel 8",
      }).success
    ).toBe(false);

    expect(
      QazaEventSchema.safeParse({
        id: "550e8400-e29b-41d4-a716-446655440000",
        prayer: "fajr",
        delta: 0,
        occurredAt: "2026-12-06T12:00:00Z",
      }).success
    ).toBe(false);
  });

  it("validates Ayah ranges (start <= end) and rejects empty notes", () => {
    expect(
      QuranSurahProgressSchema.safeParse({
        id: "550e8400-e29b-41d4-a716-446655440000",
        surahId: 2,
        readRanges: [[10, 5]],
        lastAyah: 10,
        updatedAt: "2026-12-06T12:00:00Z",
      }).success
    ).toBe(false);

    expect(
      QuranNoteSchema.safeParse({
        id: "550e8400-e29b-41d4-a716-446655440000",
        surahId: 1,
        ayahNumber: 1,
        bodyText: "   ",
        updatedAt: "2026-12-06T12:00:00Z",
      }).success
    ).toBe(false);
  });

  it("enforces mandatory citations on Dua/Hadith and 6,236 Ayahs on Quran packs", () => {
    expect(
      DuaItemSchema.safeParse({
        id: "dua-1",
        categoryId: "morning",
        titleEn: "Seeking Knowledge",
        titleBn: "জ্ঞান প্রার্থনা",
        arabicText: "رَبِّ زِدْنِي عِلْمًا",
        translationEn: "My Lord, increase me in knowledge.",
        translationBn: "হে আমার রব, আমার জ্ঞান বৃদ্ধি করুন।",
        referenceText: "",
      }).success
    ).toBe(false);

    expect(
      HadithItemSchema.safeParse({
        id: "hadith-1",
        collectionId: "nawawi",
        collectionName: "40 Hadith Nawawi",
        referenceCode: "Hadith 1",
        narrator: "Umar ibn al-Khattab (RA)",
        translationEn: "Actions are judged by intentions.",
        translationBn: "কাজ নিয়তের উপর নির্ভরশীল।",
      }).success
    ).toBe(true);

    expect(
      QuranPackValidationSchema.safeParse({
        version: "1.0.0",
        locale: "en",
        sourceName: "Test Fixture",
        licenseType: "TEST",
        translatorOrAuthor: "Test",
        surahCount: 114,
        ayahs: [{ surahId: 1, ayahNumber: 1, text: "Test" }],
      }).success
    ).toBe(false);
  });

  it("validates Zakat integer inputs, sync batch, and portable JSON backup", () => {
    const zakatParsed = ZakatInputSchema.parse({
      currency: "bdt",
      nisabBasis: "silver",
      metalPricePerGramMinor: 18500,
      cashMinor: 50000000,
      goldSilverMinor: 0,
      investmentsMinor: 0,
      businessInventoryMinor: 0,
      receivablesMinor: 0,
      liabilitiesMinor: 5000000,
    });
    expect(zakatParsed.currency).toBe("BDT");

    expect(
      SyncPushRequestSchema.safeParse({
        deviceId: "android-pixel-8",
        mutations: [],
      }).success
    ).toBe(false);

    expect(
      LocalBackupExportSchema.safeParse({
        schemaVersion: 1,
        exportedAt: "2026-12-06T12:00:00Z",
        preferences: null,
        prayerLogs: [],
        qazaEvents: [],
        bookmarks: [],
        notes: [],
        surahProgress: [],
        routines: [],
        amalLogs: [],
        khatamPlans: [],
        ramadanDayLogs: [],
        zakatSnapshots: [],
        favorites: [],
      }).success
    ).toBe(true);
  });
});
