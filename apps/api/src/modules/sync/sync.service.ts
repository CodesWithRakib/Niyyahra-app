import { BadRequestException, Injectable } from "@nestjs/common";
import { and, asc, eq, gt, sql } from "drizzle-orm";
import { mergeAyahRanges, mergeNoteWithConflictPreservation } from "@niyyahra/domain";
import {
  AmalLogSchema,
  KhatamPlanSchema,
  type LocalBackupExport,
  PrayerLogSchema,
  QazaEventSchema,
  QuranBookmarkSchema,
  QuranNoteSchema,
  QuranSurahProgressSchema,
  RamadanDayLogSchema,
  RoutineSchema,
  type SyncMutation,
  type SyncPullQuery,
  type SyncPushRequest,
  UserFavoriteSchema,
  UserPreferencesSchema,
  ZakatSnapshotSchema,
} from "@niyyahra/validation";
import { DbService } from "../../db/db.service.js";
import {
  amalLogs,
  khatamPlans,
  prayerLogs,
  qazaEvents,
  quranBookmarks,
  quranNotes,
  quranSurahProgress,
  ramadanDayLogs,
  routines,
  syncAppliedMutations,
  userFavorites,
  userPreferences,
  zakatSnapshots,
} from "../../db/schema.js";

export interface SyncAppliedResult {
  readonly mutationId: string;
  readonly entityType: SyncMutation["entityType"];
  readonly entityId: string;
  readonly serverSeq: number;
  readonly status: "APPLIED" | "ALREADY_APPLIED" | "CONFLICT_MERGED" | "IGNORED_STALE";
}

export interface SyncDeltaItem {
  readonly entityType: SyncMutation["entityType"];
  readonly entityId: string;
  readonly serverSeq: number;
  readonly payload: Record<string, unknown>;
}

type DbTx = Parameters<Parameters<DbService["db"]["transaction"]>[0]>[0];

@Injectable()
export class SyncService {
  constructor(private readonly dbService: DbService) {}

  private async nextServerSeq(tx: DbTx): Promise<number> {
    const res = await tx.execute<{ seq: string }>(
      sql`SELECT nextval('sync_server_seq')::text AS seq`
    );
    const val = res.rows[0]?.seq;
    if (!val) throw new Error("Failed to allocate sync_server_seq");
    return Number(val);
  }

  private parseOrThrow<T>(
    label: string,
    parsed: { success: true; data: T } | { success: false; error: { issues: Array<{ path: PropertyKey[]; message: string }> } }
  ): T {
    if (!parsed.success) {
      throw new BadRequestException({
        code: "SYNC_PAYLOAD_INVALID",
        message: `Invalid ${label} sync payload.`,
        details: parsed.error.issues.map((i) => ({
          path: i.path.map(String).join("."),
          message: i.message,
        })),
      });
    }
    return parsed.data;
  }

