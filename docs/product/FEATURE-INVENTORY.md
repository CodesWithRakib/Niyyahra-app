# NIYYAHRA — Complete Feature Inventory

**Document ID:** `PROD-005`  
**Related:** [FUNCTIONAL-REQUIREMENTS.md](./FUNCTIONAL-REQUIREMENTS.md), [RELEASE-SCOPE.md](./RELEASE-SCOPE.md)

---

## 1. User-Facing Features (Mapped to the 36 Screens)

| Feature ID | Feature Name | Pillar | Primary Screen(s) | Release Tier |
| :--- | :--- | :--- | :--- | :--- |
| `FEAT-01` | Branded Cold-Start Launch & Local Hydration | Foundation | `SCR-01` | MVP (v1.0) |
| `FEAT-02` | Editorial Welcome & Guest-First Onboarding | Foundation | `SCR-02` | MVP (v1.0) |
| `FEAT-03` | Trilingual Interface Selection (Bangla, English, Arabic) | Foundation | `SCR-03`, `SCR-34` | MVP (v1.0) |
| `FEAT-04` | GPS & Offline Gazetteer Manual Location Setup | Practice | `SCR-04`, `SCR-13` | MVP (v1.0) |
| `FEAT-05` | Prayer Calculation Method, Madhhab & Notification Setup | Practice | `SCR-05`, `SCR-13` | MVP (v1.0) |
| `FEAT-06` | Editorial Home Dashboard (Next Prayer, Daily Reflection, Quick Entry) | All | `SCR-06` | MVP (v1.0) |
| `FEAT-07` | Daily Worship Completion Overview | Growth | `SCR-07` | MVP (v1.0) |
| `FEAT-08` | In-App Notifications & Reminder Inbox | Practice | `SCR-08` | MVP (v1.0) |
| `FEAT-09` | Daily & Monthly Prayer Times Schedule + Countdown | Practice | `SCR-09` | MVP (v1.0) |
| `FEAT-10` | Exact Android Prayer Alarms & Adhan Audio Triggers | Practice | `SCR-09`, `SCR-13` | MVP (v1.0 Android) |
| `FEAT-11` | Daily 5-Prayer Completion Tracker (On Time / Late / Missed) | Practice | `SCR-10` | MVP (v1.0) |
| `FEAT-12` | Private Qaza (Missed Prayer) Ledger & Decrement History | Practice | `SCR-11` | MVP (v1.0) |
| `FEAT-13` | Magnetometer Qibla Compass + True North / Fallback Bearing | Practice | `SCR-12` | MVP (v1.0) |
| `FEAT-14` | Quran Surah / Juz / Page Directory & Instant Search | Knowledge | `SCR-14` | MVP (v1.0) |
| `FEAT-15` | Arabic-First Quran Reader (Uthmani Script, Translations, Typography Controls) | Knowledge | `SCR-15` | MVP (v1.0) |
| `FEAT-16` | Ayah Deep-Dive (Translation, Verified Tafsir, Reference, Copy/Share) | Knowledge | `SCR-16` | MVP (v1.0) |
| `FEAT-17` | Quran Audio Player (Reciter Selection, Loop/Range, Offline Downloads) | Knowledge | `SCR-17` | MVP (v1.0) |
| `FEAT-18` | Quran Bookmarks, Color Tags & Personal Ayah Notes | Knowledge | `SCR-18`, `SCR-15`, `SCR-16` | MVP (v1.0) |
| `FEAT-19` | Surah/Juz Reading Progress & History | Growth | `SCR-19` | MVP (v1.0) |
| `FEAT-20` | Daily Amal Checklist (Morning, Evening, After Salah, Custom) | Practice | `SCR-20` | MVP (v1.0) |
| `FEAT-21` | Tactile Tasbih Counter (Haptics, Custom Target, Safe Reset) | Practice | `SCR-21` | MVP (v1.0) |
| `FEAT-22` | Curated Dhikr Library with Virtue & Source References | Knowledge | `SCR-22` | MVP (v1.0) |
| `FEAT-23` | Custom Routine Builder (Time/Prayer Triggers & Item Sequencing) | Growth | `SCR-23` | MVP (v1.0) |
| `FEAT-24` | Categorized & Searchable Dua Library | Knowledge | `SCR-24` | MVP (v1.0) |
| `FEAT-25` | Dua Detail View (Arabic, Transliteration, Translation, Reference, Audio) | Knowledge | `SCR-25` | MVP (v1.0) |
| `FEAT-26` | Verified Hadith Library & Topic Browser | Knowledge | `SCR-26` | MVP (v1.0) |
| `FEAT-27` | Hadith Detail View (Arabic, Translation, Collection & Grading) | Knowledge | `SCR-27` | MVP (v1.0) |
| `FEAT-28` | Hijri & Gregorian Islamic Calendar + Significant Dates | Growth | `SCR-28` | MVP (v1.0) |
| `FEAT-29` | Ramadan Planner (Fasting Log, Suhoor/Iftar, Daily Goals) | Growth | `SCR-29` | MVP (v1.0) |
| `FEAT-30` | Quran Khatam Planner (Target Date, Daily Pace, Auto-Progress) | Growth | `SCR-30` | MVP (v1.0) |
| `FEAT-31` | Transparent Zakat Calculator (Gold/Silver Nisab, Asset Breakdown) | Growth | `SCR-31` | MVP (v1.0) |
| `FEAT-32` | User Profile & Guest/Authenticated Identity Hub | Foundation | `SCR-32` | MVP (v1.0) |
| `FEAT-33` | Personal Growth Insights (Non-Competitive Monthly/Yearly Trends) | Growth | `SCR-33` | MVP (v1.0) |
| `FEAT-34` | Global App Settings (Theme, Language, Text Scale, Haptics, Audio Storage) | Foundation | `SCR-34` | MVP (v1.0) |
| `FEAT-35` | Opt-In Cloud Backup, Cross-Device Sync & JSON Data Export | Foundation | `SCR-35` | MVP (v1.0) |
| `FEAT-36` | Privacy Controls, Account Deletion, Sources & About | Foundation | `SCR-36` | MVP (v1.0) |

