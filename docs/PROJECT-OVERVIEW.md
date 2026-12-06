# NIYYAHRA — Project Overview

**Document ID:** `PROJ-001`  
**Status:** Active (Documentation & Architecture Phase)  
**Last Updated:** 2026-12-06

---

## 1. Repository Inspection Findings (Phase 0)

An inspection of `C:\Sofof_tech_2026\NIYYAHRA` conducted at project inception revealed:

| Artifact / Finding | Observation | Handling Rule |
| :--- | :--- | :--- |
| Git repository | Initialized on branch `main` with **no commits yet**. | Preserve git state; do not create application code unless instructed. |
| Visual Concept Preview 1 | `Niyyahra Complete Islamic App UI Preview-1.png` — Concept board illustrating 36 screens across 8 groups with warm cream/ivory cards, forest green accents, gold highlights, and architectural arch motif. | Preserved untouched as visual inspiration. Design System refines generic motifs (crescent/mosque/Kaaba/repetitive card grids) to align with Premium Editorial principles. |
| Visual Concept Preview 2 | `Niyyahra Islamic App UI Showcase-2.png` — Second concept board introducing an Arabic letter *Nun* (`ن`) emblem, slightly denser screen mockups, Android & Web badges, and explicit Bangla/English language toggle. | Preserved untouched. Used to inform screen density, multilingual emphasis (Arabic/Bangla/English), and refined emblem direction. |
| Application code / package manifests | None present (`package.json`, `tsconfig.json`, `apps/`, `packages/` do not exist yet). | Documentation establishes exact monorepo conventions prior to any code scaffolding. |
| Local environment tooling | Node.js `v26.8.1`, pnpm `12.4.2`, npm `11.10.0`, Python `3.13.17` installed on Windows host. | Noted for future CI/CD and validation scripts; Python 3.13 used during Phase 3 & Phase 9 automated verification. |

---

## 2. Executive Product Summary

**NIYYAHRA** (*"Your faith. Your journey."*) is a premium Islamic lifestyle and personal growth platform built on three balanced pillars:

1. **Practice** — Accurate prayer times, Qibla compass, daily prayer and Qaza tracking, Tasbih counter, daily Amal checklists, and custom routines.
2. **Knowledge** — An Arabic-first, deeply respectful Quran reader with verified translations, Tafsir support, audio recitation, Dua collections, and authentic Hadith libraries.
3. **Growth** — Non-competitive personal insights, Islamic calendar, Ramadan planner, Khatam Quran planner, and transparent Zakat calculator.

Unlike ad-heavy or visually cluttered utility apps, NIYYAHRA adopts a **Premium Editorial** aesthetic in Light mode (`#F5F1E8` warm parchment, `#174B3B` deep botanical green, `#B69A61` antique gold) and a **Modern Dark** aesthetic in Dark mode (`#102E28` deep forest, `#D7BF87` warm gold), prioritizing calm focus, typographic clarity across **Arabic**, **Bangla**, and **English**, and strict worship-data privacy.

---

## 3. Target Platforms & Scope Summary

- **v1.0 Launch Targets:**
  - **Android Application** (React Native + Expo + TypeScript, local-first SQLite, native prayer alarms & magnetometer Qibla).
  - **Responsive Web Application** (Next.js App Router + TypeScript, CSS Modules with shared design tokens, desktop sidebar + editorial canvas, responsive mobile web).
  - **Internal Admin CMS** (Web-based operational portal for managing verified religious texts, translations, audio metadata, and content releases—excluded from the 36 user-facing screens).
- **Future Target (Architecturally Preserved):**
  - **iOS Application** — All domain logic, validation schemas, design tokens, API contracts, and Expo/React Native abstractions must avoid Android-only lock-in.

---

## 4. Screen Inventory Reconciliation

