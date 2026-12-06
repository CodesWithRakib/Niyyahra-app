# NIYYAHRA — Phase 12 Backend Engineering Report (`TASK-06` – `TASK-09`)

**Document ID:** `IMPL-007`  
**Completed:** 2026-12-06  
**Scope Executed:** `TASK-06` (Backend Foundation), `TASK-07` (`AuthModule`), `TASK-08` (`CmsModule` & `ContentModule`), `TASK-09` (`SyncModule`)  
**Out-of-Scope Preserved:** `TASK-10`+, Mobile app, Web app, production deployment, Play Store submission, production religious texts/audio, production billing.

---

## 1. Exact Files Created & Modified

### Created Backend Application (`apps/api/`)
- Package & Build Config: `apps/api/package.json`, `apps/api/tsconfig.json`, `apps/api/tsconfig.build.json`, `apps/api/drizzle.config.ts`
- Drizzle SQL Migration: `apps/api/drizzle/0000_silent_taskmaster.sql` (+ Drizzle journal/meta)
- Foundation & Infra (`src/`): `src/main.ts`, `src/app.factory.ts`, `src/app.module.ts`, `src/config/env.ts`, `src/config/config.module.ts`, `src/common/logger.service.ts`, `src/common/logger.module.ts`, `src/common/request-id.middleware.ts`, `src/common/http-exception.filter.ts`, `src/db/schema.ts`, `src/db/db.service.ts`, `src/db/db.module.ts`
- Health Module: `src/modules/health/health.controller.ts`, `src/modules/health/health.module.ts`
- Auth Module: `src/modules/auth/auth.module.ts`, `src/modules/auth/auth.service.ts`, `src/modules/auth/auth.controller.ts`, `src/modules/auth/account.controller.ts`, `src/modules/auth/mailer.service.ts`, `src/modules/auth/google-oauth.verifier.ts`, `src/modules/auth/user-jwt.guard.ts`, `src/modules/auth/current-user.decorator.ts`
- CMS & Content Modules: `src/modules/cms/cms.module.ts`, `src/modules/cms/cms-auth.service.ts`, `src/modules/cms/cms.service.ts`, `src/modules/cms/cms.controller.ts`, `src/modules/content/content.module.ts`, `src/modules/content/content.service.ts`, `src/modules/content/content.controller.ts`
- Sync Module: `src/modules/sync/sync.module.ts`, `src/modules/sync/sync.service.ts`, `src/modules/sync/sync.controller.ts`
- PostgreSQL 18 + Mailpit Integration Test Suites (`test/`): `test/foundation.test.ts`, `test/auth.test.ts`, `test/cms-content.test.ts`, `test/sync.test.ts`

### Modified Existing Files
- Root Workspace & Infra: `package.json` (root stays unchanged for Phase 12; `pnpm-workspace.yaml` added `allowBuilds: { esbuild: true }`, `pnpm-lock.yaml` updated), `eslint.config.mjs` (enabled `allowWithDecorator: true` on `@typescript-eslint/no-extraneous-class` scoped to `apps/api/**/*.ts` for NestJS `@Module()` classes), `docker-compose.yml` (mapped Postgres 18 to `${NIYYAHRA_PG_PORT:-15432}:5432` and fixed Postgres 18 volume path to `/var/lib/postgresql`), `.env.example` (updated dev `DATABASE_URL` port to `15432`).
- Shared Validation (`packages/validation/src/`): `auth.ts` (added `GoogleOAuthPkceStartSchema`, `RefreshTokenBodySchema`, and PKCE fields on `GoogleOAuthSchema`), `cms.ts` (added `CmsRoleSchema`, `CmsLoginSchema`, `CreateCmsPackSchema`, `UpdateCmsPackSchema`, `ReviewCmsPackSchema`, `PublishCmsPackSchema`, `ContentQuerySchema`).
- Documentation: `docs/architecture/ARCHITECTURE-DECISIONS.md` (`ADR-011`), `docs/architecture/API-DESIGN.md`, `docs/architecture/DATABASE-DESIGN.md`, `docs/architecture/AUTHENTICATION-AND-AUTHORIZATION.md`, `docs/architecture/SYNCHRONIZATION-STRATEGY.md`, `docs/implementation/ENGINEERING-STATUS.md`, `docs/EXECUTION-STATUS.md`, and this report `docs/implementation/PHASE-12-ENGINEERING-REPORT.md`.

---

## 2. Task-by-Task Implementation Results

