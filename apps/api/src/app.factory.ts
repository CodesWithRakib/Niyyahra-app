import { RequestMethod } from "@nestjs/common";
import type { INestApplication } from "@nestjs/common";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { GlobalExceptionFilter } from "./common/http-exception.filter.js";
import { AppLoggerService } from "./common/logger.service.js";
import { EnvService } from "./config/env.js";

/**
 * Configures global security headers, cookies, CORS, URI versioning (`/api/v1`),
 * exception envelope, and graceful shutdown hooks for both runtime and E2E tests.
 */
export function configureApp(app: INestApplication): INestApplication {
  const env = app.get(EnvService);
  const logger = app.get(AppLoggerService);

  app.useLogger(logger);
  app.use(
    helmet({
      contentSecurityPolicy: false, // JSON REST API; Web app enforces CSP on Next.js
      crossOriginResourcePolicy: { policy: "cross-origin" },
    })
  );
  app.use(cookieParser());

  const allowedOrigins = env
    .get("WEB_APP_URL")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);

  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Request-Id"],
    exposedHeaders: ["X-Request-Id"],
  });

  app.setGlobalPrefix("api/v1", {
    exclude: [
      { path: "health/live", method: RequestMethod.GET },
      { path: "health/ready", method: RequestMethod.GET },
    ],
  });

  app.useGlobalFilters(new GlobalExceptionFilter(logger));
  app.enableShutdownHooks();

  return app;
}
