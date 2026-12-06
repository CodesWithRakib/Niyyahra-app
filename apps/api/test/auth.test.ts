import "reflect-metadata";
import { createHash, randomBytes } from "node:crypto";
import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { eq } from "drizzle-orm";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { configureApp } from "../src/app.factory.js";
import { AppModule } from "../src/app.module.js";
import { EnvService } from "../src/config/env.js";
import { DbService } from "../src/db/db.service.js";
import { emailOtpChallenges, refreshTokens, users } from "../src/db/schema.js";
import { GoogleOAuthVerifier } from "../src/modules/auth/google-oauth.verifier.js";

async function fetchLatestOtpFromMailpit(recipientEmail: string): Promise<string> {
  for (let attempt = 0; attempt < 15; attempt++) {
    const listRes = await fetch("http://localhost:8025/api/v1/messages");
    if (listRes.ok) {
      const listJson = (await listRes.json()) as {
        messages?: Array<{ ID: string; To?: Array<{ Address: string }> }>;
      };
      const match = listJson.messages?.find((m) =>
        m.To?.some((to) => to.Address.toLowerCase() === recipientEmail.toLowerCase())
      );
      if (match) {
        const msgRes = await fetch(`http://localhost:8025/api/v1/message/${match.ID}`);
        const msgJson = (await msgRes.json()) as { Text?: string };
        const codeMatch = msgJson.Text?.match(/\b(\d{6})\b/);
        if (codeMatch?.[1]) {
          return codeMatch[1];
        }
      }
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`Timed out waiting for Mailpit OTP email to ${recipientEmail}`);
}

describe("TASK-07 AuthModule Security & Integration (Postgres 18 + Mailpit)", () => {
  let app: INestApplication;
  let dbService: DbService;
  const runId = String(Date.now());

  beforeAll(async () => {
    process.env["NODE_ENV"] = "test";
    process.env["DATABASE_URL"] =
      process.env["DATABASE_URL"] ??
      "postgresql://niyyahra:niyyahra_dev_password@localhost:15432/niyyahra_dev";
    process.env["JWT_ACCESS_SECRET"] =
      process.env["JWT_ACCESS_SECRET"] ??
      "test_only_local_secret_minimum_32_characters_long_12345";
    process.env["SMTP_HOST"] = "localhost";
    process.env["SMTP_PORT"] = "1025";
    process.env["GOOGLE_CLIENT_ID"] = "";

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
    dbService = app.get(DbService);
  });

  afterAll(async () => {
    await app.close();
  });

  it("delivers Email OTP via Mailpit, hashes OTP at rest, prevents replay, and issues mobile tokens", async () => {
    const email = `mobile-${runId}@example.com`;
    const server = app.getHttpServer() as Parameters<typeof request>[0];

    await request(server).post("/api/v1/auth/email/request-otp").send({ email }).expect(200);

    const otp = await fetchLatestOtpFromMailpit(email);
    expect(otp).toMatch(/^\d{6}$/);

    // Verify plaintext OTP is NEVER stored in DB
    const [challenge] = await dbService.db
      .select()
      .from(emailOtpChallenges)
      .where(eq(emailOtpChallenges.email, email))
      .limit(1);
    expect(challenge).toBeDefined();
    expect(challenge?.otpHash).not.toContain(otp);
    expect(challenge?.otpHash).toContain(":");

    // Verify OTP for mobile platform
    const verifyRes = await request(server)
      .post("/api/v1/auth/email/verify")
      .set("x-client-platform", "mobile")
      .send({ email, otp, deviceName: "Android Pixel 8" })
      .expect(200);

    const body = verifyRes.body as {
      accessToken: string;
      refreshToken: string;
      user: { id: string; email: string };
    };
    expect(body.accessToken.split(".")).toHaveLength(3);
    expect(body.refreshToken.length).toBeGreaterThan(20);
    expect(body.user.email).toBe(email);

    // Refresh token stored in DB must be hashed (SHA-256), never plaintext
    const storedTokens = await dbService.db
      .select()
      .from(refreshTokens)
      .where(eq(refreshTokens.userId, body.user.id));
    expect(storedTokens[0]?.tokenHash).not.toBe(body.refreshToken);

    // Replay of consumed OTP must fail
    await request(server)
      .post("/api/v1/auth/email/verify")
      .send({ email, otp, deviceName: "Android Pixel 8" })
      .expect(401);
  });

  it("locks OTP challenge after 5 wrong attempts", async () => {
    const email = `lockout-${runId}@example.com`;
    const server = app.getHttpServer() as Parameters<typeof request>[0];

    await request(server).post("/api/v1/auth/email/request-otp").send({ email }).expect(200);
    const realOtp = await fetchLatestOtpFromMailpit(email);
    const wrongOtp = realOtp === "000000" ? "999999" : "000000";

    for (let i = 0; i < 5; i++) {
      await request(server)
        .post("/api/v1/auth/email/verify")
        .send({ email, otp: wrongOtp, deviceName: "Test" })
        .expect(401);
    }

    // Even real OTP must now be rejected with OTP_LOCKED
    const lockedRes = await request(server)
      .post("/api/v1/auth/email/verify")
      .send({ email, otp: realOtp, deviceName: "Test" })
      .expect(401);
    expect((lockedRes.body as { error: { code: string } }).error.code).toBe("OTP_LOCKED");
  });

  it("sets HttpOnly cookie on Web, rotates refresh tokens, and revokes family on reuse", async () => {
    const email = `web-reuse-${runId}@example.com`;
    const server = app.getHttpServer() as Parameters<typeof request>[0];

    await request(server).post("/api/v1/auth/email/request-otp").send({ email }).expect(200);
    const otp = await fetchLatestOtpFromMailpit(email);

    // Web platform receives HttpOnly cookie, NOT refreshToken in JSON body
    const webRes = await request(server)
      .post("/api/v1/auth/email/verify")
      .set("x-client-platform", "web")
      .send({ email, otp, deviceName: "Desktop Chrome" })
      .expect(200);

    expect((webRes.body as Record<string, unknown>)["refreshToken"]).toBeUndefined();
    const setCookieHeader = webRes.headers["set-cookie"]?.[0] ?? "";
    expect(setCookieHeader).toContain("niyyahra_refresh_token=");
    expect(setCookieHeader).toContain("HttpOnly");
    expect(setCookieHeader).toContain("Path=/api/v1/auth");

    const rawRefreshCookie = setCookieHeader.split(";")[0] ?? "";

    // Rotate once cleanly
    const rotateRes = await request(server)
      .post("/api/v1/auth/refresh")
      .set("x-client-platform", "web")
      .set("Cookie", [rawRefreshCookie])
      .send({})
      .expect(200);
    const rotatedCookie = (rotateRes.headers["set-cookie"]?.[0] ?? "").split(";")[0] ?? "";
    expect(rotatedCookie).not.toBe(rawRefreshCookie);

    // Replaying the OLD refresh token triggers family revocation (SESSION_REVOKED)
    const reuseRes = await request(server)
      .post("/api/v1/auth/refresh")
      .set("x-client-platform", "web")
      .set("Cookie", [rawRefreshCookie])
      .send({})
      .expect(401);
    expect((reuseRes.body as { error: { code: string } }).error.code).toBe("SESSION_REVOKED");

    // Now even the newer rotated token from the compromised family is revoked!
    await request(server)
      .post("/api/v1/auth/refresh")
      .set("x-client-platform", "web")
      .set("Cookie", [rotatedCookie])
      .send({})
      .expect(401);
  });

  it("deletes account cleanly and invalidates active access and refresh tokens", async () => {
    const email = `delete-${runId}@example.com`;
    const server = app.getHttpServer() as Parameters<typeof request>[0];

    await request(server).post("/api/v1/auth/email/request-otp").send({ email }).expect(200);
    const otp = await fetchLatestOtpFromMailpit(email);

    const loginRes = await request(server)
      .post("/api/v1/auth/email/verify")
      .set("x-client-platform", "mobile")
      .send({ email, otp, deviceName: "Android" })
      .expect(200);
    const { accessToken, refreshToken } = loginRes.body as {
      accessToken: string;
      refreshToken: string;
    };

    await request(server)
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${accessToken}`)
      .expect(200);

    await request(server)
      .delete("/api/v1/account")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ confirmationText: "DELETE" })
      .expect(200);

    // Both access token and refresh token must fail after account deletion
    await request(server)
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${accessToken}`)
      .expect(401);
    await request(server)
      .post("/api/v1/auth/refresh")
      .send({ refreshToken })
      .expect(401);
  });

  it("enforces Google OAuth PKCE validation, redirect allowlist, and account linking boundaries", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];

    // Unconfigured Google OAuth must fail honestly with 503 (never fake credentials)
    await request(server)
      .post("/api/v1/auth/google/start")
      .send({
        codeChallenge: "a".repeat(43),
        redirectUri: "http://localhost:3000/auth/google/callback",
      })
      .expect(503);

    // Spin up an isolated module with configured test Google client ID & boundary verifier stub
    const linkedEmail = `pkce-${runId}@example.com`;
    await request(server)
      .post("/api/v1/auth/email/request-otp")
      .send({ email: linkedEmail })
      .expect(200);
    const otp = await fetchLatestOtpFromMailpit(linkedEmail);
    await request(server)
      .post("/api/v1/auth/email/verify")
      .send({ email: linkedEmail, otp, deviceName: "Initial OTP" })
      .expect(200);

    const moduleWithGoogle = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(EnvService)
      .useFactory({
        factory: () => {
          return new EnvService({
            NODE_ENV: "test",
            API_PORT: 4000,
            DATABASE_URL:
              process.env["DATABASE_URL"] ??
              "postgresql://niyyahra:niyyahra_dev_password@localhost:15432/niyyahra_dev",
            WEB_APP_URL: "http://localhost:3000",
            JWT_ACCESS_SECRET:
              process.env["JWT_ACCESS_SECRET"] ??
              "test_only_local_secret_minimum_32_characters_long_12345",
            JWT_ACCESS_TTL: "15m",
            REFRESH_TOKEN_TTL_DAYS: 30,
            GOOGLE_CLIENT_ID: "test-google-client-id.apps.googleusercontent.com",
            GOOGLE_CLIENT_SECRET: "test-google-secret",
            GOOGLE_REDIRECT_URI: "http://localhost:3000/auth/google/callback",
            SMTP_HOST: "localhost",
            SMTP_PORT: 1025,
            SMTP_FROM: "no-reply@niyyahra.local",
            PUBLIC_CDN_BASE_URL: "http://localhost:4000/api/v1/content/bundles",
            COOKIE_SECURE: false,
          });
        },
      })
      .overrideProvider(GoogleOAuthVerifier)
      .useValue({
        computeS256Challenge: (verifier: string) =>
          createHash("sha256").update(verifier).digest("base64url"),
        isAllowedRedirectUri: (uri: string) =>
          uri === "http://localhost:3000/auth/google/callback",
        exchangeCodeForIdToken: () => Promise.resolve("verified-stub-id-token"),
        verifyIdToken: () =>
          Promise.resolve({
            sub: `google_sub_${runId}`,
            email: linkedEmail,
            emailVerified: true,
            name: "Tariq Linked",
          }),
      })
      .compile();

    const googleApp = moduleWithGoogle.createNestApplication();
    configureApp(googleApp);
    await googleApp.init();

    try {
      const gServer = googleApp.getHttpServer() as Parameters<typeof request>[0];
      const codeVerifier = randomBytes(32).toString("base64url");
      const codeChallenge = createHash("sha256").update(codeVerifier).digest("base64url");

      // Disallowed redirect URI rejected
      await request(gServer)
        .post("/api/v1/auth/google/start")
        .send({ codeChallenge, redirectUri: "https://evil.example.com/cb" })
        .expect(400);

      const startRes = await request(gServer)
        .post("/api/v1/auth/google/start")
        .send({
          codeChallenge,
          redirectUri: "http://localhost:3000/auth/google/callback",
        })
        .expect(200);
      const { state } = startRes.body as { state: string };

      // Wrong codeVerifier rejected
      await request(gServer)
        .post("/api/v1/auth/google")
        .send({
          code: "auth_code_123456",
          state,
          codeVerifier: "wrong_verifier_minimum_43_chars_long_1234567890",
          redirectUri: "http://localhost:3000/auth/google/callback",
          deviceName: "Web",
        })
        .expect(401);

      // Valid PKCE exchange links Google subject cleanly to existing OTP account
      const okRes = await request(gServer)
        .post("/api/v1/auth/google")
        .set("x-client-platform", "mobile")
        .send({
          code: "auth_code_123456",
          state,
          codeVerifier,
          redirectUri: "http://localhost:3000/auth/google/callback",
          deviceName: "Web",
        })
        .expect(200);

      expect((okRes.body as { user: { email: string } }).user.email).toBe(linkedEmail);

      const [linkedUser] = await dbService.db
        .select()
        .from(users)
        .where(eq(users.email, linkedEmail));
      expect(linkedUser?.googleSub).toBe(`google_sub_${runId}`);

      // Replaying consumed PKCE state must fail
      await request(gServer)
        .post("/api/v1/auth/google")
        .send({
          code: "auth_code_123456",
          state,
          codeVerifier,
          redirectUri: "http://localhost:3000/auth/google/callback",
          deviceName: "Web",
        })
        .expect(401);
    } finally {
      await googleApp.close();
    }
  });
});
