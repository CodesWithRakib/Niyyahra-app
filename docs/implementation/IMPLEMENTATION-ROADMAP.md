# NIYYAHRA — Implementation Roadmap

**Document ID:** `IMPL-001`  
**Related:** [DEVELOPMENT-PHASES.md](./DEVELOPMENT-PHASES.md), [TASK-BREAKDOWN.md](./TASK-BREAKDOWN.md)

---

## Sequenced Delivery Milestones (Foundation -> v1.0 Launch)

```mermaid
flowchart LR
    M1["Milestone 1\nMonorepo, Tokens & Shared Domain"] --> M2["Milestone 2\nBackend Core, Schema & Admin CMS"]
    M1 --> M3["Milestone 3\nLocal Persistence & Onboarding Shell"]
    M2 --> M4["Milestone 4\nCore Practice: Prayer, Qibla & Amal"]
    M3 --> M4
    M3 --> M5["Milestone 5\nKnowledge: Quran, Audio, Dua & Hadith"]
    M2 --> M5
    M4 --> M6["Milestone 6\nPlanners, Insights, Auth & Sync"]
    M5 --> M6
    M6 --> M7["Milestone 7\nHardening, Device QA & v1.0 Launch"]
```

---

## Milestone Objectives

| Milestone | Scope Summary | Exit Gate |
| :--- | :--- | :--- |
| **M1 — Foundation & Shared Core** | `pnpm` + Turborepo setup, `@niyyahra/tokens` build pipeline, `@niyyahra/domain` (Prayer/Qibla/Hijri/Zakat/Khatam), `@niyyahra/validation` (Zod), `@niyyahra/i18n` (`en`/`bn`/`ar`). | All domain unit tests green in Vitest; tokens generate valid CSS + RN TS. |
| **M2 — Backend & Admin CMS** | NestJS Modular Monolith (`AuthModule`, `SyncModule`, `ContentModule`, `CmsModule`), PostgreSQL Drizzle migrations, Admin CMS editorial workflow & CDN pack publisher. | API integration tests pass; verified starter content pack publishes cleanly to staging CDN. |
| **M3 — App Shells & Onboarding** | Expo RN Android shell + Next.js App Router Web shell, local DB (`expo-sqlite` + IndexedDB), Component Library primitives, `SCR-01`..`SCR-08`, `SCR-32`, `SCR-34`, `SCR-36`. | Cold start `<= 2.0s` offline; onboarding flows end-to-end on Android & Web; RTL switching verified. |
| **M4 — Practice Pillar** | `SCR-09`..`SCR-13` (Prayer Times, Tracker, Qaza, Qibla Compass, Settings + Android Alarms) and `SCR-20`..`SCR-23` (Daily Amal, Tasbih, Dhikr Library, Routine Builder). | Exact Android alarms fire in Doze mode; Qibla tilt/declination works; Tasbih persistence verified. |
| **M5 — Knowledge Pillar** | `SCR-14`..`SCR-19` (Quran Library, Reader, Ayah Details/Tafsir, Audio Player, Bookmarks/Notes, Progress) and `SCR-24`..`SCR-27` (Dua & Hadith). | 60 FPS Quran scroll; Surah 9 check; background Android audio + offline Surah download verified. |
| **M6 — Growth, Sync & Insights** | `SCR-28`..`SCR-31` (Calendar, Ramadan, Khatam, Zakat), `SCR-33` (Personal Insights), `SCR-35` (Opt-in Auth & Bidirectional Sync + JSON Export). | Offline sync conflict chaos tests pass; Zakat decimal accuracy verified; Google Play account delete verified. |
| **M7 — Hardening & Launch** | Full Playwright + Maestro + Physical Android QA, Accessibility & Security audits, Scholarly Content Sign-off (`DEC-001`..`DEC-006`), Play Store + Web production rollout. | `RELEASE-CHECKLIST.md` 100% signed. |