| Task | Status | Summary |
| :--- | :--- | :--- |
| **`TASK-06`** | `COMPLETE` | NestJS 11 Modular Monolith, Drizzle ORM, Postgres 18 migration (`0000_silent_taskmaster.sql`), global `ZodValidationPipe` (`nestjs-zod`), `GlobalExceptionFilter`, `RequestIdMiddleware`, Pino redaction, Helmet/CORS/Throttler, `/health/live`, `/health/ready`, graceful shutdown. |
| **`TASK-07`** | `COMPLETE` | Passwordless Email OTP via real Mailpit SMTP (`scryptSync` + per-challenge salt, `timingSafeEqual`, 5-attempt lockout, 10m TTL, replay lock), Google OAuth PKCE (`S256`, state hash, redirect allowlist, JWKS claim verification, account linking), 15m JWT + 30d rotating SHA-256 refresh tokens with family revocation on reuse, Web `HttpOnly` cookie vs Mobile body mode, `DELETE /api/v1/account`. |
| **`TASK-08`** | `COMPLETE` | Isolated `cms_users` realm (`aud: niyyahra-admin`), `CONTENT_EDITOR` / `SCHOLAR_REVIEWER` / `ADMIN` RBAC, `DRAFT -> SCHOLAR_REVIEW -> APPROVED -> PUBLISHED` pipeline, `@niyyahra/validation` pack & citation integrity checks, creator self-approval block, `cms_audit_logs`, SHA-256 bundle computation, scheduled publishing, and public `ContentModule` endpoints serving only `PUBLISHED` & `license_cleared = true` items. |
| **`TASK-09`** | `COMPLETE` | Authenticated `SyncModule` (`POST /api/v1/sync/push`, `GET /api/v1/sync/pull`, `GET /api/v1/account/export`), per-user `pg_advisory_xact_lock`, atomic batch transactions, `sync_applied_mutations` idempotency, monotonic `sync_server_seq`, append-only `qaza_events`, interval-union `quran_surah_progress`, non-destructive `quran_notes` conflict-copy preservation, LWW + tombstones, and paginated delta cursors. |

---

## 3. Database Schema & Migrations
- Generated baseline migration: `apps/api/drizzle/0000_silent_taskmaster.sql` via `drizzle-kit generate` and verified against containerized **PostgreSQL 18 (`postgres:18-alpine`)** via `drizzle-kit migrate`.
- Includes global sequence `sync_server_seq` and **20 tables**:
  - Identity & Auth: `users`, `email_otp_challenges`, `oauth_pkce_states`, `refresh_tokens`
  - Synced Worship & Personal Data: `sync_applied_mutations`, `user_preferences`, `prayer_logs`, `qaza_events`, `quran_bookmarks`, `quran_notes`, `quran_surah_progress`, `routines`, `amal_logs`, `khatam_plans`, `ramadan_day_logs`, `zakat_snapshots`, `user_favorites`
  - Isolated CMS & Content: `cms_users`, `content_packs`, `cms_audit_logs`

---

