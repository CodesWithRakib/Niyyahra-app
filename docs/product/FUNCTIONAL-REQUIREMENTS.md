# NIYYAHRA — Functional Requirements

**Document ID:** `PROD-006`  
**Related:** [FEATURE-INVENTORY.md](./FEATURE-INVENTORY.md), [API-DESIGN.md](../architecture/API-DESIGN.md)

---

## 1. Onboarding, Locale & Location (`FR-ONB`)
- **FR-ONB-01:** The app shall support selecting `bn` (Bangla), `en` (English), or `ar` (Arabic) during onboarding (`SCR-03`) and changing it anytime in Settings (`SCR-34`) without losing user data.
- **FR-ONB-02:** Location setup (`SCR-04`) shall offer both OS GPS detection and manual city search backed by an offline bundled city/coordinates dataset (minimum 10,000 global cities with timezones).
- **FR-ONB-03:** Users shall be able to complete onboarding and access all core features without creating an account or granting GPS permissions.
- **FR-ONB-04:** Prayer preferences (`SCR-05`) shall configure Calculation Method (MWL, ISNA, Egyptian, Umm al-Qura, Karachi, Tehran, Singapore, custom angles), Madhhab/Asr method (Standard Shafi/Maliki/Hanbali vs. Hanafi), and High-Latitude adjustment rule.

## 2. Prayer Times, Tracking & Qibla (`FR-PRY`)
- **FR-PRY-01:** Prayer times (`SCR-09`) shall be computed locally and deterministically using astronomical equations (e.g., `adhan` calculation library in `@niyyahra/domain`) so schedules work 100% offline.
- **FR-PRY-02:** The home screen (`SCR-06`) and prayer screen (`SCR-09`) shall display a live countdown to the next obligatory prayer plus Sunrise (*Shuruq*) and optional Tahajjud/Imsak markers.
- **FR-PRY-03:** Android shall schedule local prayer notifications and Adhan/chime triggers (`SCR-13`) using exact/alarm scheduling with per-prayer toggles and pre-prayer offset minutes (0–60 min).
- **FR-PRY-04:** Prayer Tracker (`SCR-10`) shall allow logging each of the 5 daily prayers as `Unlogged`, `On Time`, `Late`, `Missed`, or `Exempt` (optional private status) for any date within a 5-year window.
- **FR-PRY-05:** Marking a prayer `Missed` shall offer a single-tap option to increment Qaza Tracker (`SCR-11`), and Qaza Tracker shall support bulk initial setup (years/counts) and prayer-by-prayer decrement with timestamped audit history.
- **FR-PRY-06:** Qibla Compass (`SCR-12`) shall compute the great-circle bearing from the user's coordinates to the Kaaba (`21.4225° N, 39.8262° E`), read device magnetometer/orientation sensors on Android, display calibration guidance when magnetic accuracy is low, and provide a static map/bearing indicator fallback on Desktop Web or sensorless devices.

## 3. Quran Reading, Audio & Notes (`FR-QRN`)
- **FR-QRN-01:** Quran Library (`SCR-14`) shall index all 114 Surahs, 30 Juz, and 604 Mushaf pages with Arabic, transliterated, English, and Bangla search.
- **FR-QRN-02:** Quran Reader (`SCR-15`) shall render Arabic Uthmani text cleanly at adjustable scale (`18sp–40sp`), alongside zero, one, or two selected translations, plus optional word-spacing/Tajweed/page-break indicators where supported by the verified text pack.
- **FR-QRN-03:** Tapping an Ayah shall open Ayah Details (`SCR-16`) displaying full translations, attributed Tafsir (when downloaded/online), copy/share actions (always preserving `Surah Name, Surah:Ayah` citation), bookmark toggle, and personal note editor.
- **FR-QRN-04:** Quran Audio Player (`SCR-17`) shall support continuous Surah playback, Ayah-by-Ayah highlight synchronization (when timing metadata exists), A–B repeat loops for memorization, playback speed (`0.75x–1.5x`), background playback with Android media notification controls, and per-Surah offline audio download management.
- **FR-QRN-05:** Bookmarks & Notes (`SCR-18`) shall organize pinned reading positions, color-categorized bookmarks, and searchable private notes.
- **FR-QRN-06:** Quran Progress (`SCR-19`) shall automatically track read Ayahs/Surahs based on reading sessions and manual mark-as-read actions, feeding directly into Khatam Planner (`SCR-30`).

