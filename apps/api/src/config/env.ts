import { Injectable } from "@nestjs/common";
import { z } from "zod";

export const EnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  API_PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  WEB_APP_URL: z.string().default("http://localhost:3000"),
  JWT_ACCESS_SECRET: z
    .string()
    .min(32, "JWT_ACCESS_SECRET must be at least 32 characters"),
  JWT_ADMIN_SECRET: z
    .string()
    .min(32, "JWT_ADMIN_SECRET must be at least 32 characters")
    .optional(),
  JWT_ACCESS_TTL: z.string().default("15m"),
  REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().min(1).max(90).default(30),
  GOOGLE_CLIENT_ID: z.string().default(""),
  GOOGLE_CLIENT_SECRET: z.string().default(""),
  GOOGLE_REDIRECT_URI: z.string().default("http://localhost:3000/auth/google/callback"),
  SMTP_HOST: z.string().default("localhost"),
  SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(1025),
  SMTP_FROM: z.string().default("no-reply@niyyahra.local"),
  PUBLIC_CDN_BASE_URL: z.string().default("http://localhost:4000/api/v1/content/bundles"),
  COOKIE_SECURE: z
    .enum(["true", "false"])
    .default("false")
    .transform((v) => v === "true"),
});

export type AppEnv = z.infer<typeof EnvSchema>;

export function parseEnv(source: NodeJS.ProcessEnv = process.env): AppEnv {
  return EnvSchema.parse(source);
}

@Injectable()
export class EnvService {
  readonly env: AppEnv;

  constructor(env?: AppEnv) {
    this.env = env ?? parseEnv(process.env);
  }

  get<K extends keyof AppEnv>(key: K): AppEnv[K] {
    return this.env[key];
  }

  get adminJwtSecret(): string {
    return this.env.JWT_ADMIN_SECRET ?? `${this.env.JWT_ACCESS_SECRET}_admin_realm`;
  }
}
