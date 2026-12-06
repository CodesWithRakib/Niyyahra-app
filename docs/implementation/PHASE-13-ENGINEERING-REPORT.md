# NIYYAHRA — Phase 13 Engineering Report (`TASK-10`)

**Document ID:** `IMPL-008`  
**Completed:** 2026-12-06  
**Scope Executed:** `TASK-10` only — `@niyyahra/api-client`, `apps/mobile` (Expo React Native + `expo-sqlite` FTS5 + `expo-secure-store`), and `apps/web` (Next.js App Router + CSS Modules + Native `IndexedDB`)  
**Out-of-Scope Preserved:** `TASK-11` component library, all `SCR-01`..`SCR-36` product screens, Admin CMS UI, production religious content/audio, billing/payments, production deployment, and existing preview PNGs (`Niyyahra Complete Islamic App UI Preview-1.png`, `Niyyahra Islamic App UI Showcase-2.png`).

---

## 1. Exact Files Created & Modified

### Shared Client SDK (`packages/api-client/`)
- Config & Entry: `packages/api-client/package.json`, `packages/api-client/tsconfig.json`, `packages/api-client/tsconfig.build.json`, `packages/api-client/src/index.ts`
- Core & Adapters: `packages/api-client/src/errors.ts` (`ApiClientError`, Zod error envelope parser), `packages/api-client/src/auth-adapters.ts` (`GuestAuthAdapter`, `WebCookieAuthAdapter`, `MobileTokenAuthAdapter`, `SecureTokenStore`), `packages/api-client/src/client.ts` (`NiyyahraApiClient` with single-flight refresh mutex, AbortSignal cancellation, request ID propagation, timeouts, `/health/*`, `/auth/*`, `/account`, `/content/*`, `/sync/*`)
- Tests: `packages/api-client/test/api-client.test.ts` (`6` tests)

### Android / Mobile Foundation (`apps/mobile/`)
- App & Tooling Config: `apps/mobile/package.json`, `apps/mobile/app.json` (`expo-sqlite` FTS5 Android plugin, `I18nManager` RTL support), `apps/mobile/tsconfig.json`, `apps/mobile/metro.config.js`, `apps/mobile/vitest.config.ts`
- SQLite FTS5 Persistence (`src/db/`): `src/db/executor.ts` (`SqliteExecutor`, `ExpoSqliteExecutor`, `LocalDatabaseError`), `src/db/migrations.ts` (`MOBILE_MIGRATIONS`, `runSqliteMigrations` with `WAL`, `schema_migrations`, `user_preferences`, `sync_outbox`, `sync_state`, `content_search_items`, `content_search_fts USING fts5(...)`), `src/db/repositories.ts` (`MobilePreferencesRepository`, `MobileSyncRepository`, `MobileFtsSearchRepository` with `bm25`)
- Services, Theme & Shell (`src/`, `app/`): `src/services/secure-token-store.ts` (`ExpoSecureTokenStore`), `src/services/api.ts`, `src/services/rtl.ts`, `src/services/foundation-context.tsx`, `src/theme/ThemeProvider.tsx`, `src/components/ErrorBoundary.tsx`, `app/_layout.tsx`, `app/index.tsx`, `app/foundation-probe.tsx`
- Tests: `apps/mobile/test/mobile-foundation.test.ts` (`4` tests using Node 26 `node:sqlite` `DatabaseSync`)

### Web Application Foundation (`apps/web/`)
- App & Tooling Config: `apps/web/package.json`, `apps/web/next.config.ts` (`transpilePackages`), `apps/web/tsconfig.json`, `apps/web/vitest.config.ts` (`jsdom`)
- Native IndexedDB Persistence (`src/db/`): `src/db/indexed-db.ts` (`openVersionedIndexedDb`, `withIdbTransaction`, `WebDatabaseError`), `src/db/migrations.ts` (`niyyahra_web` v1 schema: `user_preferences`, `sync_outbox`, `sync_state`, `content_cache`), `src/db/repositories.ts` (`WebPreferencesRepository`, `WebSyncRepository`, `WebContentCacheRepository`)
- Services, Context & App Router Shell (`src/services/`, `src/context/`, `src/app/`): `src/services/api.ts` (`WebCookieAuthAdapter` / `GuestAuthAdapter`), `src/context/AppFoundationContext.tsx`, `src/app/globals.css`, `src/app/layout.tsx`, `src/app/error.tsx`, `src/app/page.tsx`, `src/app/page.module.css`, `src/app/probe/page.tsx`
- Tests: `apps/web/test/web-foundation.test.ts` (`3` tests using `fake-indexeddb`)

