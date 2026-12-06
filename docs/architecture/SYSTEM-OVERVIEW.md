# NIYYAHRA — System Overview

**Document ID:** `ARCH-001`  
**Related:** [ARCHITECTURE-DECISIONS.md](./ARCHITECTURE-DECISIONS.md), [MONOREPO-STRUCTURE.md](./MONOREPO-STRUCTURE.md)

---

## 1. Architectural Philosophy
NIYYAHRA is designed as a **local-first, modular-monolith TypeScript system**:
- **Zero-Premature-Microservices:** A single cohesive **NestJS Modular Monolith** handles authentication, sync, user backup, and Admin CMS APIs against a single **PostgreSQL** database.
- **Shared Pure Domain Core (`@niyyahra/domain`):** Prayer astronomical math, Qibla bearing math, Hijri calendar conversion, Khatam pacing, Zakat arithmetic, and sync conflict helpers are written once in pure TypeScript and shared across Android, Web, and Backend.
- **Guest-First Local Execution:** Mobile (`expo-sqlite`) and Web (IndexedDB/Wasm SQLite or structured local persistence + service worker cache) execute all daily worship features locally without requiring an account or live API connection.
- **Future iOS Compatibility:** All mobile code targets Expo SDK + React Native cross-platform abstractions; Android-specific hardware bridges (exact prayer alarms, notification channels) sit behind clean platform adapter interfaces.

---

## 2. High-Level System Architecture

```mermaid
flowchart TB
    subgraph Clients["Client Applications"]
        MOB["Android App (Expo / RN)\n+ Local SQLite + SecureStore\n+ AlarmManager / Magnetometer"]
        WEB["Responsive Web (Next.js App Router)\n+ IndexedDB/SQLite Cache + CSS Modules"]
        CMS["Internal Admin CMS (Next.js Route Group)\n+ Scholarly Review & Pack Publisher"]
    end

    subgraph Edge["Edge & Static Content Delivery"]
        CDN["Object Storage + CDN (Cloudflare R2 / S3)\nAudio MP3s, Versioned Quran/Dua/Hadith Packs"]
    end

    subgraph Backend["Backend Modular Monolith (NestJS + REST)"]
        API["REST API (/api/v1)\nZod Validation + JWT Auth + RBAC"]
        MOD_AUTH["Auth & Account Module"]
        MOD_SYNC["Delta Sync & Conflict Module"]
        MOD_CMS["Content & Publishing Module"]
        MOD_OBS["Health, Audit & Observability"]
    end

    subgraph Data["Persistent Storage"]
        PG[("PostgreSQL 18\nUser Backup + Sync Events + CMS Drafts/Releases")]
        REDIS[("Optional Cache / Rate-Limit Store\n(Upstash / Redis when scaling)")]
    end

    MOB <-->|HTTPS REST + Delta Sync| API
    WEB <-->|HTTPS REST + Cookie/JWT| API
    CMS <-->|HTTPS REST + Admin RBAC| API
    MOB -->|Streaming / Offline Pack Download| CDN
    WEB -->|Streaming / Bundle Fetch| CDN
    API --> MOD_AUTH & MOD_SYNC & MOD_CMS & MOD_OBS
    MOD_AUTH & MOD_SYNC & MOD_CMS --> PG
    MOD_CMS -->|Publish Signed Bundles| CDN
    API -.-> REDIS
```

---

## 3. Core Architectural Boundaries & Data Ownership

| Responsibility | Owner | Rationale |
| :--- | :--- | :--- |
| Prayer Times, Hijri Dates, Qibla Bearing, Zakat Math | `@niyyahra/domain` (Client + Server shared TS) | Guarantees identical results offline on Android & Web with zero API latency. |
| Worship Logs (Prayers, Qaza, Notes, Bookmarks, Amal, Tasbih) | Client Local DB (`owner` during Guest), optionally replicated to PostgreSQL on opt-in Sync | User retains full ownership offline; server acts purely as encrypted-at-rest sync/backup replica. |
| Verified Religious Content (Quran, Translations, Tafsir, Duas, Hadith, Reciter Manifests) | Admin CMS -> PostgreSQL -> Signed Immutable JSON/SQLite Bundles on CDN | Separates human-reviewed authoritative religious data from user-generated data completely. |
| Audio Files (MP3/OPUS) | Object Storage + CDN | Keeps NestJS API stateless and light; clients stream or download directly from CDN edge. |
