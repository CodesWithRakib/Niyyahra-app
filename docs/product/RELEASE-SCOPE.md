# NIYYAHRA — Release Scope & Phasing

**Document ID:** `PROD-010`  
**Related:** [FEATURE-INVENTORY.md](./FEATURE-INVENTORY.md), [IMPLEMENTATION-ROADMAP.md](../implementation/IMPLEMENTATION-ROADMAP.md)

---

## 1. Release Matrix Overview

| Release | Target Platforms | Primary Theme |
| :--- | :--- | :--- |
| **v1.0 (MVP Launch)** | Android + Responsive Web + Internal Admin CMS | Complete 36-screen core experience, offline-first practice & Quran, verified core content, opt-in cloud sync. |
| **v1.1 (Post-Launch Polish)** | Android + Responsive Web + Admin CMS | Word-by-word Quran audio highlighting, expanded Tafsir packs, commercial Plus tier (pending `DEC-004`), advanced widgets. |
| **v2.0 (Ecosystem Expansion)** | iOS + Android + Web | Native iOS App Store release (Live Activities/widgets, Apple Sign-In), tablet multi-pane enhancements. |

---

## 2. MVP (v1.0) Strictly Included vs. Explicitly Excluded

### Included in v1.0
- All **36 user-facing screens** (`SCR-01` through `SCR-36`) implemented for Android (Expo RN) and Responsive Web (Next.js).
- Trilingual support: **English, Bangla, Arabic** (including full RTL layout switching).
- Light (**Premium Editorial**) and Dark (**Modern Dark**) themes.
- Offline astronomical prayer times, Qibla compass (Android magnetometer + Web fallback bearing), Android exact prayer alarms.
- Quran Reader (`SCR-15`) with Uthmani Arabic, 1 verified Bangla + 1 verified English translation bundled/downloadable offline, Surah-level audio player (`SCR-17`), bookmarks/notes (`SCR-18`).
- Daily Amal (`SCR-20`), Tasbih (`SCR-21`), Dhikr Library (`SCR-22`), Routine Builder (`SCR-23`).
- Curated Dua (`SCR-24/25`) & Hadith (`SCR-26/27`) starter corpora verified via Admin CMS.
- Islamic Calendar (`SCR-28`), Ramadan Planner (`SCR-29`), Khatam Planner (`SCR-30`), Zakat Calculator (`SCR-31` with manual metal price input + optional rate API).
- Guest-first local SQLite persistence + Opt-in Account Auth & Cloud Sync (`SCR-35`).
- Internal Admin CMS (`CMS-01` through `CMS-07`) for content ingestion, scholarly approval, and bundle publishing.

### Explicitly Deferred Beyond v1.0 (Preventing Scope Creep)
- **Word-by-word Ayah audio synchronization & Tajweed color coding** -> Deferred to `v1.1` (requires timestamped reciter manifests and verified Tajweed rule engine).
- **Android Home Screen Widgets & Lock Screen Live Prayer Bar** -> Deferred to `v1.1` so core app stability ships faster.
- **iOS Native Build & App Store Distribution** -> Deferred to `v2.0` (while enforcing zero Android-only domain coupling in v1.0).
- **Billing / Subscriptions (NIYYAHRA Plus)** -> Deferred to `v1.1` unless `DEC-004` mandates v1.0 monetization.
- **Community / Family Shared Khatam Circles** -> Deferred to `v2.0+` (must preserve strict non-competitive privacy principles if ever introduced).
- **AI Chat / Automated Q&A** -> Permanently excluded from religious rulings; not planned.