### Modified Configuration & Documentation
- `eslint.config.mjs`: Enforced zero framework/UI imports (`react`, `react-dom`, `react-native`, `expo*`, `next*`, `@nestjs/*`) inside `packages/api-client/src/**/*.ts`, plus strict cross-app boundaries separating `apps/mobile`, `apps/web`, and `apps/api`.
- `pnpm-workspace.yaml` / `pnpm-lock.yaml`: Added `@fontsource/*` (`manrope`, `noto-sans-bengali`, `noto-naskh-arabic`, `amiri`) and Expo/Next dependencies.
- Updated `docs/architecture/ARCHITECTURE-DECISIONS.md` (`ADR-012`), `docs/architecture/FRONTEND-ARCHITECTURE.md`, `docs/architecture/MOBILE-ARCHITECTURE.md`, `docs/implementation/ENGINEERING-STATUS.md`, and `docs/EXECUTION-STATUS.md`.

---

## 2. Package Architecture & Integration Summary

| Workspace | Key Role in `TASK-10` | Shared Package Integrations |
| :--- | :--- | :--- |
| `@niyyahra/api-client` | Typed REST SDK matching backend `/api/v1` + `/health/*` contracts with zero framework dependencies. | `@niyyahra/validation` Zod request/response schemas & error envelope parsing. |
| `@niyyahra/mobile` | Expo Router Android foundation, SQLite FTS5 local persistence, `SecureStore` credential adapter, native token theming & RTL policy. | `@niyyahra/tokens/native`, `@niyyahra/validation`, `@niyyahra/domain`, `@niyyahra/i18n`, `@niyyahra/api-client`. |
| `@niyyahra/web` | Next.js App Router + CSS Modules foundation, native `IndexedDB` persistence, self-hosted `@fontsource` fonts, `<html lang dir data-theme>` syncing. | `@niyyahra/tokens/css`, `@niyyahra/validation`, `@niyyahra/domain`, `@niyyahra/i18n`, `@niyyahra/api-client`. |

---

## 3. Auth Adapters & Security Boundaries

- **Web (`WebCookieAuthAdapter`):** Keeps short-lived access tokens strictly in memory (`credentials: "include"`), posts `{}` to `/auth/refresh` relying exclusively on backend `HttpOnly` refresh cookies, and never reads or writes `document.cookie` or `localStorage`.
- **Mobile (`MobileTokenAuthAdapter` + `ExpoSecureTokenStore`):** Stores only refresh tokens in OS-encrypted `expo-secure-store` (`WHEN_UNLOCKED_THIS_DEVICE_ONLY`), holds access tokens in memory only, and never writes credentials to plain SQLite or `AsyncStorage`.
- **Guest Mode (`GuestAuthAdapter`):** Uses `credentials: "omit"` and disables background token refresh when running strictly offline/local-first.
- **Refresh Coordination (`NiyyahraApiClient`):** Uses a single-flight `inFlightRefresh` mutex so concurrent `401` responses trigger one `/auth/refresh` exchange instead of causing token-rotation family revocation races.

---

## 4. Persistence, Migrations & Rollback Safety

- **Mobile SQLite (`expo-sqlite` + `node:sqlite` tests):** Runs `MOBILE_MIGRATIONS` inside exclusive transactions with `WAL` journal mode, `schema_migrations` tracking, and explicit FTS5 virtual table verification (`content_search_fts USING fts5(...)`). Tested failing migrations roll back atomically without advancing `schema_migrations`.
- **Web IndexedDB (`niyyahra_web` v1):** Uses native `IDBDatabase` (`openVersionedIndexedDb` + `withIdbTransaction`) across `user_preferences`, `sync_outbox`, `sync_state`, and `content_cache`. Aborted schema upgrades and throwing write transactions roll back cleanly, and runtime browsers without IndexedDB degrade gracefully to in-memory defaults without crashing startup.
- **Portable Backup Schema:** Both `MobileSyncRepository` and `WebSyncRepository` export `LocalBackupExportSchema` v1 payloads and track `SyncMutationSchema` (`UPSERT` / `DELETE` / `APPEND`) outbox queues + monotonic `last_pull_seq` cursors.

