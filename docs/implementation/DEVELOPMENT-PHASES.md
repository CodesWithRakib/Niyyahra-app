# NIYYAHRA — Development Phases & Exit Criteria

**Document ID:** `IMPL-002`  
**Related:** [IMPLEMENTATION-ROADMAP.md](./IMPLEMENTATION-ROADMAP.md), [DEFINITION-OF-DONE.md](./DEFINITION-OF-DONE.md)

---

## Phase A: Shared Core & Design System Code (`M1`)
- Establish `apps/*` and `packages/*` workspace build graph (`Turborepo`).
- Build deterministic pure TypeScript engines in `@niyyahra/domain` first—because every client screen and backend sync validator depends on them.
- **Exit Criteria:** `100%` pass on domain astronomical, Zakat, Hijri, and interval-merge unit test suites.

## Phase B: Backend, Database & Admin CMS (`M2`)
- Stand up NestJS + PostgreSQL + Drizzle ORM + Zod validation pipe.
- Implement `CmsModule` & `/admin` portal early so human scholarly reviewers (`DEC-001`) can import, inspect, and approve Quran/Dua/Hadith datasets in parallel with mobile/web UI engineering!
- **Exit Criteria:** Staging API live with `/health/ready`, RBAC-protected `/admin`, and signed starter content bundle on staging CDN.

## Phase C: Client Foundations & Navigation Shells (`M3`)
- Implement UI Component Library (`Button`, `Input`, `BottomSheet`/`ModalDialog`, `ArabicScriptureBlock`, `BottomTabBar`, `EditorialSidebar`).
- Wire `expo-sqlite` (with pre-seeded FTS5 DB) and Web `IndexedDB` persistence adapters behind unified repository interfaces.
- Build Onboarding (`SCR-01`..`SCR-05`), Home (`SCR-06`..`SCR-08`), Profile (`SCR-32`), Settings (`SCR-34`), and Privacy (`SCR-36`).
- **Exit Criteria:** Navigation across shells, Light/Dark themes, and `en`/`bn`/`ar` RTL switching works cleanly offline.

## Phase D: Core Worship & Knowledge Verticals (`M4` + `M5`)
- Develop Practice (`Prayer & Qibla` + `Amal & Tasbih`) and Knowledge (`Quran`, `Audio`, `Dua`, `Hadith`) in parallel streams once Phase C shell is stable.
- Prioritize physical Android hardware testing early for `AlarmManager` prayer alarms, magnetometer Qibla, and background audio service.
- **Exit Criteria:** All 20 screens across Practice and Knowledge pass component, offline, and RTL verification.

## Phase E: Planners, Sync & Insights (`M6`)
- Build Islamic Calendar, Ramadan, Khatam, and Zakat Calculator (`SCR-28`..`SCR-31`), Personal Insights (`SCR-33`), and full bidirectional Cloud Sync + JSON Export (`SCR-35`).
- **Exit Criteria:** Guest-to-Authenticated merge and offline conflict tests pass on Android + Web simultaneously.

## Phase F: QA Hardening, Content Sign-Off & Launch (`M7`)
- Execute full `TESTING-STRATEGY.md` suite, physical Android device matrix, accessibility audit, security audit, and `CONTENT-VERIFICATION-CHECKLIST.md`.
- **Exit Criteria:** Zero P0/P1 open defects; `RELEASE-CHECKLIST.md` approved.