The baseline specification defines **36 user-facing screens** across **8 functional groups**:
- **A. Onboarding & Setup (5):** `SCR-01` Splash, `SCR-02` Welcome, `SCR-03` Language Selection, `SCR-04` Location Setup, `SCR-05` Prayer Preferences
- **B. Home & Dashboard (3):** `SCR-06` Home Dashboard, `SCR-07` Daily Overview, `SCR-08` Notifications Center
- **C. Prayer & Qibla (5):** `SCR-09` Prayer Times, `SCR-10` Prayer Tracker, `SCR-11` Qaza Tracker, `SCR-12` Qibla Compass, `SCR-13` Prayer Settings
- **D. Quran (6):** `SCR-14` Quran Library, `SCR-15` Quran Reader, `SCR-16` Ayah Details, `SCR-17` Quran Audio Player, `SCR-18` Bookmarks & Notes, `SCR-19` Quran Progress
- **E. Amal & Dhikr (4):** `SCR-20` Daily Amal, `SCR-21` Tasbih Counter, `SCR-22` Dhikr Library, `SCR-23` Routine Builder
- **F. Dua & Hadith (4):** `SCR-24` Dua Library, `SCR-25` Dua Details, `SCR-26` Hadith Library, `SCR-27` Hadith Details
- **G. Islamic Planner (4):** `SCR-28` Islamic Calendar, `SCR-29` Ramadan Planner, `SCR-30` Khatam Planner, `SCR-31` Zakat Calculator
- **H. Profile & Settings (5):** `SCR-32` Profile, `SCR-33` Personal Insights, `SCR-34` Settings, `SCR-35` Backup & Sync, `SCR-36` Privacy & About

**Reconciliation Notes:**
- All 36 screens are preserved 1:1 with explicit justification for how secondary flows (e.g., Sign-In / Account Creation modal/sheet, Legal terms view, Tafsir selector drawer) compose cleanly without inflating or breaking the 36-screen inventory.
- On **Desktop Web**, several paired list/detail or player screens (e.g., `SCR-15` Quran Reader + `SCR-16` Ayah Details; `SCR-14` Library + `SCR-17` Persistent Audio Bar) adapt into master-detail or split-pane views while still maintaining distinct, directly addressable routes (`/quran/[surah]`, `/quran/[surah]/[ayah]`, etc.).

---

## 5. Key Documented Assumptions & Open Human Decisions

The following items cannot be finalized autonomously and are explicitly flagged for human review:

| ID | Category | Assumption / Pending Decision | Impact | Status |
| :--- | :--- | :--- | :--- | :--- |
| `DEC-001` | Religious Content | Quran Arabic script (e.g., Tanzil Uthmani / King Fahd Complex), English & Bangla translations (e.g., Sahih International / Clear Quran, Muhiuddin Khan / Bayaan Foundation), Hadith collections (Sunnah.com / verified open corpora), and Tafsir sources require explicit licensing verification and qualified Islamic scholar review. | Launch blocker for religious accuracy | `REQUIRES HUMAN REVIEW` |
| `DEC-002` | Audio Licensing | Quran reciter audio streams (e.g., Mishary Alafasy, Abdul Basit, Husary) require verified redistribution/streaming rights or licensed CDN agreements. | Launch blocker for `SCR-17` | `REQUIRES HUMAN REVIEW` |
| `DEC-003` | Brand & Logo | Final vector logo mark (e.g., refined calligraphic *Nun* / geometric editorial monogram vs. architectural arch in Preview-1) requires designer & founder approval. | Visual asset finalization | `REQUIRES HUMAN REVIEW` |
| `DEC-004` | Monetization | Proposed freemium model (all core worship & Quran reading 100% free forever; optional Patron/Plus tier for advanced cloud audio packs, multi-device sync history, and deep planners) is a proposal only. | Billing integration & release scope | `REQUIRES HUMAN REVIEW` |
| `DEC-005` | Legal & Jurisdiction | Operating entity, GDPR/data residency region, and formal Privacy Policy / Terms of Service legal counsel review are external dependencies. | Store submission (`SCR-36`) | `BLOCKED (EXTERNAL)` |
| `DEC-006` | Zakat Nisab Feeds | Live gold/silver metal price API provider for Zakat Nisab calculation needs commercial API key selection (manual entry fallback is included in v1.0). | `SCR-31` auto-rates | `REQUIRES HUMAN REVIEW` |
| `DEC-007` | Developer Stack Baseline | Stack selects **Expo (RN) + Next.js + NestJS + PostgreSQL + SQLite + Zod + Drizzle ORM** aligned with the team's TypeScript/Next.js strengths while keeping backend maintainable. | Engineering kickoff | `PROPOSED / READY FOR SIGN-OFF` |