---

## 5. Design Tokens, Fonts & RTL Foundation Verification

- **Borderless, Shadowless, Pill Controls:** `@niyyahra/tokens/native` sets `elevation: { shadowColor: "transparent", elevation: 0 }` and `radii.button === 9999`; `@niyyahra/tokens/css` sets `--ny-shadow: none;`, `--ny-component-radius-button: 9999px;`, and `[data-theme="dark"]` variables.
- **Web Self-Hosted Fonts (`ADR-012`):** `apps/web` bundles `@fontsource/manrope`, `@fontsource/noto-sans-bengali`, `@fontsource/noto-naskh-arabic`, and `@fontsource/amiri` directly so `next build` compiles deterministically offline with zero external `fonts.googleapis.com` build or runtime fetches.
- **RTL & Multilingual:** Both shells switch `en` (`ltr`), `bn` (`ltr`), and `ar` (`rtl`) cleanly using `@niyyahra/i18n`, updating `<html lang dir>` on Web and `I18nManager` policy + directional alignment on Mobile.
- **Fixture Hygiene:** Only `STRUCTURAL_TEST_FIXTURE` records exist in local search/cache tests and UI probes; zero unlicensed Quran, Tafsir, Hadith, Dua, or audio assets were added.

---

## 6. Actual Verification Commands & Results

| Command | Outcome | Observed Verification Scope |
| :--- | :--- | :--- |
| `pnpm --filter @niyyahra/mobile exec expo export --platform android --output-dir .expo-export-check` | **Exit `0`** | Bundled `1319` Metro modules via `expo-router/entry.js` into Hermes Android bytecode (`_expo/static/js/android/entry-*.hbc`, `3.4MB`). Temporary `.expo-export-check` removed after check. |
| `docker compose ps` | **Exit `0`** | `niyyahra-postgres` (`postgres:18-alpine`, host `15432`) & `niyyahra-mailpit` (`1025`/`8025`) healthy. |
| `pnpm turbo build --force` | **Exit `0`** | `8/8` tasks built cleanly (`0` cached): `tokens`, `validation`, `api-client`, `domain`, `i18n`, `api`, `mobile`, and `web` (`next build` static generation of `/`, `/_not-found`, `/probe`). |
| `pnpm turbo typecheck --force` | **Exit `0`** | `13/13` tasks passed (`0` cached) with strict TypeScript (`--noEmit`). |
| `pnpm turbo lint --force` | **Exit `0`** | `13/13` tasks passed (`0` cached) with `typescript-eslint` `strictTypeChecked` and workspace boundary rules. |
| `pnpm turbo test --force` | **Exit `0`** | **54/54 Vitest tests passed** (`0` cached, `0` skipped): `tokens` (5/5), `validation` (6/6), `domain` (7/7), `i18n` (4/4), `api-client` (6/6), `mobile` (4/4 incl. Node `node:sqlite` FTS5), `web` (3/3 incl. `fake-indexeddb`), `api` (`foundation` 4/4, `sync` 6/6, `cms-content` 4/4, `auth` 5/5 against live Postgres 18 & Mailpit). |

### Verification Scope Boundary
- **Automated Checks Verified Here:** Full TypeScript strict compilation, ESLint boundary/typecheck rules, Next.js production static build, Metro + Hermes Android bytecode bundling (`expo export --platform android`), real SQLite FTS5 migration/search tests (`node:sqlite`), native IndexedDB upgrade/rollback tests (`fake-indexeddb` + `jsdom`), and live Postgres 18/Mailpit API integration tests.
- **Not Executed in This Host Environment:** Interactive runtime boot on a physical Android device or Android Emulator APK/dev-client (which requires `expo prebuild` + Android SDK runtime for native `expo-sqlite` FTS5 & `I18nManager` restart behavior) and interactive browser headless click-through. These hardware/browser checks belong cleanly alongside `TASK-11`+ UI development and the `TASK-21` device matrix.

---

## 7. Next Authorized Step

- **Ready for Authorization:** **`TASK-11`** (Shared-contract Component Library across `apps/mobile` and `apps/web`).
