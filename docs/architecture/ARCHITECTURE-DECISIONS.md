# NIYYAHRA — Architecture Decision Records (ADRs)

**Document ID:** `ARCH-002`  
**Status:** Proposed Technical Baseline (`DEC-007`)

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
