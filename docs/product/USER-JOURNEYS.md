# NIYYAHRA — Core User Journeys

**Document ID:** `PROD-004`  
**Related:** [USER-PERSONAS.md](./USER-PERSONAS.md), [NAVIGATION-SPECIFICATION.md](../design/NAVIGATION-SPECIFICATION.md)

---

## Journey 1: First-Launch Onboarding to First Prayer & Quran Read (Guest Flow)
**Persona:** Tariq / Nadia | **Goal:** Configure language, location, and prayer method in < 60 seconds without forced sign-up.

```mermaid
flowchart LR
    S1["01 Splash"] --> S2["02 Welcome"]
    S2 -->|Get Started| S3["03 Language Selection"]
    S2 -->|Skip to Setup| S4["04 Location Setup"]
    S3 -->|Bangla/English/Arabic| S4
    S4 -->|GPS or Manual City| S5["05 Prayer Preferences"]
    S5 -->|Continue| S6["06 Home Dashboard"]
    S6 -->|Tap Continue Reading| S15["15 Quran Reader"]
```

- **Recovery Path (GPS Denied):** On `SCR-04`, denying OS location permission does not block onboarding; the user taps **Select Manually**, searches city/country from the offline city gazetteer, and proceeds cleanly to `SCR-05`.

---

## Journey 2: Daily Prayer Check, Logging & Discreet Qaza Management
**Persona:** Tariq | **Goal:** Check next prayer countdown, log completed Salah, and chip away at missed prayers.

1. User opens `SCR-06` Home Dashboard (or taps a prayer notification opening `SCR-09` Prayer Times).
2. Reviews remaining countdown to Asr and checks `SCR-09` daily schedule.
3. Navigates to `SCR-10` Prayer Tracker and marks Dhuhr as prayed on time (`On Time` vs `Late` vs `Missed`).
4. If marked `Missed` (or user opens `SCR-11` Qaza Tracker directly), user increments or resolves an outstanding Qaza count privately, viewing calm historical progress without shaming alerts.

---

## Journey 3: Distraction-Free Quran Reading, Ayah Study & Audio Playback
**Persona:** Abdul Karim / Ayesha | **Goal:** Read a Surah offline, inspect an Ayah's Tafsir & note, and listen to recitation.

1. Opens Quran tab (`SCR-14` Quran Library), filters by Surah/Juz/Page, or resumes last position.
2. Enters `SCR-15` Quran Reader: reads Uthmani Arabic script with chosen Bangla/English translation, adjusts font scale inline, or plays audio via persistent mini-bar.
3. Taps a specific Ayah to open `SCR-16` Ayah Details: switches between **Translation**, **Tafsir** (sourced), and **Reference/Notes**, creates a personal note, or bookmarks the Ayah.
4. Taps **Full Audio Player** (`SCR-17`) to select reciter, set repeat range (memorization loop), or manage offline Surah downloads.
5. Visits `SCR-18` Bookmarks & Notes or `SCR-19` Quran Progress to review saved reflections and Khatam completion percentage.

---

## Journey 4: Building a Morning/Evening Dhikr & Amal Routine
**Persona:** Ayesha | **Goal:** Maintain consistent daily spiritual habits and count Tasbih reliably.

1. Opens Amal tab (`SCR-20` Daily Amal), checks Morning/Evening/After-Salah tabs.
2. Opens `SCR-23` Routine Builder to create a custom "Post-Fajr Routine" linking specific Dhikr items from `SCR-22` Dhikr Library and Quran reading targets.
3. Taps a Dhikr item (e.g., *SubhanAllah x33*) launching `SCR-21` Tasbih Counter preloaded with target `33`.
4. Counts with subtle haptic feedback (on Android) or keyboard Spacebar (on Web); accidental reset requires explicit confirmation dialog.

---

## Journey 5: Exploring Verified Dua & Hadith
**Persona:** Ayesha / Nadia | **Goal:** Find an authentic supplication or daily Hadith with full source citation.

1. From `SCR-06` Home Dashboard contextual entry point (or Search), enters `SCR-24` Dua Library or `SCR-26` Hadith Library.
2. Filters by topic (e.g., *Morning & Evening*, *Travel*, *Patience*) or searches keywords.
3. Opens `SCR-25` Dua Details or `SCR-27` Hadith Details: reads Arabic text, reviewed translation, transliteration (where available), source reference, and authenticity grading.
4. Saves to local favorites or shares formatted text with attribution preserved.

---

## Journey 6: Ramadan, Khatam & Zakat Planning
**Persona:** Ayesha / Tariq | **Goal:** Prepare annual worship goals and compute Zakat transparently.

1. Opens Islamic Planner hub from Home/Profile contextual navigation -> `SCR-28` Islamic Calendar (checks Hijri date and upcoming Ramadan/Arafah milestones).
2. Configures `SCR-30` Khatam Planner (target completion in 30 days -> calculates daily pages/Ayahs, updates automatically from `SCR-15` reading progress).
3. Uses `SCR-29` Ramadan Planner for Suhoor/Iftar time alignment, Taraweeh/Qiyam checklist, and charity reminders.
4. Opens `SCR-31` Zakat Calculator: selects Gold or Silver Nisab reference, enters asset categories and deductible liabilities, reviews itemized transparent math and educational disclaimer, and saves a private local snapshot if desired.

---

## Journey 7: Opt-In Cloud Backup & Cross-Device Sync (Guest -> Authenticated)
**Persona:** Tariq | **Goal:** Preserve 6 months of local bookmarks, notes, and prayer logs when adding Desktop Web.

1. On Android (`SCR-32` Profile -> `SCR-35` Backup & Sync), user taps **Sign In / Create Account to Sync**.
2. Completes authentication (Email magic link / password / Google OAuth).
3. Local SQLite records are queued for initial merge upload; server reconciles without overwriting existing local notes (deterministic conflict policy).
4. User signs in on Desktop Web; bookmarks, Quran progress, routines, and Qaza counts appear cleanly across devices.
5. **Error Recovery (Offline / Conflict):** If network drops mid-sync, local changes remain intact in an outbox queue (`pending_sync`) and retry automatically on reconnect.