## 4. API Endpoints Implemented
- **Health (Unprefixed):** `GET /health/live`, `GET /health/ready`
- **Auth & Account (`/api/v1`):** `POST /auth/email/request-otp`, `POST /auth/email/verify`, `POST /auth/google/start`, `POST /auth/google`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me`, `DELETE /account`
- **Sync & Export (`/api/v1`):** `POST /sync/push`, `GET /sync/pull`, `GET /account/export`
- **Public Content (`/api/v1/content`):** `GET /manifest`, `GET /bundles/:slug/:version`, `GET /items`, `GET /tafsir/:surahId/:ayahNumber`
- **Internal Admin CMS (`/api/v1/admin`):** `POST /auth/login`, `GET /packs`, `POST /packs`, `PATCH /packs/:id`, `POST /packs/:id/submit-review`, `POST /packs/:id/approve`, `POST /packs/:id/publish`, `GET /packs/:id/audit`

---

## 5. Authentication & Authorization Behavior
- End-user tokens (`aud: "niyyahra-user"`, `iss: "niyyahra-api"`, `15m`) are verified by `UserJwtGuard` against active `users` rows (`deletedAt IS NULL`).
- Refresh tokens are `32`-byte cryptographically random values hashed with SHA-256 at rest; Web clients receive `HttpOnly; SameSite=Lax; Path=/api/v1/auth` cookies (`Secure` controlled by `COOKIE_SECURE`), while mobile clients receive the token in JSON for `expo-secure-store`.
- Replaying a rotated/revoked refresh token immediately revokes all tokens sharing its `familyId` (`401 SESSION_REVOKED`).
- Admin CMS tokens use an isolated signing secret (`adminJwtSecret`) and `aud: "niyyahra-admin"`, preventing cross-realm access.

---

## 6. CMS Workflows & Safeguards
- Unlicensed packs (`licenseCleared: false`) fail `submit-review` (`400 LICENSE_NOT_CLEARED`).
- Technical validation uses `@niyyahra/validation` (`QuranPackValidationSchema` enforcing `114` Surahs and `6,236` Ayahs; `DuaItemSchema`, `HadithItemSchema`, `DhikrItemSchema` enforcing non-empty citations).
- `SCHOLAR_REVIEWER` cannot self-approve their own created pack (`403 SELF_APPROVAL_FORBIDDEN`).
- `ADMIN` cannot publish unapproved or unlicensed packs (`409 PUBLISH_PREREQUISITES_UNMET`).
- Public `ContentModule` filters strictly on `status = 'PUBLISHED' AND license_cleared = true AND published_at <= NOW()`.

---

## 7. Synchronization Behavior
- `POST /api/v1/sync/push` runs inside a single PostgreSQL transaction acquiring `pg_advisory_xact_lock(hashtext(userId))`.
- Any validation error inside a batch rolls back the entire transaction atomically.
- Repeated batches hit `sync_applied_mutations` and return `ALREADY_APPLIED` with original `serverSeq`.
- `qaza_events` append idempotently; `quran_surah_progress` merges intervals via `@niyyahra/domain`'s `mergeAyahRanges`; divergent `quran_notes` preserve both versions via `mergeNoteWithConflictPreservation`.

---

## 8. Security Controls Verified
- Helmet HTTP security headers (`x-content-type-options: nosniff`, etc.), strict CORS origin allowlist, `ThrottlerGuard` rate limiting + per-email OTP rate window, `ZodValidationPipe`, Pino redaction (`authorization`, `cookie`, `email`, `otp`, `payload`, `refreshToken`, `idToken`), scrypt-salted OTPs & CMS passwords, and SHA-256 hashed refresh tokens.

---

## 9. Actual Verification Commands & Results

| Command | Outcome | Scope & Notes |
| :--- | :--- | :--- |
| `docker compose up -d --wait && docker compose ps` | **Exit `0`** | `niyyahra-postgres` (`postgres:18-alpine`, port `15432`) & `niyyahra-mailpit` (`1025`/`8025`) healthy. |
| `pnpm install` | **Exit `0`** | All 7 workspace projects synced. |
| `pnpm --filter @niyyahra/api db:migrate` | **Exit `0`** | Applied `0000_silent_taskmaster.sql` cleanly against running Postgres 18. |
| `pnpm build` | **Exit `0`** | `5/5` buildable packages (`tokens`, `validation`, `i18n`, `domain`, `api`) compiled cleanly. |
| `pnpm typecheck` | **Exit `0`** | `6/6` workspace packages typechecked with `--noEmit`. |
| `pnpm turbo lint --force` | **Exit `0`** | Uncached strictTypeChecked ESLint passed across all packages (`0` cached, `0` errors). |
| `pnpm turbo test --force` | **Exit `0`** | Uncached Vitest passed **41/41 tests**: `tokens` (5/5), `validation` (6/6), `i18n` (4/4), `domain` (7/7), `api` (`foundation` 4/4, `auth` 5/5, `cms-content` 4/4, `sync` 6/6 against live Postgres 18 & Mailpit). |

---

## 10. Known Limitations
- **Google OAuth External Token Exchange:** Real `oauth2.googleapis.com/token` exchange & live Google JWKS verification were not called against Google servers because no real `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` credentials exist in `.env`. Unconfigured `503` handling, PKCE S256 math, state replay protection, redirect URI allowlisting, and account-linking paths were verified via `GoogleOAuthVerifier` boundary stubbing in `test/auth.test.ts`.
- **Utility Metal Rates Endpoint:** `/api/v1/utilities/metal-rates` remains deferred pending `DEC-006` (Zakat Calculator works 100% offline with manual rate entry).
- **Scheduled Hard-Purge Worker & TOTP MFA:** `DELETE /api/v1/account` sets `hardPurgeAfter` (`+30 days`) and immediately revokes all sessions; the background cron hard-purge job and Admin CMS TOTP MFA enrollment UI are deferred to pre-production hardening.

---

## 11. External Dependencies & Setup Instructions
- **Google OAuth 2.0 Credentials:** Create a Web/Android OAuth 2.0 Client in Google Cloud Console, add `http://localhost:3000/auth/google/callback` (and `niyyahra://auth/callback`) as authorized redirect URIs, and populate `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_REDIRECT_URI` in `.env`.
- **Production SMTP / Object Storage:** Replace local Mailpit (`localhost:1025`) with production transactional SMTP credentials and configure S3/R2 CDN bucket vars (`S3_ENDPOINT`, `S3_BUCKET`, `PUBLIC_CDN_BASE_URL`).

---

## 12. Remaining Blockers (Launch / Production Only)
- `DEC-001` (Religious corpus licensing & scholar sign-off), `DEC-002` (Audio reciter licensing), `DEC-003` (Final vector logo), and `DEC-005` (Legal Privacy Policy & Terms). None block `TASK-10`–`TASK-20` client engineering.

---

## 13. Exact Next Recommended Task
Authorize **`TASK-10` (`apps/mobile` Expo RN + `expo-sqlite` FTS5 seed DB & `apps/web` Next.js App Router + CSS Modules + `IndexedDB`)** and `@niyyahra/api-client` SDK wiring.
