import { z } from "zod";

export const LocaleSchema = z.enum(["bn", "en", "ar"]);
export type Locale = z.infer<typeof LocaleSchema>;

export const ThemeModeSchema = z.enum(["system", "light", "dark"]);
export type ThemeMode = z.infer<typeof ThemeModeSchema>;

export const UuidSchema = z.uuid();
export const IsoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Expected YYYY-MM-DD date string");
export const IsoDateTimeSchema = z.iso.datetime({ offset: true });

export const LatitudeSchema = z.number().min(-90).max(90);
export const LongitudeSchema = z.number().min(-180).max(180);

export const SurahIdSchema = z.number().int().min(1).max(114);
export const AyahNumberSchema = z.number().int().min(1).max(286);

export const ObligatoryPrayerSchema = z.enum([
  "fajr",
  "dhuhr",
  "asr",
  "maghrib",
  "isha",
]);
export type ObligatoryPrayer = z.infer<typeof ObligatoryPrayerSchema>;

export const QazaPrayerSchema = z.enum([
  "fajr",
  "dhuhr",
  "asr",
  "maghrib",
  "isha",
  "witr",
]);
export type QazaPrayer = z.infer<typeof QazaPrayerSchema>;
