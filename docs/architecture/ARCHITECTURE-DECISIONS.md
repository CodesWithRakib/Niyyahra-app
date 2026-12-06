# NIYYAHRA — Architecture Decision Records (ADRs)

**Document ID:** `ARCH-002`  
**Status:** `DEC-007` Approved (`TASK-01`–`TASK-05` Baseline)

---

## ADR-001: Modular Monolith (NestJS) over Microservices
- **Context:** Team is familiar with TypeScript/React/Next.js and learning backend architecture. Product scope covers Auth, Sync, User Data, and Admin CMS.
- **Options Considered:** (A) Express/Fastify barebones, (B) **NestJS Modular Monolith**, (C) Separate microservices for Auth, Sync, Content.
- **Decision:** **NestJS Modular Monolith**.
- **Rationale:** NestJS provides clear module boundaries (`AuthModule`, `SyncModule`, `ContentModule`, `CmsModule`), built-in dependency injection, guards/interceptors, and strict TypeScript ergonomics without the operational tax of distributed services, message brokers, or multi-repo deployments.
- **Consequences:** Easy single-container deployment and end-to-end type sharing via monorepo; modules can be extracted years later only if specific throughput demands it.

## ADR-002: Validation Strategy — Single Canonical `Zod` Schemas (`@niyyahra/validation`)
- **Context:** Avoiding duplicate validation logic across Mobile forms, Web forms, and NestJS backend DTOs.
- **Options Considered:** (A) `class-validator` on NestJS + `Zod` on Frontend (duplicates rules!), (B) **Unified `Zod` (`nestjs-zod`) across `@niyyahra/validation`**.
- **Decision:** **Zod everywhere** via a shared workspace package `@niyyahra/validation`.
- **Rationale:** `Zod` gives TypeScript type inference (`z.infer<>`), zero experimental decorator fragility in Metro/RN, seamless form validation (`react-hook-form` or plain state), and automatic NestJS request validation + OpenAPI schema generation via `nestjs-zod`.

## ADR-003: ORM Selection — `Drizzle ORM` over `Prisma` or `TypeORM`
- **Context:** Need a maintainable, SQL-transparent ORM for PostgreSQL (backend) AND local SQLite (Expo mobile), ideally suited for someone learning backend fundamentals cleanly.
- **Options Considered:**
  - *TypeORM:* Heavy decorators, active-record quirks, mismatch with modern strict TS.
  - *Prisma:* Great DX on Postgres, but large native query engine binary (cold start/bundle weight) and doesn't unify naturally with Expo SQLite.
  - ***Drizzle ORM:*** Lightweight TypeScript SQL-like builder supporting **both `node-postgres` (PostgreSQL) and `expo-sqlite` (Android/iOS)**!
- **Decision:** **Drizzle ORM** (`drizzle-orm` + `drizzle-kit` migrations).
- **Rationale:** Teaches real relational SQL concepts cleanly (joins, indexes, transactions) with full compile-time TypeScript safety, tiny runtime footprint, and consistent schema-as-code across server PostgreSQL and mobile SQLite.

## ADR-004: Mobile Stack — React Native + Expo SDK (Managed/Prebuild CNG)
- **Context:** Target Android first (`v1.0`) while preserving clean future iOS support (`v2.0`).
- **Decision:** **Expo SDK + Expo Router + TypeScript** using Continuous Native Generation (CNG / Development Builds).
- **Rationale:** Expo Modules API cleanly handles `expo-sqlite`, `expo-secure-store`, `expo-sensors`, `expo-location`, `expo-haptics`, and `expo-notifications` / native alarm bridges across Android & iOS without maintaining hand-edited Xcode/Gradle forks prematurely.

## ADR-005: Web Stack — Next.js App Router + CSS Modules
- **Context:** Team strength in Next.js/React/TypeScript; editorial typography-driven UI with strict RTL & token parity.
- **Decision:** **Next.js (App Router) + TypeScript + CSS Modules consuming generated CSS variables from `design-tokens.json`**.
- **Rationale:** Supports SEO-friendly public routes (`/quran`, `/knowledge/dua`, `/settings/about` for Play Store policy URLs), clean React Server Components for public static content, and crisp zero-runtime CSS Modules with native logical RTL properties.

## ADR-006: Local Persistence — `expo-sqlite` (Mobile) & `IndexedDB / SQLite` (Web)
- **Context:** Offline-first Quran (6,236 Ayahs + FTS5 search), prayer logs, Qaza events, and sync outbox.
- **Decision:** **`expo-sqlite` (with FTS5)** on Mobile; **IndexedDB (via Dexie.js or wa-sqlite)** on Web.
- **Rationale:** Mobile natively ships SQLite with FTS5 for sub-150ms offline search. Web browsers lack built-in native SQLite without heavier WASM downloads on initial visit; using a clean repository interface (`LocalStore`) backed by `IndexedDB` (or `Dexie`) on Web gives instant `< 20ms` offline caching without forcing a multi-MB SQLite WASM download on every mobile-web visitor.

