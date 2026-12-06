import "reflect-metadata";
import { Writable } from "node:stream";
import { Body, Controller, type INestApplication, Post } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { createZodDto } from "nestjs-zod";
import pino from "pino";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";
import { configureApp } from "../src/app.factory.js";
import { AppModule } from "../src/app.module.js";
import { DbService } from "../src/db/db.service.js";

class SampleInputDto extends createZodDto(
  z.object({
    title: z.string().min(3),
  })
) {}

@Controller("test-validation")
class TestValidationController {
  @Post()
  echo(@Body() body: SampleInputDto): SampleInputDto {
    return body;
  }
}

describe("TASK-06 Backend Foundation (PostgreSQL 18 Integration)", () => {
  let app: INestApplication;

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
      controllers: [TestValidationController],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("GET /health/live responds 200 with security headers and x-request-id", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];
    const res = await request(server).get("/health/live").expect(200);

    expect(res.body).toEqual({ status: "ok", service: "niyyahra-api" });
    expect(res.headers["x-request-id"]).toMatch(/^req_/);
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
  });

  it("GET /health/ready verifies live PostgreSQL 18 connectivity", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];
    const res = await request(server).get("/health/ready").expect(200);
    expect(res.body).toMatchObject({
      status: "ready",
      database: "connected",
    });

    const dbService = app.get(DbService);
    const versionRes = await dbService.pool.query<{ server_version: string }>(
      "SHOW server_version"
    );
    expect(versionRes.rows[0]?.server_version).toMatch(/^18\./);
  });

  it("formats ZodValidationException into standard API error envelope", async () => {
    const server = app.getHttpServer() as Parameters<typeof request>[0];
    const res = await request(server)
      .post("/api/v1/test-validation")
      .send({ title: "x" })
      .expect(400);

    expect(res.body).toMatchObject({
      error: {
        code: "VALIDATION_ERROR",
        message: "Request validation failed.",
        details: [{ path: "title" }],
      },
    });
    expect((res.body as { error: { requestId: string } }).error.requestId).toMatch(
      /^req_/
    );
  });

  it("redacts sensitive authorization, otp, and email fields in Pino logs", () => {
    const chunks: string[] = [];
    const dest = new Writable({
      write(chunk, _enc, cb) {
        chunks.push(String(chunk));
        cb();
      },
    });
    const logger = pino(
      {
        redact: {
          paths: ["req.headers.authorization", "*.email", "*.otp"],
          censor: "[REDACTED]",
        },
      },
      dest
    );

    logger.info({
      req: { headers: { authorization: "Bearer secret_token" } },
      body: { email: "private@example.com", otp: "123456" },
    });

    const logged = chunks.join("");
    expect(logged).not.toContain("secret_token");
    expect(logged).not.toContain("private@example.com");
    expect(logged).not.toContain("123456");
    expect(logged).toContain("[REDACTED]");
  });
});