---

## 2. Internal Admin CMS Features (Separate Operational Web Portal)

> [!NOTE]
> The Admin CMS is excluded from the 36 user-facing screens and restricted strictly to authenticated internal staff (`ADMIN`, `SCHOLAR_REVIEWER`, `CONTENT_EDITOR`).

| Feature ID | CMS Capability | Purpose | Release Tier |
| :--- | :--- | :--- | :--- |
| `CMS-01` | RBAC & Audit-Logged Admin Login | Enforces role separation between editors, scholarly reviewers, and publishers. | MVP (v1.0) |
| `CMS-02` | Quran Translation & Tafsir Pack Manager | Upload, validate verse counts (6,236 Ayahs), and attach license/source metadata. | MVP (v1.0) |
| `CMS-03` | Dua & Dhikr Editorial Workflow | Create/edit Arabic, Bangla, English, transliteration, audio URL, and citation fields with draft -> review -> published states. | MVP (v1.0) |
| `CMS-04` | Hadith Collection & Grading Registry | Manage verified Hadith entries, narrator chains/references, and scholar-reviewed gradings. | MVP (v1.0) |
| `CMS-05` | Reciter & Audio Manifest Manager | Register reciters, bitrate/format metadata, CDN checksums, and Surah-level availability. | MVP (v1.0) |
| `CMS-06` | Content Bundle Versioning & Release Publisher | Publish immutable content pack versions (`manifest.json`) for delta client sync and offline bundles. | MVP (v1.0) |
| `CMS-07` | Daily Reflection & Editorial Curated Prompts | Schedule curated Quran/Hadith daily highlights for `SCR-06` without algorithmic hallucinations. | MVP (v1.0) |
| `CMS-08` | Hijri Calendar Adjustment Overrides | Apply regional moon-sighting offset advisories where supported. | v1.1 |
