# NIYYAHRA — Feature & Engineering Dependencies

**Document ID:** `IMPL-003`  
**Related:** [TASK-BREAKDOWN.md](./TASK-BREAKDOWN.md)

---

## Dependency Graph (DAG — Zero Circular Dependencies)

```mermaid
flowchart TD
    T01["TASK-01 Monorepo & CI"] --> T02["TASK-02 Token Generator"]
    T01 --> T03["TASK-03 Validation Schemas (Zod)"]
    T01 --> T04["TASK-04 Domain Engines"]
    T01 --> T05["TASK-05 i18n Bundles"]

    T03 --> T06["TASK-06 NestJS & Postgres Drizzle"]
    T06 --> T07["TASK-07 Auth Module"]
    T06 --> T08["TASK-08 Admin CMS & CDN Bundles"]
    T03 --> T09["TASK-09 Sync Module"]
    T07 --> T09

    T02 & T04 & T05 --> T10["TASK-10 Mobile & Web App Shells + Local DB"]
    T02 & T05 --> T11["TASK-11 Core UI Component Library"]
    T10 & T11 --> T12["TASK-12 Onboarding & Home (SCR-01..08)"]

    T12 --> T13["TASK-13 Prayer & Qibla (SCR-09..13)"]
    T12 --> T14["TASK-14 Quran Reader & Notes (SCR-14..16,18,19)"]
    T08 --> T14
    T14 --> T15["TASK-15 Quran Audio Player (SCR-17)"]
    T12 --> T16["TASK-16 Amal, Tasbih & Routines (SCR-20..23)"]
    T08 & T11 --> T17["TASK-17 Dua & Hadith (SCR-24..27)"]
    T13 & T14 --> T18["TASK-18 Islamic Planners & Zakat (SCR-28..31)"]

    T13 & T14 & T16 & T18 --> T19["TASK-19 Profile & Insights (SCR-32..34,36)"]
    T09 & T19 --> T20["TASK-20 Backup & Bidirectional Sync (SCR-35)"]

    T15 & T17 & T20 --> T21["TASK-21 E2E, Device & Security QA"]
    T08 & T21 --> T22["TASK-22 Content Sign-off & Launch"]
```

---

## Critical Path Analysis
The longest sequential engineering chain governing v1.0 delivery is:
`TASK-01 (Monorepo) -> TASK-04 (Domain Engines) -> TASK-10 (App Shells & Local DB) -> TASK-12 (Onboarding & Home) -> TASK-14 (Quran Reader) -> TASK-15 (Audio Player) -> TASK-20 (Sync Integration) -> TASK-21 (E2E & Physical QA) -> TASK-22 (Launch)`.

Meanwhile, `TASK-06..08` (Backend + Admin CMS + Content Verification `DEC-001`) run **in parallel** with `TASK-10..13` so scholarly content review never waits until the end of UI engineering!