## 4. Amal, Tasbih & Routines (`FR-AML`)
- **FR-AML-01:** Daily Amal (`SCR-20`) shall display time-contextual worship checklists (*Morning*, *Evening*, *After Salah*, *All Day*) with check/uncheck persistence.
- **FR-AML-02:** Tasbih Counter (`SCR-21`) shall support incrementing via tap area (or volume/spacebar where configured), selectable Dhikr phrase, customizable target (`33`, `99`, `100`, or custom integer `1–9999`), round completion feedback, and a **guarded reset** requiring confirmation so counts are never lost accidentally.
- **FR-AML-03:** Dhikr Library (`SCR-22`) shall list curated Adhkar with Arabic text, translation, recommended count, and source citation, allowing one-tap launch into `SCR-21`.
- **FR-AML-04:** Routine Builder (`SCR-23`) shall allow creating, reordering, editing, and archiving custom routines attached to prayer windows or times of day.

## 5. Dua & Hadith (`FR-DUA`)
- **FR-DUA-01:** Dua Library (`SCR-24`) and Hadith Library (`SCR-26`) shall support category filtering, topic browsing, and full-text search across Arabic, Bangla, and English.
- **FR-DUA-02:** Dua Details (`SCR-25`) and Hadith Details (`SCR-27`) shall always display source references (e.g., *Sahih al-Bukhari 1*, *Hisn al-Muslim*), and Hadith Details shall display the scholar-verified authenticity grading when present in the verified dataset.
- **FR-DUA-03:** Users shall be able to favorite Duas/Hadith locally (and sync when signed in) and share clean text cards with mandatory citation footer.

## 6. Islamic Planners & Zakat (`FR-PLN`)
- **FR-PLN-01:** Islamic Calendar (`SCR-28`) shall render synchronized Hijri (Umm al-Qura tabular/observational with configurable ±2 day user adjustment) and Gregorian monthly views highlighting key Islamic dates.
- **FR-PLN-02:** Ramadan Planner (`SCR-29`) shall track fasting days (Fasted / Exempt / Missed-Qaza), daily Suhoor & Iftar times from the user's location, Taraweeh/Qiyam logs, and charity/Dua checklists.
- **FR-PLN-03:** Khatam Planner (`SCR-30`) shall compute daily page/Ayah targets from a user's chosen start date, target completion date (or days count), and remaining unread scope, adjusting daily pacing dynamically if a user falls behind without punitive messaging.
- **FR-PLN-04:** Zakat Calculator (`SCR-31`) shall compute Zakatable net wealth (`Total Zakatable Assets - Eligible Short-Term Liabilities`), compare against user-selected Gold (`87.48g` or configurable standard) or Silver (`612.36g` or configurable standard) Nisab threshold, calculate `2.5%` (or user-overridden lunar/solar rate if explicitly chosen), display full formula breakdown, and show an explicit educational disclaimer.

## 7. Profile, Insights, Sync & Admin CMS (`FR-SYS`)
- **FR-SYS-01:** Personal Insights (`SCR-33`) shall present 7-day, 30-day, and yearly personal trends for Prayer consistency, Quran volume, and Amal completion—strictly private and free of peer comparison.
- **FR-SYS-02:** Backup & Sync (`SCR-35`) shall allow guest users to link an account, upload local data cleanly, resolve multi-device conflicts deterministically, trigger manual sync, and export all personal data as JSON.
- **FR-SYS-03:** Privacy & About (`SCR-36`) shall allow permanent cloud account deletion, local cache clearing, attribution/license inspection, and content version inspection.
- **FR-CMS-01:** The internal Admin CMS shall enforce a two-stage editorial approval (`Draft -> Scholarly Review -> Published`) before any Quran, Tafsir, Dua, Dhikr, or Hadith item becomes visible to client APIs.
