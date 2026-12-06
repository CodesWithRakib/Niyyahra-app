import { z } from "zod";
import { IsoDateTimeSchema, UuidSchema } from "./common.js";
import { UserPreferencesSchema } from "./preferences.js";
import {
  AmalLogSchema,
  KhatamPlanSchema,
  PrayerLogSchema,
  QazaEventSchema,
  QuranBookmarkSchema,
  QuranNoteSchema,
  QuranSurahProgressSchema,
  RamadanDayLogSchema,
  RoutineSchema,
  UserFavoriteSchema,
  ZakatSnapshotSchema,
} from "./worship.js";

export const SyncEntityTypeSchema = z.enum([
  "user_preferences",
  "prayer_log",
  "qaza_event",
  "quran_bookmark",
  "quran_note",
  "quran_surah_progress",
  "routine",
  "amal_log",
  "khatam_plan",
  "ramadan_day_log",
  "zakat_snapshot",
  "user_favorite",
]);
export type SyncEntityType = z.infer<typeof SyncEntityTypeSchema>;

export const SyncMutationSchema = z.object({
  mutationId: UuidSchema,
  entityType: SyncEntityTypeSchema,
  entityId: UuidSchema,
  operation: z.enum(["UPSERT", "DELETE", "APPEND"]),
  payload: z.record(z.string(), z.unknown()),
  clientUpdatedAt: IsoDateTimeSchema,
});
export type SyncMutation = z.infer<typeof SyncMutationSchema>;

export const SyncPushRequestSchema = z.object({
  deviceId: z.string().trim().min(4).max(128),
  mutations: z.array(SyncMutationSchema).min(1).max(100),
});
export type SyncPushRequest = z.infer<typeof SyncPushRequestSchema>;

export const SyncPullQuerySchema = z.object({
  cursor: z.coerce.number().int().min(0).default(0),
  limit: z.coerce.number().int().min(1).max(500).default(500),
});
export type SyncPullQuery = z.infer<typeof SyncPullQuerySchema>;

export const LocalBackupExportSchema = z.object({
  schemaVersion: z.literal(1),
  exportedAt: IsoDateTimeSchema,
  preferences: UserPreferencesSchema.nullable(),
  prayerLogs: z.array(PrayerLogSchema),
  qazaEvents: z.array(QazaEventSchema),
  bookmarks: z.array(QuranBookmarkSchema),
  notes: z.array(QuranNoteSchema),
  surahProgress: z.array(QuranSurahProgressSchema),
  routines: z.array(RoutineSchema),
  amalLogs: z.array(AmalLogSchema),
  khatamPlans: z.array(KhatamPlanSchema),
  ramadanDayLogs: z.array(RamadanDayLogSchema),
  zakatSnapshots: z.array(ZakatSnapshotSchema),
  favorites: z.array(UserFavoriteSchema),
});
export type LocalBackupExport = z.infer<typeof LocalBackupExportSchema>;
