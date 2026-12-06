import { z } from "zod";
import {
  AyahNumberSchema,
  IsoDateSchema,
  IsoDateTimeSchema,
  ObligatoryPrayerSchema,
  QazaPrayerSchema,
  SurahIdSchema,
  UuidSchema,
} from "./common.js";

export const PrayerStatusSchema = z.enum(["on_time", "late", "missed", "exempt"]);
export type PrayerStatus = z.infer<typeof PrayerStatusSchema>;

export const PrayerLogSchema = z.object({
  id: UuidSchema,
  dateIso: IsoDateSchema,
  prayer: ObligatoryPrayerSchema,
  status: PrayerStatusSchema,
  updatedAt: IsoDateTimeSchema,
  deletedAt: IsoDateTimeSchema.nullable().default(null),
});
export type PrayerLog = z.infer<typeof PrayerLogSchema>;

export const QazaEventSchema = z.object({
  id: UuidSchema,
  prayer: QazaPrayerSchema,
  delta: z.number().int().min(-50000).max(50000).refine((v) => v !== 0, {
    error: "Qaza delta cannot be zero",
  }),
  reason: z.enum(["completed", "missed", "bulk_setup", "adjustment"]).default("completed"),
  occurredAt: IsoDateTimeSchema,
});
export type QazaEvent = z.infer<typeof QazaEventSchema>;

export const QuranBookmarkSchema = z.object({
  id: UuidSchema,
  surahId: SurahIdSchema,
  ayahNumber: AyahNumberSchema,
  tagColor: z.enum(["emerald", "gold", "slate", "amber"]).default("emerald"),
  createdAt: IsoDateTimeSchema,
  updatedAt: IsoDateTimeSchema,
  deletedAt: IsoDateTimeSchema.nullable().default(null),
});
export type QuranBookmark = z.infer<typeof QuranBookmarkSchema>;

export const QuranNoteSchema = z.object({
  id: UuidSchema,
  surahId: SurahIdSchema,
  ayahNumber: AyahNumberSchema,
  bodyText: z.string().trim().min(1).max(10000),
  updatedAt: IsoDateTimeSchema,
  deletedAt: IsoDateTimeSchema.nullable().default(null),
});
export type QuranNote = z.infer<typeof QuranNoteSchema>;

export const AyahRangeSchema = z
  .tuple([AyahNumberSchema, AyahNumberSchema])
  .refine(([start, end]) => start <= end, {
    error: "Range start Ayah must be <= end Ayah",
  });
export type AyahRange = z.infer<typeof AyahRangeSchema>;

export const QuranSurahProgressSchema = z.object({
  id: UuidSchema,
  surahId: SurahIdSchema,
  readRanges: z.array(AyahRangeSchema),
  lastAyah: AyahNumberSchema,
  updatedAt: IsoDateTimeSchema,
});
export type QuranSurahProgress = z.infer<typeof QuranSurahProgressSchema>;

export const RoutineAnchorSchema = z.enum(["morning", "evening", "after_salah", "before_sleep", "custom"]);

export const RoutineItemSchema = z.object({
  id: UuidSchema,
  routineId: UuidSchema,
  itemType: z.enum(["dhikr", "quran", "dua", "custom"]),
  refId: z.string().max(120).nullable().default(null),
  customTitle: z.string().trim().min(1).max(160),
  targetCount: z.number().int().min(1).max(9999).default(1),
  sortOrder: z.number().int().min(0),
});
export type RoutineItem = z.infer<typeof RoutineItemSchema>;

export const RoutineSchema = z.object({
  id: UuidSchema,
  title: z.string().trim().min(1).max(120),
  anchor: RoutineAnchorSchema,
  daysMask: z.number().int().min(0).max(127).default(127),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0),
  items: z.array(RoutineItemSchema).default([]),
  updatedAt: IsoDateTimeSchema,
  deletedAt: IsoDateTimeSchema.nullable().default(null),
});
export type Routine = z.infer<typeof RoutineSchema>;

export const AmalLogSchema = z.object({
  id: UuidSchema,
  dateIso: IsoDateSchema,
  routineItemId: UuidSchema,
  completed: z.boolean(),
  updatedAt: IsoDateTimeSchema,
});
export type AmalLog = z.infer<typeof AmalLogSchema>;

export const KhatamPlanSchema = z.object({
  id: UuidSchema,
  title: z.string().trim().min(1).max(120),
  startDate: IsoDateSchema,
  targetDate: IsoDateSchema,
  unitType: z.enum(["pages", "juz", "ayahs"]).default("pages"),
  startUnit: z.number().int().min(1).max(6236).default(1),
  status: z.enum(["active", "completed", "archived"]).default("active"),
  updatedAt: IsoDateTimeSchema,
  deletedAt: IsoDateTimeSchema.nullable().default(null),
});
export type KhatamPlan = z.infer<typeof KhatamPlanSchema>;

export const RamadanFastStatusSchema = z.enum(["fasted", "exempt", "missed", "qaza_made_up"]);

export const RamadanDayLogSchema = z.object({
  id: UuidSchema,
  hijriYear: z.number().int().min(1400).max(1600),
  dayNum: z.number().int().min(1).max(30),
  fastStatus: RamadanFastStatusSchema,
  taraweeh: z.boolean().default(false),
  charity: z.boolean().default(false),
  updatedAt: IsoDateTimeSchema,
});
export type RamadanDayLog = z.infer<typeof RamadanDayLogSchema>;

export const ZakatInputSchema = z.object({
  currency: z.string().trim().length(3).toUpperCase(),
  nisabBasis: z.enum(["silver", "gold"]),
  silverGramsStandard: z.number().positive().max(2000).default(612.36),
  goldGramsStandard: z.number().positive().max(500).default(87.48),
  metalPricePerGramMinor: z.number().int().min(0),
  cashMinor: z.number().int().min(0),
  goldSilverMinor: z.number().int().min(0),
  investmentsMinor: z.number().int().min(0),
  businessInventoryMinor: z.number().int().min(0),
  receivablesMinor: z.number().int().min(0),
  liabilitiesMinor: z.number().int().min(0),
  rateBasisPoints: z.number().int().min(1).max(1000).default(250), // 250 bps = 2.5%
});
export type ZakatInput = z.infer<typeof ZakatInputSchema>;

export const ZakatSnapshotSchema = z.object({
  id: UuidSchema,
  input: ZakatInputSchema,
  nisabThresholdMinor: z.number().int().min(0),
  netWealthMinor: z.number().int(),
  zakatDueMinor: z.number().int().min(0),
  hijriYear: z.number().int().min(1400).max(1600).nullable().default(null),
  createdAt: IsoDateTimeSchema,
  deletedAt: IsoDateTimeSchema.nullable().default(null),
});
export type ZakatSnapshot = z.infer<typeof ZakatSnapshotSchema>;

export const UserFavoriteSchema = z.object({
  id: UuidSchema,
  targetType: z.enum(["dua", "hadith"]),
  targetId: z.string().min(1).max(120),
  updatedAt: IsoDateTimeSchema,
  deletedAt: IsoDateTimeSchema.nullable().default(null),
});
export type UserFavorite = z.infer<typeof UserFavoriteSchema>;