## ADR-007: Authentication & Session Security — Short-Lived JWT + Rotating Refresh Tokens
- **Context:** Mobile & Web clients share the same REST backend; guest-first usage means auth is opt-in (`SCR-35`).
- **Decision:** **15-minute JWT Access Tokens + 30-day Rotating Opaque Refresh Tokens** stored in `expo-secure-store` (Mobile) and `HttpOnly; Secure; SameSite=Lax` cookies (Web). Auth methods: **Email 6-digit OTP (passwordless)** + **Google OAuth 2.0 (PKCE)**.
- **Rationale:** Eliminates password-reset support overhead and weak user passwords while maintaining crisp security boundaries across Web (cookie CSRF-safe) and Mobile (Keystore-backed secure store).

## ADR-008: Sync Strategy — Incremental Timestamp + Event-Delta Outbox
- **Context:** Users may edit prayer logs, Qaza counts, bookmarks, and notes offline on both phone and laptop.
- **Decision:** **Outbox-driven Incremental Delta Sync** (`updated_at` LWW for idempotent state records + append-only event log for Qaza counters + tombstones for deletes).
- **Rationale:** Avoids complex CRDT overhead while guaranteeing that offline Qaza `-1` completions from two devices never overwrite each other.

## ADR-009: TypeScript Version Lock (`~5.9.3`) over `7.0.x`
- **Context:** Phase 11 dependency verification showed npm `latest` for `typescript` is `7.0.2`, whereas `typescript-eslint@8.74.0` explicitly enforces peer dependency `"typescript": ">=4.8.4 <6.1.0"`, and Expo/Next/Nest ecosystems standardize on TS `5.9.x`.
- **Decision:** Pin `"typescript": "~5.9.3"` across all workspace packages and `packages/tsconfig`.
- **Consequences:** Full compatibility with ESLint 10, `typescript-eslint@8.74.0`, Vitest 5, Next.js, Expo, and NestJS; TS 6/7 upgrade can be evaluated cleanly in a dedicated future chore once downstream ecosystems declare support.

## ADR-010: Astronomical, Geomagnetic & Gazetteer Library Verification
- **Context:** Phase 11 requires verified, permissively licensed engines for `@niyyahra/domain` (`TASK-04`).
- **Decisions & Licenses Verified:**
  1. **Prayer Calculation:** `adhan@4.4.6` (**MIT**, zero runtime dependencies, maintained through `2026-08-31`) wrapped behind `@niyyahra/domain/prayer` with a custom **Islamic Foundation Bangladesh** preset (`Fajr 18°`, `Isha 18°`, configurable) and `Hanafi` / `Standard` Madhhab support.
  2. **Geomagnetic Declination:** `geomagnetism@0.2.0` (**Apache-2.0**, updated `2024-12-22`) wrapped behind `@niyyahra/domain/qibla`, verified against 2026 coordinates alongside native Android `GeomagneticField` fallback.
  3. **City Gazetteer:** GeoNames `cities15000` (**CC BY 4.0**) trimmed to `(name, countryCode, lat, lon, ianaTz)` for offline selection & reverse-geocoding. Mandatory attribution (`www.geonames.org`, CC BY 4.0 license link, modification note) must ship in `SCR-36` Privacy & About (`attributions.json`).

## ADR-011: NestJS 11 (`^11.2.12`) Pin for `nestjs-zod` & `zod` v4 Compatibility + Direct `pino` Logger
- **Context:** Phase 12 dependency check showed `@nestjs/common` `latest` on npm is `12.6.3`, whereas `nestjs-zod@5.6.0` (supporting `zod ^4.0.0`) enforces peer dependency `"@nestjs/common": "^10.0.0 || ^11.0.0"`.
- **Decision:** Pin NestJS core packages (`@nestjs/common`, `@nestjs/core`, `@nestjs/platform-express`, `@nestjs/testing`) to `^11.2.12` and wrap `pino@10.4.0` directly in a NestJS `LoggerService` + HTTP request-ID middleware (`AppLoggerService`) rather than adding `nestjs-pino`.
- **Consequences:** Full compatibility with `nestjs-zod@5.6.0` and `@niyyahra/validation` (`zod v4`), plus explicit Pino redaction of `authorization`, `cookie`, `email`, `otp`, and `payload` without extra adapter peer conflicts.
- **Local Docker Isolation Note:** Because host environments may run native PostgreSQL services on ports `5432–5434`, `docker-compose.yml` maps PostgreSQL 18 to `${NIYYAHRA_PG_PORT:-15432}:5432` to prevent port collisions while preserving full containerized PostgreSQL 18 + Mailpit verification.

