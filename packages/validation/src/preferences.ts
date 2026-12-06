import { z } from "zod";
import {
  IsoDateTimeSchema,
  LatitudeSchema,
  LongitudeSchema,
  LocaleSchema,
  ObligatoryPrayerSchema,
  ThemeModeSchema,
} from "./common.js";

export const CalculationMethodSchema = z.enum([
  "MUSLIM_WORLD_LEAGUE",
  "ISNA",
  "EGYPTIAN",
  "UMM_AL_QURA",
  "KARACHI",
  "ISLAMIC_FOUNDATION_BD",
  "TEHRAN",
  "SINGAPORE",
  "TURKEY",
]);
export type CalculationMethod = z.infer<typeof CalculationMethodSchema>;

export const MadhhabSchema = z.enum(["STANDARD", "HANAFI"]);
export type Madhhab = z.infer<typeof MadhhabSchema>;

export const HighLatitudeRuleSchema = z.enum([
  "MIDDLE_OF_THE_NIGHT",
  "SEVENTH_OF_THE_NIGHT",
  "TWILIGHT_ANGLE",
]);
export type HighLatitudeRule = z.infer<typeof HighLatitudeRuleSchema>;

export const PrayerOffsetsSchema = z.object({
  fajr: z.number().int().min(-30).max(30).default(0),
  sunrise: z.number().int().min(-30).max(30).default(0),
  dhuhr: z.number().int().min(-30).max(30).default(0),
  asr: z.number().int().min(-30).max(30).default(0),
  maghrib: z.number().int().min(-30).max(30).default(0),
  isha: z.number().int().min(-30).max(30).default(0),
});
export type PrayerOffsets = z.infer<typeof PrayerOffsetsSchema>;

export const UserPreferencesSchema = z.object({
  uiLocale: LocaleSchema.default("en"),
  themeMode: ThemeModeSchema.default("system"),
  cityName: z.string().trim().min(1).max(160).nullable().default(null),
  countryCode: z.string().trim().length(2).toUpperCase().nullable().default(null),
  latitude: LatitudeSchema.nullable().default(null),
  longitude: LongitudeSchema.nullable().default(null),
  ianaTimezone: z.string().min(1).max(80).default("UTC"),
  locationMode: z.enum(["gps", "manual", "coordinates"]).default("manual"),
  calcMethod: CalculationMethodSchema.default("MUSLIM_WORLD_LEAGUE"),
  madhhab: MadhhabSchema.default("STANDARD"),
  highLatitudeRule: HighLatitudeRuleSchema.default("MIDDLE_OF_THE_NIGHT"),
  prayerOffsets: PrayerOffsetsSchema.default({
    fajr: 0,
    sunrise: 0,
    dhuhr: 0,
    asr: 0,
    maghrib: 0,
    isha: 0,
  }),
  hijriOffsetDays: z.number().int().min(-2).max(2).default(0),
  arabicFontSize: z.number().int().min(22).max(40).default(28),
  showTransliteration: z.boolean().default(true),
  showExemptStatus: z.boolean().default(true),
  hapticsEnabled: z.boolean().default(true),
  volumeTasbihEnabled: z.boolean().default(false),
  reduceMotionOverride: z.boolean().default(false),
  diagnosticsOptIn: z.boolean().default(false),
  updatedAt: IsoDateTimeSchema,
});
export type UserPreferences = z.infer<typeof UserPreferencesSchema>;

export const PrayerAlarmModeSchema = z.enum(["SILENT", "NOTIFICATION", "CHIME", "ADHAN"]);

export const PrayerAlarmPrefSchema = z.object({
  prayer: ObligatoryPrayerSchema,
  enabled: z.boolean(),
  mode: PrayerAlarmModeSchema,
  offsetMinutes: z.number().int().min(0).max(60).default(0),
});
export type PrayerAlarmPref = z.infer<typeof PrayerAlarmPrefSchema>;