  async pushMutations(
    userId: string,
    dto: SyncPushRequest
  ): Promise<{
    readonly applied: SyncAppliedResult[];
    readonly latestServerSeq: number;
  }> {
    return this.dbService.db.transaction(async (tx) => {
      // Serialize concurrent multi-device pushes for the same user (prevents first-insert race conditions)
      await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${userId}))`);

      const applied: SyncAppliedResult[] = [];
      let latestServerSeq = 0;

      for (const mutation of dto.mutations) {
        const [alreadyApplied] = await tx
          .select()
          .from(syncAppliedMutations)
          .where(
            and(
              eq(syncAppliedMutations.userId, userId),
              eq(syncAppliedMutations.mutationId, mutation.mutationId)
            )
          )
          .limit(1);

        if (alreadyApplied) {
          latestServerSeq = Math.max(latestServerSeq, alreadyApplied.serverSeq);
          applied.push({
            mutationId: mutation.mutationId,
            entityType: mutation.entityType,
            entityId: mutation.entityId,
            serverSeq: alreadyApplied.serverSeq,
            status: "ALREADY_APPLIED",
          });
          continue;
        }

        const seq = await this.nextServerSeq(tx);
        const outcome = await this.applySingleMutation(tx, userId, mutation, seq);

        await tx.insert(syncAppliedMutations).values({
          userId,
          mutationId: mutation.mutationId,
          deviceId: dto.deviceId,
          entityType: mutation.entityType,
          entityId: mutation.entityId,
          serverSeq: seq,
        });

        latestServerSeq = Math.max(latestServerSeq, seq);
        applied.push({
          mutationId: mutation.mutationId,
          entityType: mutation.entityType,
          entityId: mutation.entityId,
          serverSeq: seq,
          status: outcome,
        });
      }

      return { applied, latestServerSeq };
    });
  }

  private async applySingleMutation(
    tx: DbTx,
    userId: string,
    mutation: SyncMutation,
    seq: number
  ): Promise<SyncAppliedResult["status"]> {
    switch (mutation.entityType) {
      case "user_preferences": {
        const data = this.parseOrThrow(
          "user_preferences",
          UserPreferencesSchema.safeParse(mutation.payload)
        );
        const incomingUpdatedAt = new Date(data.updatedAt);

        const [existing] = await tx
          .select()
          .from(userPreferences)
          .where(eq(userPreferences.userId, userId))
          .for("update")
          .limit(1);

        if (existing && existing.updatedAt > incomingUpdatedAt) {
          return "IGNORED_STALE";
        }

        await tx
          .insert(userPreferences)
          .values({
            userId,
            payload: data as Record<string, unknown>,
            updatedAt: incomingUpdatedAt,
            serverSeq: seq,
          })
          .onConflictDoUpdate({
            target: userPreferences.userId,
            set: {
              payload: data,
              updatedAt: incomingUpdatedAt,
              serverSeq: seq,
            },
          });
        return "APPLIED";
      }

      case "prayer_log": {
        const data = this.parseOrThrow(
          "prayer_log",
          PrayerLogSchema.safeParse({ ...mutation.payload, id: mutation.entityId })
        );
        const incomingUpdatedAt = new Date(data.updatedAt);
        const deletedAt =
          mutation.operation === "DELETE"
            ? new Date(data.deletedAt ?? data.updatedAt)
            : data.deletedAt
              ? new Date(data.deletedAt)
              : null;

        const [existing] = await tx
          .select()
          .from(prayerLogs)
          .where(
            and(
              eq(prayerLogs.userId, userId),
              eq(prayerLogs.dateIso, data.dateIso),
              eq(prayerLogs.prayer, data.prayer)
            )
          )
          .for("update")
          .limit(1);

        if (existing && existing.updatedAt > incomingUpdatedAt) {
          return "IGNORED_STALE";
        }

        await tx
          .insert(prayerLogs)
          .values({
            id: existing?.id ?? data.id,
            userId,
            dateIso: data.dateIso,
            prayer: data.prayer,
            status: data.status,
            updatedAt: incomingUpdatedAt,
            deletedAt,
            serverSeq: seq,
          })
          .onConflictDoUpdate({
            target: [prayerLogs.userId, prayerLogs.dateIso, prayerLogs.prayer],
            set: {
              status: data.status,
              updatedAt: incomingUpdatedAt,
              deletedAt,
              serverSeq: seq,
            },
          });
        return "APPLIED";
      }

      case "qaza_event": {
        const data = this.parseOrThrow(
          "qaza_event",
          QazaEventSchema.safeParse({ ...mutation.payload, id: mutation.entityId })
        );
        // Append-only immutable event log; duplicate entityId is harmlessly ignored
        await tx
          .insert(qazaEvents)
          .values({
            id: data.id,
            userId,
            prayer: data.prayer,
            delta: data.delta,
            reason: data.reason,
            occurredAt: new Date(data.occurredAt),
            serverSeq: seq,
          })
          .onConflictDoNothing({ target: qazaEvents.id });
        return "APPLIED";
      }

      case "quran_bookmark": {
        const data = this.parseOrThrow(
          "quran_bookmark",
          QuranBookmarkSchema.safeParse({ ...mutation.payload, id: mutation.entityId })
        );
        const incomingUpdatedAt = new Date(data.updatedAt);
        const deletedAt =
          mutation.operation === "DELETE"
            ? new Date(data.deletedAt ?? data.updatedAt)
            : data.deletedAt
              ? new Date(data.deletedAt)
              : null;

        const [existing] = await tx
          .select()
          .from(quranBookmarks)
          .where(
            and(
              eq(quranBookmarks.userId, userId),
              eq(quranBookmarks.surahId, data.surahId),
              eq(quranBookmarks.ayahNumber, data.ayahNumber)
            )
          )
          .for("update")
          .limit(1);

        if (existing && existing.updatedAt > incomingUpdatedAt) {
          return "IGNORED_STALE";
        }

        await tx
          .insert(quranBookmarks)
          .values({
            id: existing?.id ?? data.id,
            userId,
            surahId: data.surahId,
            ayahNumber: data.ayahNumber,
            tagColor: data.tagColor,
            createdAt: new Date(data.createdAt),
            updatedAt: incomingUpdatedAt,
            deletedAt,
            serverSeq: seq,
          })
          .onConflictDoUpdate({
            target: [quranBookmarks.userId, quranBookmarks.surahId, quranBookmarks.ayahNumber],
            set: {
              tagColor: data.tagColor,
              updatedAt: incomingUpdatedAt,
              deletedAt,
              serverSeq: seq,
            },
          });
        return "APPLIED";
      }

      case "quran_note": {
        const data = this.parseOrThrow(
          "quran_note",
          QuranNoteSchema.safeParse({ ...mutation.payload, id: mutation.entityId })
        );
        const incomingUpdatedAt = new Date(data.updatedAt);
        const deletedAt =
          mutation.operation === "DELETE"
            ? new Date(data.deletedAt ?? data.updatedAt)
            : data.deletedAt
              ? new Date(data.deletedAt)
              : null;

        const [existing] = await tx
          .select()
          .from(quranNotes)
          .where(
            and(
              eq(quranNotes.userId, userId),
              eq(quranNotes.surahId, data.surahId),
              eq(quranNotes.ayahNumber, data.ayahNumber)
            )
          )
          .for("update")
          .limit(1);

        if (existing) {
          // Concurrent offline divergence on distinct non-deleted notes -> preserve both!
          const isConcurrentOfflineConflict =
            existing.deletedAt === null &&
            deletedAt === null &&
            existing.bodyText.trim() !== data.bodyText.trim() &&
            (existing.id !== data.id || existing.updatedAt > incomingUpdatedAt);

          if (isConcurrentOfflineConflict) {
            const mergedText = mergeNoteWithConflictPreservation(
              data.bodyText,
              existing.bodyText,
              data.updatedAt,
              existing.updatedAt.toISOString()
            );
            const newestDate =
              incomingUpdatedAt > existing.updatedAt ? incomingUpdatedAt : existing.updatedAt;

            await tx
              .update(quranNotes)
              .set({
                bodyText: mergedText,
                updatedAt: newestDate,
                deletedAt: null,
                serverSeq: seq,
              })
              .where(eq(quranNotes.id, existing.id));
            return "CONFLICT_MERGED";
          }

          if (existing.updatedAt > incomingUpdatedAt) {
            return "IGNORED_STALE";
          }

          await tx
            .update(quranNotes)
            .set({
              bodyText: data.bodyText,
              updatedAt: incomingUpdatedAt,
              deletedAt,
              serverSeq: seq,
            })
            .where(eq(quranNotes.id, existing.id));
          return "APPLIED";
        }

        await tx.insert(quranNotes).values({
          id: data.id,
          userId,
          surahId: data.surahId,
          ayahNumber: data.ayahNumber,
          bodyText: data.bodyText,
          updatedAt: incomingUpdatedAt,
          deletedAt,
          serverSeq: seq,
        });
        return "APPLIED";
      }

      case "quran_surah_progress": {
        const data = this.parseOrThrow(
          "quran_surah_progress",
          QuranSurahProgressSchema.safeParse({ ...mutation.payload, id: mutation.entityId })
        );
        const incomingUpdatedAt = new Date(data.updatedAt);

        const [existing] = await tx
          .select()
          .from(quranSurahProgress)
          .where(
            and(
              eq(quranSurahProgress.userId, userId),
              eq(quranSurahProgress.surahId, data.surahId)
            )
          )
          .for("update")
          .limit(1);

        const mergedRanges = existing
          ? mergeAyahRanges(existing.readRanges, data.readRanges)
          : mergeAyahRanges([], data.readRanges);
        const maxLastAyah = existing
          ? Math.max(existing.lastAyah, data.lastAyah)
          : data.lastAyah;
        const newestDate =
          existing && existing.updatedAt > incomingUpdatedAt
            ? existing.updatedAt
            : incomingUpdatedAt;

        await tx
          .insert(quranSurahProgress)
          .values({
            id: existing?.id ?? data.id,
            userId,
            surahId: data.surahId,
            readRanges: mergedRanges,
            lastAyah: maxLastAyah,
            updatedAt: newestDate,
            serverSeq: seq,
          })
          .onConflictDoUpdate({
            target: [quranSurahProgress.userId, quranSurahProgress.surahId],
            set: {
              readRanges: mergedRanges,
              lastAyah: maxLastAyah,
              updatedAt: newestDate,
              serverSeq: seq,
            },
          });

        return existing ? "CONFLICT_MERGED" : "APPLIED";
      }

      case "routine": {
        const data = this.parseOrThrow(
          "routine",
          RoutineSchema.safeParse({ ...mutation.payload, id: mutation.entityId })
        );
        const incomingUpdatedAt = new Date(data.updatedAt);
        const deletedAt =
          mutation.operation === "DELETE"
            ? new Date(data.deletedAt ?? data.updatedAt)
            : data.deletedAt
              ? new Date(data.deletedAt)
              : null;

        const [existing] = await tx
          .select()
          .from(routines)
          .where(and(eq(routines.id, data.id), eq(routines.userId, userId)))
          .for("update")
          .limit(1);

        if (existing && existing.updatedAt > incomingUpdatedAt) {
          return "IGNORED_STALE";
        }

        await tx
          .insert(routines)
          .values({
            id: data.id,
            userId,
            title: data.title,
            anchor: data.anchor,
            daysMask: data.daysMask,
            isActive: data.isActive,
            sortOrder: data.sortOrder,
            itemsJson: data.items as Array<Record<string, unknown>>,
            updatedAt: incomingUpdatedAt,
            deletedAt,
            serverSeq: seq,
          })
          .onConflictDoUpdate({
            target: routines.id,
            set: {
              title: data.title,
              anchor: data.anchor,
              daysMask: data.daysMask,
              isActive: data.isActive,
              sortOrder: data.sortOrder,
              itemsJson: data.items,
              updatedAt: incomingUpdatedAt,
              deletedAt,
              serverSeq: seq,
            },
          });
        return "APPLIED";
      }

      case "amal_log": {
        const data = this.parseOrThrow(
          "amal_log",
          AmalLogSchema.safeParse({ ...mutation.payload, id: mutation.entityId })
        );
        const incomingUpdatedAt = new Date(data.updatedAt);

        const [existing] = await tx
          .select()
          .from(amalLogs)
          .where(
            and(
              eq(amalLogs.userId, userId),
              eq(amalLogs.dateIso, data.dateIso),
              eq(amalLogs.routineItemId, data.routineItemId)
            )
          )
          .for("update")
          .limit(1);

        if (existing && existing.updatedAt > incomingUpdatedAt) {
          return "IGNORED_STALE";
        }

        await tx
          .insert(amalLogs)
          .values({
            id: existing?.id ?? data.id,
            userId,
            dateIso: data.dateIso,
            routineItemId: data.routineItemId,
            completed: data.completed,
            updatedAt: incomingUpdatedAt,
            serverSeq: seq,
          })
          .onConflictDoUpdate({
            target: [amalLogs.userId, amalLogs.dateIso, amalLogs.routineItemId],
            set: {
              completed: data.completed,
              updatedAt: incomingUpdatedAt,
              serverSeq: seq,
            },
          });
        return "APPLIED";
      }

      case "khatam_plan": {
        const data = this.parseOrThrow(
          "khatam_plan",
          KhatamPlanSchema.safeParse({ ...mutation.payload, id: mutation.entityId })
        );
        const incomingUpdatedAt = new Date(data.updatedAt);
        const deletedAt =
          mutation.operation === "DELETE"
            ? new Date(data.deletedAt ?? data.updatedAt)
            : data.deletedAt
              ? new Date(data.deletedAt)
              : null;

        const [existing] = await tx
          .select()
          .from(khatamPlans)
          .where(and(eq(khatamPlans.id, data.id), eq(khatamPlans.userId, userId)))
          .for("update")
          .limit(1);

        if (existing && existing.updatedAt > incomingUpdatedAt) {
          return "IGNORED_STALE";
        }

        await tx
          .insert(khatamPlans)
          .values({
            id: data.id,
            userId,
            title: data.title,
            startDate: data.startDate,
            targetDate: data.targetDate,
            unitType: data.unitType,
            startUnit: data.startUnit,
            status: data.status,
            updatedAt: incomingUpdatedAt,
            deletedAt,
            serverSeq: seq,
          })
          .onConflictDoUpdate({
            target: khatamPlans.id,
            set: {
              title: data.title,
              startDate: data.startDate,
              targetDate: data.targetDate,
              unitType: data.unitType,
              startUnit: data.startUnit,
              status: data.status,
              updatedAt: incomingUpdatedAt,
              deletedAt,
              serverSeq: seq,
            },
          });
        return "APPLIED";
      }

      case "ramadan_day_log": {
        const data = this.parseOrThrow(
          "ramadan_day_log",
          RamadanDayLogSchema.safeParse({ ...mutation.payload, id: mutation.entityId })
        );
        const incomingUpdatedAt = new Date(data.updatedAt);

        const [existing] = await tx
          .select()
          .from(ramadanDayLogs)
          .where(
            and(
              eq(ramadanDayLogs.userId, userId),
              eq(ramadanDayLogs.hijriYear, data.hijriYear),
              eq(ramadanDayLogs.dayNum, data.dayNum)
            )
          )
          .for("update")
          .limit(1);

        if (existing && existing.updatedAt > incomingUpdatedAt) {
          return "IGNORED_STALE";
        }

        await tx
          .insert(ramadanDayLogs)
          .values({
            id: existing?.id ?? data.id,
            userId,
            hijriYear: data.hijriYear,
            dayNum: data.dayNum,
            fastStatus: data.fastStatus,
            taraweeh: data.taraweeh,
            charity: data.charity,
            updatedAt: incomingUpdatedAt,
            serverSeq: seq,
          })
          .onConflictDoUpdate({
            target: [ramadanDayLogs.userId, ramadanDayLogs.hijriYear, ramadanDayLogs.dayNum],
            set: {
              fastStatus: data.fastStatus,
              taraweeh: data.taraweeh,
              charity: data.charity,
              updatedAt: incomingUpdatedAt,
              serverSeq: seq,
            },
          });
        return "APPLIED";
      }

      case "zakat_snapshot": {
        const data = this.parseOrThrow(
          "zakat_snapshot",
          ZakatSnapshotSchema.safeParse({ ...mutation.payload, id: mutation.entityId })
        );
        const createdAt = new Date(data.createdAt);
        const deletedAt =
          mutation.operation === "DELETE"
            ? new Date(data.deletedAt ?? data.createdAt)
            : data.deletedAt
              ? new Date(data.deletedAt)
              : null;

        await tx
          .insert(zakatSnapshots)
          .values({
            id: data.id,
            userId,
            inputJson: data.input as Record<string, unknown>,
            nisabThresholdMinor: data.nisabThresholdMinor,
            netWealthMinor: data.netWealthMinor,
            zakatDueMinor: data.zakatDueMinor,
            hijriYear: data.hijriYear,
            createdAt,
            deletedAt,
            serverSeq: seq,
          })
          .onConflictDoUpdate({
            target: zakatSnapshots.id,
            set: {
              deletedAt,
              serverSeq: seq,
            },
          });
        return "APPLIED";
      }

      case "user_favorite": {
        const data = this.parseOrThrow(
          "user_favorite",
          UserFavoriteSchema.safeParse({ ...mutation.payload, id: mutation.entityId })
        );
        const incomingUpdatedAt = new Date(data.updatedAt);
        const deletedAt =
          mutation.operation === "DELETE"
            ? new Date(data.deletedAt ?? data.updatedAt)
            : data.deletedAt
              ? new Date(data.deletedAt)
              : null;

        const [existing] = await tx
          .select()
          .from(userFavorites)
          .where(
            and(
              eq(userFavorites.userId, userId),
              eq(userFavorites.targetType, data.targetType),
              eq(userFavorites.targetId, data.targetId)
            )
          )
          .for("update")
          .limit(1);

        if (existing && existing.updatedAt > incomingUpdatedAt) {
          return "IGNORED_STALE";
        }

        await tx
          .insert(userFavorites)
          .values({
            id: existing?.id ?? data.id,
            userId,
            targetType: data.targetType,
            targetId: data.targetId,
            updatedAt: incomingUpdatedAt,
            deletedAt,
            serverSeq: seq,
          })
          .onConflictDoUpdate({
            target: [userFavorites.userId, userFavorites.targetType, userFavorites.targetId],
            set: {
              updatedAt: incomingUpdatedAt,
              deletedAt,
              serverSeq: seq,
            },
          });
        return "APPLIED";
      }
    }
  }

  async pullDeltas(
    userId: string,
    query: SyncPullQuery
  ): Promise<{
    readonly deltas: SyncDeltaItem[];
    readonly nextCursor: number;
    readonly hasMore: boolean;
  }> {
    const db = this.dbService.db;
    const { cursor, limit } = query;
    const perTableLimit = limit + 1;

    const [
      prefsRows,
      prayerRows,
      qazaRows,
      bookmarkRows,
      noteRows,
      progressRows,
      routineRows,
      amalRows,
      khatamRows,
      ramadanRows,
      zakatRows,
      favRows,
    ] = await Promise.all([
      db
        .select()
        .from(userPreferences)
        .where(and(eq(userPreferences.userId, userId), gt(userPreferences.serverSeq, cursor)))
        .orderBy(asc(userPreferences.serverSeq))
        .limit(perTableLimit),
      db
        .select()
        .from(prayerLogs)
        .where(and(eq(prayerLogs.userId, userId), gt(prayerLogs.serverSeq, cursor)))
        .orderBy(asc(prayerLogs.serverSeq))
        .limit(perTableLimit),
      db
        .select()
        .from(qazaEvents)
        .where(and(eq(qazaEvents.userId, userId), gt(qazaEvents.serverSeq, cursor)))
        .orderBy(asc(qazaEvents.serverSeq))
        .limit(perTableLimit),
      db
        .select()
        .from(quranBookmarks)
        .where(and(eq(quranBookmarks.userId, userId), gt(quranBookmarks.serverSeq, cursor)))
        .orderBy(asc(quranBookmarks.serverSeq))
        .limit(perTableLimit),
      db
        .select()
        .from(quranNotes)
        .where(and(eq(quranNotes.userId, userId), gt(quranNotes.serverSeq, cursor)))
        .orderBy(asc(quranNotes.serverSeq))
        .limit(perTableLimit),
      db
        .select()
        .from(quranSurahProgress)
        .where(and(eq(quranSurahProgress.userId, userId), gt(quranSurahProgress.serverSeq, cursor)))
        .orderBy(asc(quranSurahProgress.serverSeq))
        .limit(perTableLimit),
      db
        .select()
        .from(routines)
        .where(and(eq(routines.userId, userId), gt(routines.serverSeq, cursor)))
        .orderBy(asc(routines.serverSeq))
        .limit(perTableLimit),
      db
        .select()
        .from(amalLogs)
        .where(and(eq(amalLogs.userId, userId), gt(amalLogs.serverSeq, cursor)))
        .orderBy(asc(amalLogs.serverSeq))
        .limit(perTableLimit),
      db
        .select()
        .from(khatamPlans)
        .where(and(eq(khatamPlans.userId, userId), gt(khatamPlans.serverSeq, cursor)))
        .orderBy(asc(khatamPlans.serverSeq))
        .limit(perTableLimit),
      db
        .select()
        .from(ramadanDayLogs)
        .where(and(eq(ramadanDayLogs.userId, userId), gt(ramadanDayLogs.serverSeq, cursor)))
        .orderBy(asc(ramadanDayLogs.serverSeq))
        .limit(perTableLimit),
      db
        .select()
        .from(zakatSnapshots)
        .where(and(eq(zakatSnapshots.userId, userId), gt(zakatSnapshots.serverSeq, cursor)))
        .orderBy(asc(zakatSnapshots.serverSeq))
        .limit(perTableLimit),
      db
        .select()
        .from(userFavorites)
        .where(and(eq(userFavorites.userId, userId), gt(userFavorites.serverSeq, cursor)))
        .orderBy(asc(userFavorites.serverSeq))
        .limit(perTableLimit),
    ]);

    const combined: SyncDeltaItem[] = [
      ...prefsRows.map((r) => ({
        entityType: "user_preferences" as const,
        entityId: r.userId,
        serverSeq: r.serverSeq,
        payload: r.payload,
      })),
      ...prayerRows.map((r) => ({
        entityType: "prayer_log" as const,
        entityId: r.id,
        serverSeq: r.serverSeq,
        payload: {
          id: r.id,
          dateIso: r.dateIso,
          prayer: r.prayer,
          status: r.status,
          updatedAt: r.updatedAt.toISOString(),
          deletedAt: r.deletedAt ? r.deletedAt.toISOString() : null,
        },
      })),
      ...qazaRows.map((r) => ({
        entityType: "qaza_event" as const,
        entityId: r.id,
        serverSeq: r.serverSeq,
        payload: {
          id: r.id,
          prayer: r.prayer,
          delta: r.delta,
          reason: r.reason,
          occurredAt: r.occurredAt.toISOString(),
        },
      })),
      ...bookmarkRows.map((r) => ({
        entityType: "quran_bookmark" as const,
        entityId: r.id,
        serverSeq: r.serverSeq,
        payload: {
          id: r.id,
          surahId: r.surahId,
          ayahNumber: r.ayahNumber,
          tagColor: r.tagColor,
          createdAt: r.createdAt.toISOString(),
          updatedAt: r.updatedAt.toISOString(),
          deletedAt: r.deletedAt ? r.deletedAt.toISOString() : null,
        },
      })),
      ...noteRows.map((r) => ({
        entityType: "quran_note" as const,
        entityId: r.id,
        serverSeq: r.serverSeq,
        payload: {
          id: r.id,
          surahId: r.surahId,
          ayahNumber: r.ayahNumber,
          bodyText: r.bodyText,
          updatedAt: r.updatedAt.toISOString(),
          deletedAt: r.deletedAt ? r.deletedAt.toISOString() : null,
        },
      })),
      ...progressRows.map((r) => ({
        entityType: "quran_surah_progress" as const,
        entityId: r.id,
        serverSeq: r.serverSeq,
        payload: {
          id: r.id,
          surahId: r.surahId,
          readRanges: r.readRanges,
          lastAyah: r.lastAyah,
          updatedAt: r.updatedAt.toISOString(),
        },
      })),
      ...routineRows.map((r) => ({
        entityType: "routine" as const,
        entityId: r.id,
        serverSeq: r.serverSeq,
        payload: {
          id: r.id,
          title: r.title,
          anchor: r.anchor,
          daysMask: r.daysMask,
          isActive: r.isActive,
          sortOrder: r.sortOrder,
          items: r.itemsJson,
          updatedAt: r.updatedAt.toISOString(),
          deletedAt: r.deletedAt ? r.deletedAt.toISOString() : null,
        },
      })),
      ...amalRows.map((r) => ({
        entityType: "amal_log" as const,
        entityId: r.id,
        serverSeq: r.serverSeq,
        payload: {
          id: r.id,
          dateIso: r.dateIso,
          routineItemId: r.routineItemId,
          completed: r.completed,
          updatedAt: r.updatedAt.toISOString(),
        },
      })),
      ...khatamRows.map((r) => ({
        entityType: "khatam_plan" as const,
        entityId: r.id,
        serverSeq: r.serverSeq,
        payload: {
          id: r.id,
          title: r.title,
          startDate: r.startDate,
          targetDate: r.targetDate,
          unitType: r.unitType,
          startUnit: r.startUnit,
          status: r.status,
          updatedAt: r.updatedAt.toISOString(),
          deletedAt: r.deletedAt ? r.deletedAt.toISOString() : null,
        },
      })),
      ...ramadanRows.map((r) => ({
        entityType: "ramadan_day_log" as const,
        entityId: r.id,
        serverSeq: r.serverSeq,
        payload: {
          id: r.id,
          hijriYear: r.hijriYear,
          dayNum: r.dayNum,
          fastStatus: r.fastStatus,
          taraweeh: r.taraweeh,
          charity: r.charity,
          updatedAt: r.updatedAt.toISOString(),
        },
      })),
      ...zakatRows.map((r) => ({
        entityType: "zakat_snapshot" as const,
        entityId: r.id,
        serverSeq: r.serverSeq,
        payload: {
          id: r.id,
          input: r.inputJson,
          nisabThresholdMinor: r.nisabThresholdMinor,
          netWealthMinor: r.netWealthMinor,
          zakatDueMinor: r.zakatDueMinor,
          hijriYear: r.hijriYear,
          createdAt: r.createdAt.toISOString(),
          deletedAt: r.deletedAt ? r.deletedAt.toISOString() : null,
        },
      })),
      ...favRows.map((r) => ({
        entityType: "user_favorite" as const,
        entityId: r.id,
        serverSeq: r.serverSeq,
        payload: {
          id: r.id,
          targetType: r.targetType,
          targetId: r.targetId,
          updatedAt: r.updatedAt.toISOString(),
          deletedAt: r.deletedAt ? r.deletedAt.toISOString() : null,
        },
      })),
    ];

    combined.sort((a, b) => a.serverSeq - b.serverSeq);
    const hasMore = combined.length > limit;
    const page = combined.slice(0, limit);
    const nextCursor = page[page.length - 1]?.serverSeq ?? cursor;

    return {
      deltas: page,
      nextCursor,
      hasMore,
    };
  }

  async exportAccountData(userId: string): Promise<LocalBackupExport> {
    const pulled = await this.pullDeltas(userId, { cursor: 0, limit: 500 });
    const allDeltas = [...pulled.deltas];
    let currentCursor = pulled.nextCursor;
    let hasMore = pulled.hasMore;

    while (hasMore) {
      const next = await this.pullDeltas(userId, { cursor: currentCursor, limit: 500 });
      allDeltas.push(...next.deltas);
      currentCursor = next.nextCursor;
      hasMore = next.hasMore;
    }

    const filterType = (type: SyncMutation["entityType"]) =>
      allDeltas.filter((d) => d.entityType === type).map((d) => d.payload);

    const prefsList = filterType("user_preferences");

    return {
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      preferences: (prefsList[0] as LocalBackupExport["preferences"] | undefined) ?? null,
      prayerLogs: filterType("prayer_log") as LocalBackupExport["prayerLogs"],
      qazaEvents: filterType("qaza_event") as LocalBackupExport["qazaEvents"],
      bookmarks: filterType("quran_bookmark") as LocalBackupExport["bookmarks"],
      notes: filterType("quran_note") as LocalBackupExport["notes"],
      surahProgress: filterType("quran_surah_progress") as LocalBackupExport["surahProgress"],
      routines: filterType("routine") as LocalBackupExport["routines"],
      amalLogs: filterType("amal_log") as LocalBackupExport["amalLogs"],
      khatamPlans: filterType("khatam_plan") as LocalBackupExport["khatamPlans"],
      ramadanDayLogs: filterType("ramadan_day_log") as LocalBackupExport["ramadanDayLogs"],
      zakatSnapshots: filterType("zakat_snapshot") as LocalBackupExport["zakatSnapshots"],
      favorites: filterType("user_favorite") as LocalBackupExport["favorites"],
    };
  }
}