## ADR-012: Native Web IndexedDB, Self-Hosted `@fontsource` Fonts, & Dual-Executor Mobile SQLite FTS5
- **Context:** Phase 13 (`TASK-10`) implemented shared client networking (`@niyyahra/api-client`), `apps/mobile` (`expo-sqlite` + Expo Router), and `apps/web` (Next.js App Router + IndexedDB).
- **Decisions:**
  1. **Web Local Persistence:** Implement `niyyahra_web` (v1) using native browser `IndexedDB` behind typed Promise/transaction helpers (`withIdbTransaction`, `WebPreferencesRepository`, `WebSyncRepository`, `WebContentCacheRepository`) instead of adding an external `Dexie` dependency, and verify schema upgrades/rollbacks with `fake-indexeddb`.
  2. **Web Self-Hosted Fonts:** Bundle `@fontsource/manrope`, `@fontsource/noto-sans-bengali`, `@fontsource/noto-naskh-arabic`, and `@fontsource/amiri` directly instead of runtime/build-time `next/font/google` fetches so `next build` passes deterministically in offline or proxy-restricted environments.
  3. **Mobile SQLite FTS5 & Metro Resolution:** Abstract `SqliteExecutor` (`ExpoSqliteExecutor` for `expo-sqlite` with `enableFTS: true` plugin config in `app.json`; `NodeSqliteExecutor` via Node 26 `node:sqlite` for automated Vitest FTS5 `bm25` tests) and use extensionless relative imports inside `apps/mobile` and `apps/web` so Metro and Turbopack resolve `.ts`/`.tsx` modules alongside TypeScript `moduleResolution: "Bundler"`.

## ADR-013: Isolated Dual-Runner Mobile Testing (`jest-expo` + `vitest`), Native Modal `BottomSheet`, & Bundled `@expo-google-fonts` Assets
- **Context:** Implementing `TASK-11` requires automated React Native component & SVG tests alongside existing Node 26 `node:sqlite` FTS5 database tests, plus Android offline fonts and accessible overlay sheets on React `19.3.1` + React Native `0.88.1` + Expo SDK `58`.
- **Decisions:**
  1. **Dual Test Runners (`apps/mobile`):** Keep `vitest@5.1.2` (`test:db`) exclusively for pure Node `node:sqlite` FTS5, migration, and repository tests, and run `@testing-library/react-native@14.1.1` + `jest-expo@58.0.16` + `jest@30.5.2` + `test-renderer@1.3.2` (`test:ui`) for React Native component, accessibility, SVG, and overlay tests. Rationale: RNTL 14 peers explicitly on `jest >= 29` and native RN flow mocks break cleanly inside `jest-expo` without brittle Vitest transforms.
  2. **`BottomSheet` Implementation (`Modal` + `Animated` + `PanResponder`):** Implement `BottomSheet` behind the approved prop contract using built-in React Native `Modal`, `Animated.Value` (`useNativeDriver: true`, respecting `Reduce Motion`), `PanResponder` drag-to-dismiss handle, `KeyboardAvoidingView`, and `SafeAreaView` rather than adding `@gorhom/bottom-sheet` + `react-native-reanimated` (`4.7.1`) + `react-native-gesture-handler`. Rationale: Satisfies all `COMPONENT-LIBRARY.md` §3.4 interactions, swipe-to-dismiss gestures, zero border/shadow tokens, and hardware-back/modal semantics without introducing C++ worklet rebuild dependencies before complex scroll-sheet screens (`TASK-14`/`TASK-17`); the single-file component implementation stays swappable behind `BottomSheetProps`.
  3. **Offline Mobile Fonts (`@expo-google-fonts/*` + `expo-font`):** Bundle actual `.ttf` files (`Manrope`, `Noto Sans Bengali`, `Noto Naskh Arabic`, `Amiri`) from `@expo-google-fonts/*` (`MIT AND OFL-1.1`) via `Font.loadAsync(NIYYAHRA_MOBILE_FONTS)` in `app/_layout.tsx` rather than falling back to OS fonts or unverified manual font downloads, and preserve notices in `docs/design/FONT-ATTRIBUTIONS.md`.
  4. **SVG & Icons:** Use Expo 58's bundled `react-native-svg@15.16.0` + `lucide-react-native@1.88.0` (Mobile) and `lucide-react@1.88.0` (Web).
