# NIYYAHRA — Phase 10 Decision Register (`DEC-001` – `DEC-007`)

**Document ID:** `P10-003`  
**Review Date:** 2026-12-06  
**Purpose:** Formal classification of all open decisions, separating engineering-safe prerequisites from external/stakeholder blockers.

---

## Decision Classification Matrix

| ID | Decision Topic | Classification | Why / Impact on Engineering | Action Needed & Owner |
| :--- | :--- | :--- | :--- | :--- |
| **`DEC-001`** | Religious Content Corpora & Scholarly Review (Quran Arabic, Bangla/English translations, Tafsir, Duas, Hadith) | **Requires external provider or licensing** *(+ Scholarly Sign-Off)* | Engineering (`TASK-08`, `TASK-14`, `TASK-17`) can build CMS pipelines and UI against local structural fixtures, **but v1.0 launch is strictly blocked** until texts are licensed and scholar-approved (`QA-006`). | Founder / Content Lead to select & license corpora and assign `SCHOLAR_REVIEWER`. |
| **`DEC-002`** | Quran Audio Reciter Licensing & CDN Delivery (`SCR-17`) | **Requires external provider or licensing** | Audio player (`TASK-15`) can be built using sample test audio, **but production streaming/offline packs are blocked** until reciter redistribution rights and CDN bucket are secured. | Founder / Licensing Lead to confirm reciters & CDN source. |
| **`DEC-003`** | Final Vector Brand Mark / Logo (`SCR-01`, `SCR-02`, App Icon, Web Header) | **Requires stakeholder approval** | Early app scaffolding (`TASK-10`, `TASK-12`) can use a temporary clean typographic/monogram SVG placeholder; final Play Store icon & splash assets require founder approval before `TASK-21`. | Founder / Designer to approve final SVG logo mark. |
| **`DEC-004`** | Commercial Monetization Model & Timing (`MONETIZATION-STRATEGY.md`) | **APPROVED (FREE-FIRST v1.0)** | v1.0 launches 100% free for all core Islamic functionality (Quran, Prayer, Dua, basic Dhikr); zero subscription billing code in v1.0; extensible `entitlements` boundary preserved for future releases. | Billing deferred until separately approved release. |
| **`DEC-005`** | Legal Entity, Jurisdiction, Privacy Policy, Terms & Play Store Data Safety (`SCR-36`) | **Requires external provider or licensing** *(Legal Counsel)* | Does not block `TASK-01`..`TASK-20` engineering, **but blocks Play Store submission and public launch (`TASK-22`)**. | Founder + Legal Counsel to finalize entity, GDPR region, Privacy Policy, and Terms. |
| **`DEC-006`** | Zakat Calculator Live Gold/Silver Nisab API (`SCR-31`) | **Can be deferred without blocking MVP development** | `SCR-31` works 100% offline with manual per-gram market price entry. Optional live spot-rate feed can be added anytime in `TASK-18` or `v1.1`. | Founder to confirm manual-only v1.0 or supply spot-price API provider key. |
| **`DEC-007`** | Technical Stack Baseline (Expo RN + Next.js + NestJS + PostgreSQL + SQLite + Drizzle + Zod) | **APPROVED** | Authorized for Phase 11 engineering (`TASK-01`..`TASK-05` active). Package compatibility exceptions documented in `ADR-009` and `ADR-010`. | Engineering authorized (`TASK-01`..`TASK-05`). |

---

## Summary: What Blocks Engineering Start vs. What Blocks Launch?
- **Blocks Phase 11 Engineering Start (`TASK-01`..`TASK-05`):** Only your green-light on `DEC-007` (and confirming `TASK-04` calculation library preference if you have one).
- **Does NOT Block Initial Engineering (`TASK-01`..`TASK-20`):** `DEC-001`, `DEC-002`, `DEC-003`, `DEC-004`, `DEC-005`, `DEC-006` — engineering can proceed cleanly with mock/fixture packs, placeholder monogram SVG, and manual Zakat rates while licensing and legal work run in parallel.
- **Hard Launch Blockers (`TASK-22`):** `DEC-001`, `DEC-002`, `DEC-003`, `DEC-005` MUST be resolved before public release.
