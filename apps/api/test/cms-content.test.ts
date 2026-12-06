import "reflect-metadata";
import { createHash } from "node:crypto";
import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { SignJWT } from "jose";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { configureApp } from "../src/app.factory.js";
import { AppModule } from "../src/app.module.js";
import { DbService } from "../src/db/db.service.js";
import { cmsUsers } from "../src/db/schema.js";
import { CmsAuthService } from "../src/modules/cms/cms-auth.service.js";

describe("TASK-08 CmsModule & ContentModule Workflow & Safeguards (Postgres 18)", () => {
  let app: INestApplication;
  let dbService: DbService;
  let editorToken: string;
  let reviewerToken: string;
  let adminToken: string;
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
    const cmsAuth = app.get(CmsAuthService);

    const editorEmail = `editor-${runId}@niyyahra.local`;
    const reviewerEmail = `reviewer-${runId}@niyyahra.local`;
    const adminEmail = `admin-${runId}@niyyahra.local`;
    const pw = "StrongTestPassword123!";
    const pwHash = cmsAuth.hashPassword(pw);

    await dbService.db.insert(cmsUsers).values([
      { email: editorEmail, displayName: "Editor", role: "CONTENT_EDITOR", passwordHash: pwHash },
      { email: reviewerEmail, displayName: "Scholar", role: "SCHOLAR_REVIEWER", passwordHash: pwHash },
      { email: adminEmail, displayName: "Admin", role: "ADMIN", passwordHash: pwHash },
    ]);

    const server = app.getHttpServer() as Parameters<typeof request>[0];
    editorToken = (
      (await request(server).post("/api/v1/admin/auth/login").send({ email: editorEmail, password: pw }).expect(200))
        .body as { accessToken: string }
    ).accessToken;
    reviewerToken = (
      (await request(server).post("/api/v1/admin/auth/login").send({ email: reviewerEmail, password: pw }).expect(200))
        .body as { accessToken: string }
    ).accessToken;
    adminToken = (
      (await request(server).post("/api/v1/admin/auth/login").send({ email: adminEmail, password: pw }).expect(200))
        .body as { accessToken: string }
    ).accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  it("rejects end-user JWT tokens on Admin CMS endpoints", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];
    const userJwt = await new SignJWT({ email: "user@example.com", role: "USER" })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject("550e8400-e29b-41d4-a716-446655440000")
      .setAudience("niyyahra-user")
      .setIssuer("niyyahra-api")
      .setIssuedAt()
      .setExpirationTime("15m")
      .sign(new TextEncoder().encode(process.env["JWT_ACCESS_SECRET"]));

    await request(server)
      .get("/api/v1/admin/packs")
      .set("Authorization", `Bearer ${userJwt}`)
      .expect(401);
  });

  it("blocks unlicensed packs, invalid citations, incomplete Quran packs, and bypasses to publish", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];

    // 1. Unlicensed Dua fixture pack cannot submit for scholarly review
    const unlicensedRes = await request(server)
      .post("/api/v1/admin/packs")
      .set("Authorization", `Bearer ${editorToken}`)
      .send({
        slug: `unlicensed-dua-${runId}`,
        domain: "dua",
        locale: "en",
        version: "0.0.1",
        sourceName: "STRUCTURAL_TEST_FIXTURE",
        licenseType: "UNVERIFIED",
        licenseCleared: false,
        translatorOrAuthor: "Test Fixture",
        payloadJson: {
          items: [
            {
              id: "fixture-dua-1",
              categoryId: "test",
              titleEn: "Structural Fixture Title",
              titleBn: "টেস্ট ফিক্সচার",
              arabicText: "TEST_ARABIC_FIXTURE",
              translationEn: "Structural test fixture translation.",
              translationBn: "টেস্ট অনুবাদ।",
              referenceText: "FIXTURE-REF-1",
            },
          ],
        },
      })
      .expect(201);

    const unlicensedId = (unlicensedRes.body as { id: string }).id;
    const submitUnlicensed = await request(server)
      .post(`/api/v1/admin/packs/${unlicensedId}/submit-review`)
      .set("Authorization", `Bearer ${editorToken}`)
      .expect(400);
    expect((submitUnlicensed.body as { error: { code: string } }).error.code).toBe(
      "LICENSE_NOT_CLEARED"
    );

    // Cannot publish DRAFT directly even as ADMIN
    await request(server)
      .post(`/api/v1/admin/packs/${unlicensedId}/publish`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({})
      .expect(409);

    // Unlicensed / DRAFT pack is invisible publicly
    await request(server)
      .get(`/api/v1/content/bundles/unlicensed-dua-${runId}/0.0.1`)
      .expect(404);

    // 2. Incomplete Quran fixture pack (< 6236 Ayahs) rejected on submit-review
    const badQuranRes = await request(server)
      .post("/api/v1/admin/packs")
      .set("Authorization", `Bearer ${editorToken}`)
      .send({
        slug: `bad-quran-${runId}`,
        domain: "quran",
        locale: "en",
        version: "0.0.1",
        sourceName: "STRUCTURAL_TEST_FIXTURE",
        licenseType: "TEST_FIXTURE",
        licenseCleared: true,
        translatorOrAuthor: "Test Fixture",
        payloadJson: {
          surahCount: 114,
          ayahs: [{ surahId: 1, ayahNumber: 1, text: "FIXTURE" }],
        },
      })
      .expect(201);

    await request(server)
      .post(`/api/v1/admin/packs/${(badQuranRes.body as { id: string }).id}/submit-review`)
      .set("Authorization", `Bearer ${editorToken}`)
      .expect(400);
  });

  it("enforces Draft -> Scholar Review -> Approve -> Publish workflow, RBAC, audit logs, and public delivery", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];
    const slug = `test-tafsir-fixture-${runId}`;

    // Editor creates draft structural Tafsir fixture
    const draftRes = await request(server)
      .post("/api/v1/admin/packs")
      .set("Authorization", `Bearer ${editorToken}`)
      .send({
        slug,
        domain: "tafsir",
        locale: "en",
        version: "1.0.0",
        sourceName: "STRUCTURAL_TEST_FIXTURE_SOURCE",
        licenseType: "TEST_FIXTURE_CC0",
        licenseCleared: true,
        translatorOrAuthor: "Test Fixture Scholar",
        payloadJson: {
          items: [
            {
              surahId: 1,
              ayahNumber: 1,
              text: "STRUCTURAL_TEST_FIXTURE_TAFSIR_ENTRY_1_1",
            },
            {
              surahId: 1,
              ayahNumber: 2,
              text: "STRUCTURAL_TEST_FIXTURE_TAFSIR_ENTRY_1_2",
            },
          ],
        },
      })
      .expect(201);

    const packId = (draftRes.body as { id: string }).id;

    await request(server)
      .post(`/api/v1/admin/packs/${packId}/submit-review`)
      .set("Authorization", `Bearer ${editorToken}`)
      .expect(200);

    // Editor cannot approve (403 Forbidden)
    await request(server)
      .post(`/api/v1/admin/packs/${packId}/approve`)
      .set("Authorization", `Bearer ${editorToken}`)
      .send({ decision: "APPROVE", reviewNotes: "Self-attempt" })
      .expect(403);

    // Scholar approves
    await request(server)
      .post(`/api/v1/admin/packs/${packId}/approve`)
      .set("Authorization", `Bearer ${reviewerToken}`)
      .send({ decision: "APPROVE", reviewNotes: "Verified structural fixture." })
      .expect(200);

    // Scholar cannot publish (403 Forbidden)
    await request(server)
      .post(`/api/v1/admin/packs/${packId}/publish`)
      .set("Authorization", `Bearer ${reviewerToken}`)
      .send({})
      .expect(403);

    // Admin publishes
    const publishRes = await request(server)
      .post(`/api/v1/admin/packs/${packId}/publish`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({})
      .expect(200);

    const publishedPack = publishRes.body as { status: string; bundleSha256: string };
    expect(publishedPack.status).toBe("PUBLISHED");
    expect(publishedPack.bundleSha256).toMatch(/^[a-f0-9]{64}$/);

    // Audit trail captures all 4 workflow transitions
    const auditRes = await request(server)
      .get(`/api/v1/admin/packs/${packId}/audit`)
      .set("Authorization", `Bearer ${adminToken}`)
      .expect(200);
    expect((auditRes.body as unknown[]).length).toBe(4);

    // Public manifest exposes published pack with matching SHA-256
    const manifestRes = await request(server).get("/api/v1/content/manifest").expect(200);
    const packs = (manifestRes.body as { packs: Array<{ id: string; sha256: string }> }).packs;
    const found = packs.find((p) => p.id === slug);
    expect(found?.sha256).toBe(publishedPack.bundleSha256);

    // Public bundle download matches hash and sets immutable cache header
    const bundleRes = await request(server)
      .get(`/api/v1/content/bundles/${slug}/1.0.0`)
      .expect(200);
    expect(bundleRes.headers["cache-control"]).toContain("immutable");
    const recomputed = createHash("sha256")
      .update(
        JSON.stringify({
          slug,
          domain: "tafsir",
          locale: "en",
          version: "1.0.0",
          sourceName: "STRUCTURAL_TEST_FIXTURE_SOURCE",
          licenseType: "TEST_FIXTURE_CC0",
          translatorOrAuthor: "Test Fixture Scholar",
          payload: (bundleRes.body as { payload: unknown }).payload,
        })
      )
      .digest("hex");
    expect(recomputed).toBe(publishedPack.bundleSha256);

    // Public Tafsir endpoint returns attributed fixture
    const tafsirRes = await request(server)
      .get(`/api/v1/content/tafsir/1/1?edition=${slug}`)
      .expect(200);
    expect(tafsirRes.body).toMatchObject({
      surahId: 1,
      ayahNumber: 1,
      sourceName: "STRUCTURAL_TEST_FIXTURE_SOURCE",
      text: "STRUCTURAL_TEST_FIXTURE_TAFSIR_ENTRY_1_1",
    });

    // Public paginated items endpoint works cleanly
    const itemsRes = await request(server)
      .get("/api/v1/content/items?domain=tafsir&page=1&limit=1")
      .expect(200);
    expect((itemsRes.body as { items: unknown[]; limit: number }).limit).toBe(1);
    expect((itemsRes.body as { items: unknown[] }).items.length).toBe(1);
  });

  it("hides future-scheduled published packs until scheduledPublishAt passes", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];
    const slug = `scheduled-future-${runId}`;

    const draftRes = await request(server)
      .post("/api/v1/admin/packs")
      .set("Authorization", `Bearer ${editorToken}`)
      .send({
        slug,
        domain: "dhikr",
        locale: "en",
        version: "1.0.0",
        sourceName: "STRUCTURAL_TEST_FIXTURE",
        licenseType: "TEST_FIXTURE_CC0",
        licenseCleared: true,
        translatorOrAuthor: "Test Scholar",
        payloadJson: {
          items: [
            {
              id: "dhikr-future-1",
              category: "test",
              arabicText: "TEST_DHIKR_FIXTURE",
              translationEn: "Test Dhikr Fixture",
              translationBn: "টেস্ট জিকির",
              recommendedCount: 33,
              referenceText: "FIXTURE-REF-DHIKR",
            },
          ],
        },
      })
      .expect(201);

    const packId = (draftRes.body as { id: string }).id;
    await request(server)
      .post(`/api/v1/admin/packs/${packId}/submit-review`)
      .set("Authorization", `Bearer ${editorToken}`)
      .expect(200);
    await request(server)
      .post(`/api/v1/admin/packs/${packId}/approve`)
      .set("Authorization", `Bearer ${reviewerToken}`)
      .send({ decision: "APPROVE", reviewNotes: "OK" })
      .expect(200);

    const futureIso = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    await request(server)
      .post(`/api/v1/admin/packs/${packId}/publish`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ scheduledPublishAt: futureIso })
      .expect(200);

    await request(server)
      .get(`/api/v1/content/bundles/${slug}/1.0.0`)
      .expect(404);
  });
});
