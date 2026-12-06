import "reflect-metadata";
import { randomUUID } from "node:crypto";
import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { eq } from "drizzle-orm";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { computeQazaBalances } from "@niyyahra/domain";
import { LocalBackupExportSchema } from "@niyyahra/validation";
import { configureApp } from "../src/app.factory.js";
import { AppModule } from "../src/app.module.js";
import { DbService } from "../src/db/db.service.js";
import { qazaEvents, quranNotes, quranSurahProgress, users } from "../src/db/schema.js";
import { AuthService } from "../src/modules/auth/auth.service.js";

describe("TASK-09 SyncModule Concurrency, Idempotency, Rollback & Conflicts (Postgres 18)", () => {
  let app: INestApplication;
  let dbService: DbService;
  let authService: AuthService;
  let userAToken: string;
  let userAId: string;
  let userBToken: string;
  const runId = String(Date.now());

  beforeAll(async () => {
    process.env["NODE_ENV"] = "test";
    process.env["DATABASE_URL"] =
      process.env["DATABASE_URL"] ??
      "postgresql://niyyahra:niyyahra_dev_password@localhost:15432/niyyahra_dev";
    process.env["JWT_ACCESS_SECRET"] =
      process.env["JWT_ACCESS_SECRET"] ??
      "test_only_local_secret_minimum_32_characters_long_12345";

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();

    dbService = app.get(DbService);
    authService = app.get(AuthService);

    const [userA] = await dbService.db
      .insert(users)
      .values({ email: `sync-a-${runId}@example.com`, role: "USER" })
      .returning();
    const [userB] = await dbService.db
      .insert(users)
      .values({ email: `sync-b-${runId}@example.com`, role: "USER" })
      .returning();

    if (!userA || !userB) throw new Error("Failed to seed sync test users");
    userAId = userA.id;
    userAToken = await authService.signAccessJwt({
      userId: userA.id,
      email: userA.email,
      role: "USER",
    });
    userBToken = await authService.signAccessJwt({
      userId: userB.id,
      email: userB.email,
      role: "USER",
    });
  });

  afterAll(async () => {
    await app.close();
  });

  it("blocks unauthenticated requests and isolates data across users", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];
    await request(server).get("/api/v1/sync/pull").expect(401);

    const mutId = randomUUID();
    const evtId = randomUUID();
    await request(server)
      .post("/api/v1/sync/push")
      .set("Authorization", `Bearer ${userAToken}`)
      .send({
        deviceId: "android-a",
        mutations: [
          {
            mutationId: mutId,
            entityType: "qaza_event",
            entityId: evtId,
            operation: "APPEND",
            payload: {
              prayer: "fajr",
              delta: 5,
              reason: "bulk_setup",
              occurredAt: "2026-12-06T05:00:00Z",
            },
            clientUpdatedAt: "2026-12-06T05:00:00Z",
          },
        ],
      })
      .expect(200);

    // User B cannot see User A's delta
    const pullB = await request(server)
      .get("/api/v1/sync/pull?cursor=0")
      .set("Authorization", `Bearer ${userBToken}`)
      .expect(200);
    expect((pullB.body as { deltas: unknown[] }).deltas).toEqual([]);
  });

  it("is 100% idempotent when identical batch is retried repeatedly", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];
    const batch = {
      deviceId: "android-retry-test",
      mutations: [
        {
          mutationId: randomUUID(),
          entityType: "qaza_event",
          entityId: randomUUID(),
          operation: "APPEND",
          payload: {
            prayer: "fajr",
            delta: -1,
            reason: "completed",
            occurredAt: "2026-12-06T06:00:00Z",
          },
          clientUpdatedAt: "2026-12-06T06:00:00Z",
        },
      ],
    };

    const first = await request(server)
      .post("/api/v1/sync/push")
      .set("Authorization", `Bearer ${userAToken}`)
      .send(batch)
      .expect(200);
    const second = await request(server)
      .post("/api/v1/sync/push")
      .set("Authorization", `Bearer ${userAToken}`)
      .send(batch)
      .expect(200);

    const firstApplied = (first.body as { applied: Array<{ status: string; serverSeq: number }> }).applied[0];
    const secondApplied = (second.body as { applied: Array<{ status: string; serverSeq: number }> }).applied[0];
    expect(firstApplied?.status).toBe("APPLIED");
    expect(secondApplied?.status).toBe("ALREADY_APPLIED");
    expect(secondApplied?.serverSeq).toBe(firstApplied?.serverSeq);

    // Verify Qaza balance reflects 5 - 1 = 4 (not 5 - 2 = 3!)
    const rows = await dbService.db
      .select()
      .from(qazaEvents)
      .where(eq(qazaEvents.userId, userAId));
    const balances = computeQazaBalances(
      rows.map((r) => ({
        id: r.id,
        prayer: r.prayer as "fajr",
        delta: r.delta,
        reason: r.reason as "completed",
        occurredAt: r.occurredAt.toISOString(),
      }))
    );
    expect(balances.fajr).toBe(4);
  });

  it("rolls back entire transaction cleanly when any mutation in a batch is invalid", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];
    const validMutationId = randomUUID();
    const validEntityId = randomUUID();

    await request(server)
      .post("/api/v1/sync/push")
      .set("Authorization", `Bearer ${userAToken}`)
      .send({
        deviceId: "android-rollback",
        mutations: [
          {
            mutationId: validMutationId,
            entityType: "qaza_event",
            entityId: validEntityId,
            operation: "APPEND",
            payload: {
              prayer: "dhuhr",
              delta: 10,
              reason: "bulk_setup",
              occurredAt: "2026-12-06T07:00:00Z",
            },
            clientUpdatedAt: "2026-12-06T07:00:00Z",
          },
          {
            mutationId: randomUUID(),
            entityType: "prayer_log",
            entityId: randomUUID(),
            operation: "UPSERT",
            payload: {
              dateIso: "INVALID-DATE",
              prayer: "dhuhr",
              status: "on_time",
              updatedAt: "2026-12-06T07:01:00Z",
            },
            clientUpdatedAt: "2026-12-06T07:01:00Z",
          },
        ],
      })
      .expect(400);

    // First valid Qaza event must NOT exist in PostgreSQL due to atomic rollback
    const rolledBack = await dbService.db
      .select()
      .from(qazaEvents)
      .where(eq(qazaEvents.id, validEntityId));
    expect(rolledBack.length).toBe(0);
  });

  it("handles concurrent Quran Surah progress updates via row-locked interval union merge", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];
    const phoneReq = request(server)
      .post("/api/v1/sync/push")
      .set("Authorization", `Bearer ${userAToken}`)
      .send({
        deviceId: "android-concurrent",
        mutations: [
          {
            mutationId: randomUUID(),
            entityType: "quran_surah_progress",
            entityId: randomUUID(),
            operation: "UPSERT",
            payload: {
              surahId: 2,
              readRanges: [[1, 15]],
              lastAyah: 15,
              updatedAt: "2026-12-06T08:00:00Z",
            },
            clientUpdatedAt: "2026-12-06T08:00:00Z",
          },
        ],
      });

    const webReq = request(server)
      .post("/api/v1/sync/push")
      .set("Authorization", `Bearer ${userAToken}`)
      .send({
        deviceId: "web-concurrent",
        mutations: [
          {
            mutationId: randomUUID(),
            entityType: "quran_surah_progress",
            entityId: randomUUID(),
            operation: "UPSERT",
            payload: {
              surahId: 2,
              readRanges: [[10, 28]],
              lastAyah: 28,
              updatedAt: "2026-12-06T08:01:00Z",
            },
            clientUpdatedAt: "2026-12-06T08:01:00Z",
          },
        ],
      });

    const [resA, resB] = await Promise.all([phoneReq, webReq]);
    expect(resA.status).toBe(200);
    expect(resB.status).toBe(200);

    const [progress] = await dbService.db
      .select()
      .from(quranSurahProgress)
      .where(eq(quranSurahProgress.userId, userAId));

    expect(progress?.readRanges).toEqual([[1, 28]]);
    expect(progress?.lastAyah).toBe(28);
  });

  it("preserves conflicting offline Quran notes non-destructively while allowing clean sequential edits", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];
    const phoneNoteId = randomUUID();
    const webNoteId = randomUUID();

    // Phone writes offline at 09:00
    await request(server)
      .post("/api/v1/sync/push")
      .set("Authorization", `Bearer ${userAToken}`)
      .send({
        deviceId: "phone",
        mutations: [
          {
            mutationId: randomUUID(),
            entityType: "quran_note",
            entityId: phoneNoteId,
            operation: "UPSERT",
            payload: {
              surahId: 94,
              ayahNumber: 6,
              bodyText: "Phone reflection: hardship comes with ease.",
              updatedAt: "2026-12-06T09:00:00Z",
            },
            clientUpdatedAt: "2026-12-06T09:00:00Z",
          },
        ],
      })
      .expect(200);

    // Web (offline, unaware of phoneNoteId) edits same Ayah with different UUID -> CONFLICT_MERGED
    const conflictRes = await request(server)
      .post("/api/v1/sync/push")
      .set("Authorization", `Bearer ${userAToken}`)
      .send({
        deviceId: "web-browser",
        mutations: [
          {
            mutationId: randomUUID(),
            entityType: "quran_note",
            entityId: webNoteId,
            operation: "UPSERT",
            payload: {
              surahId: 94,
              ayahNumber: 6,
              bodyText: "Web reflection: repeated twice in Surah Ash-Sharh.",
              updatedAt: "2026-12-06T09:05:00Z",
            },
            clientUpdatedAt: "2026-12-06T09:05:00Z",
          },
        ],
      })
      .expect(200);

    expect((conflictRes.body as { applied: Array<{ status: string }> }).applied[0]?.status).toBe(
      "CONFLICT_MERGED"
    );

    const [noteRow] = await dbService.db
      .select()
      .from(quranNotes)
      .where(eq(quranNotes.userId, userAId));
    expect(noteRow?.bodyText).toContain("Web reflection");
    expect(noteRow?.bodyText).toContain("Phone reflection");
    expect(noteRow?.bodyText).toContain("Conflicting offline revision");

    // Sequential edit using canonical pulled note ID updates cleanly without duplicating separator
    await request(server)
      .post("/api/v1/sync/push")
      .set("Authorization", `Bearer ${userAToken}`)
      .send({
        deviceId: "web-browser",
        mutations: [
          {
            mutationId: randomUUID(),
            entityType: "quran_note",
            entityId: phoneNoteId,
            operation: "UPSERT",
            payload: {
              surahId: 94,
              ayahNumber: 6,
              bodyText: "Cleaned up combined reflection.",
              updatedAt: "2026-12-06T09:10:00Z",
            },
            clientUpdatedAt: "2026-12-06T09:10:00Z",
          },
        ],
      })
      .expect(200);

    const [updatedNote] = await dbService.db
      .select()
      .from(quranNotes)
      .where(eq(quranNotes.id, phoneNoteId));
    expect(updatedNote?.bodyText).toBe("Cleaned up combined reflection.");
  });

  it("ignores stale LWW overwrites, paginates extended offline pull cursors, and exports valid JSON backup", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];

    // Newer prayer log (11:00) followed by stale offline log (08:00)
    await request(server)
      .post("/api/v1/sync/push")
      .set("Authorization", `Bearer ${userAToken}`)
      .send({
        deviceId: "phone",
        mutations: [
          {
            mutationId: randomUUID(),
            entityType: "prayer_log",
            entityId: randomUUID(),
            operation: "UPSERT",
            payload: {
              dateIso: "2026-12-06",
              prayer: "asr",
              status: "on_time",
              updatedAt: "2026-12-06T11:00:00Z",
            },
            clientUpdatedAt: "2026-12-06T11:00:00Z",
          },
        ],
      })
      .expect(200);

    const staleRes = await request(server)
      .post("/api/v1/sync/push")
      .set("Authorization", `Bearer ${userAToken}`)
      .send({
        deviceId: "tablet",
        mutations: [
          {
            mutationId: randomUUID(),
            entityType: "prayer_log",
            entityId: randomUUID(),
            operation: "UPSERT",
            payload: {
              dateIso: "2026-12-06",
              prayer: "asr",
              status: "late",
              updatedAt: "2026-12-06T08:00:00Z",
            },
            clientUpdatedAt: "2026-12-06T08:00:00Z",
          },
        ],
      })
      .expect(200);

    expect((staleRes.body as { applied: Array<{ status: string }> }).applied[0]?.status).toBe(
      "IGNORED_STALE"
    );

    // Cursor pagination (`limit=2`)
    const page1 = await request(server)
      .get("/api/v1/sync/pull?cursor=0&limit=2")
      .set("Authorization", `Bearer ${userAToken}`)
      .expect(200);
    const p1 = page1.body as {
      deltas: Array<{ serverSeq: number }>;
      nextCursor: number;
      hasMore: boolean;
    };
    expect(p1.deltas.length).toBe(2);
    expect(p1.hasMore).toBe(true);

    const page2 = await request(server)
      .get(`/api/v1/sync/pull?cursor=${String(p1.nextCursor)}&limit=50`)
      .set("Authorization", `Bearer ${userAToken}`)
      .expect(200);
    const p2 = page2.body as {
      deltas: Array<{ serverSeq: number }>;
      hasMore: boolean;
    };
    expect(p2.deltas.length).toBeGreaterThan(0);
    expect(p2.hasMore).toBe(false);
    expect((p2.deltas[0]?.serverSeq ?? 0) > p1.nextCursor).toBe(true);

    // Portable JSON account export conforms strictly to LocalBackupExportSchema
    const exportRes = await request(server)
      .get("/api/v1/account/export")
      .set("Authorization", `Bearer ${userAToken}`)
      .expect(200);
    const parsedExport = LocalBackupExportSchema.safeParse(exportRes.body);
    expect(parsedExport.success).toBe(true);
  });
});
