# NIYYAHRA — Information Architecture & Navigation Specification

**Document ID:** `DES-001`  
**Related:** [USER-JOURNEYS.md](../product/USER-JOURNEYS.md), [RESPONSIVE-GUIDELINES.md](./RESPONSIVE-GUIDELINES.md)

---

## 1. Navigation Philosophy
NIYYAHRA separates **daily habitual pillars** (top-level persistent navigation) from **deep study/planning tools** (contextual entry points), ensuring the primary chrome remains calm while every single one of the 36 screens is reachable within 1–3 deliberate taps/clicks with zero dead ends.

- **Android (Mobile Native):** 5-tab bottom navigation (`Home`, `Quran`, `Prayer`, `Amal`, `Profile`) + contextual hub drawers/cards and push stacks.
- **Desktop Web (`>= 1024px`):** Persistent left editorial sidebar grouped by pillar (**Practice**, **Knowledge**, **Growth**, **Account**), a clean top utility header (Hijri/Gregorian date pill, quick search, location indicator, notifications bell, mini audio indicator), main editorial canvas, and an optional contextual right-hand side panel (e.g., Ayah Tafsir/Notes on Reader, Next Prayer/Overview on Home).
- **Mobile Web (`< 768px`):** Adaptive top bar + sticky bottom navigation mirroring the 5 core pillars so mobile browser ergonomics feel natural without copying Android chrome verbatim.

---

## 2. Complete Sitemap & Reachability Matrix (All 36 Screens)

```mermaid
flowchart TD
    S01["SCR-01 Splash"] -->|First Run| S02["SCR-02 Welcome"]
    S01 -->|Onboarded| S06["SCR-06 Home Dashboard"]
    S02 --> S03["SCR-03 Language"]
    S03 --> S04["SCR-04 Location"]
    S04 --> S05["SCR-05 Prayer Prefs"]
    S05 --> S06

    subgraph BottomNav["Primary 5-Tab Shell"]
        S06
        S14["SCR-14 Quran Library"]
        S09["SCR-09 Prayer Times"]
        S20["SCR-20 Daily Amal"]
        S32["SCR-32 Profile"]
    end

    S06 --> S07["SCR-07 Daily Overview"]
    S06 --> S08["SCR-08 Notifications"]
    S06 -->|Contextual| S24["SCR-24 Dua Library"]
    S06 -->|Contextual| S26["SCR-26 Hadith Library"]
    S06 -->|Contextual| S28["SCR-28 Islamic Calendar"]

    S09 --> S10["SCR-10 Prayer Tracker"]
    S09 --> S11["SCR-11 Qaza Tracker"]
    S09 --> S12["SCR-12 Qibla Compass"]
    S09 --> S13["SCR-13 Prayer Settings"]
    S10 -->|Mark Missed| S11

    S14 --> S15["SCR-15 Quran Reader"]
    S14 --> S18["SCR-18 Bookmarks & Notes"]
    S14 --> S19["SCR-19 Quran Progress"]
    S15 --> S16["SCR-16 Ayah Details"]
    S15 --> S17["SCR-17 Audio Player"]
    S18 --> S15

    S20 --> S21["SCR-21 Tasbih Counter"]
    S20 --> S22["SCR-22 Dhikr Library"]
    S20 --> S23["SCR-23 Routine Builder"]
    S22 -->|Start Tasbih| S21

    S24 --> S25["SCR-25 Dua Details"]
    S26 --> S27["SCR-27 Hadith Details"]

    S28 --> S29["SCR-29 Ramadan Planner"]
    S28 --> S30["SCR-30 Khatam Planner"]
    S28 --> S31["SCR-31 Zakat Calculator"]
    S19 --> S30

    S32 --> S33["SCR-33 Personal Insights"]
    S32 --> S34["SCR-34 Settings"]
    S32 --> S35["SCR-35 Backup & Sync"]
    S32 --> S36["SCR-36 Privacy & About"]
    S34 --> S03
    S34 --> S13
```

---

## 3. Canonical Screen Route & Entry/Exit Table

| ID | Screen Name | Web Route | Android Nav Context | Primary Entry Points | Exit / Back Behavior |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `SCR-01` | Splash Screen | `/` (redirect gate) | Root launch | Cold start | Auto-routes to `SCR-02` (new) or `SCR-06` (onboarded) |
| `SCR-02` | Welcome Screen | `/welcome` | Onboarding Stack | `SCR-01` | Forward to `SCR-03` or Skip to `SCR-04`; no back exit |
| `SCR-03` | Language Selection | `/onboarding/language` | Onboarding / Settings Stack | `SCR-02`, `SCR-34` | Forward to `SCR-04` (onboarding) or pop back to `SCR-34` |
| `SCR-04` | Location Setup | `/onboarding/location` | Onboarding / Prayer Settings | `SCR-03`, `SCR-13` | Back to `SCR-03` / `SCR-13`; forward to `SCR-05` |
| `SCR-05` | Prayer Preferences | `/onboarding/prayer` | Onboarding Stack | `SCR-04` | Back to `SCR-04`; Complete -> `SCR-06` (clears onboarding stack) |
| `SCR-06` | Home Dashboard | `/home` | Tab 1: Home | `SCR-01`, `SCR-05`, Bottom Tab | Root tab; Android hardware back prompts exit or minimizes |
| `SCR-07` | Daily Overview | `/home/overview` | Home Stack | `SCR-06` progress ring/link | Back to `SCR-06` |
| `SCR-08` | Notifications Center | `/notifications` | Home / Header Stack | `SCR-06` bell, OS notification tap | Back to previous root / `SCR-06` |
| `SCR-09` | Prayer Times | `/prayer` | Tab 3: Prayer | Bottom Tab, `SCR-06` prayer hero | Root tab; links to `SCR-10..13` |
| `SCR-10` | Prayer Tracker | `/prayer/tracker` | Prayer Stack | `SCR-09`, `SCR-07` | Back to `SCR-09`; quick link to `SCR-11` |
| `SCR-11` | Qaza Tracker | `/prayer/qaza` | Prayer Stack | `SCR-09`, `SCR-10` | Back to `SCR-09` / `SCR-10` |
| `SCR-12` | Qibla Compass | `/prayer/qibla` | Prayer Stack | `SCR-09`, `SCR-06` quick action | Back to `SCR-09` / `SCR-06` |
| `SCR-13` | Prayer Settings | `/prayer/settings` | Prayer Stack | `SCR-09`, `SCR-34` | Back to `SCR-09` / `SCR-34` |
| `SCR-14` | Quran Library | `/quran` | Tab 2: Quran | Bottom Tab, `SCR-06` | Root tab; opens `SCR-15`, `SCR-18`, `SCR-19` |
| `SCR-15` | Quran Reader | `/quran/[surahId]` | Quran Stack | `SCR-14`, `SCR-06` resume, `SCR-18`, `SCR-30` | Back to `SCR-14` (preserves scroll position) |
| `SCR-16` | Ayah Details | `/quran/[surahId]/[ayahNumber]` | Quran Modal / Push / Web Side Panel | `SCR-15` tap Ayah | Close/Back to `SCR-15` at same Ayah |
| `SCR-17` | Quran Audio Player | `/quran/audio` (or Drawer/Sheet) | Global Audio Expand / Quran Stack | Mini-player bar (`SCR-06`, `SCR-14`, `SCR-15`) | Minimize back to mini-player on calling screen |
| `SCR-18` | Bookmarks & Notes | `/quran/bookmarks` | Quran Stack / Profile | `SCR-14`, `SCR-32` | Tap item -> `SCR-15` at Ayah; Back to `SCR-14` |
| `SCR-19` | Quran Progress | `/quran/progress` | Quran Stack | `SCR-14`, `SCR-30` | Back to `SCR-14`; CTA -> `SCR-30` or `SCR-15` |
| `SCR-20` | Daily Amal | `/amal` | Tab 4: Amal | Bottom Tab, `SCR-07` | Root tab |
| `SCR-21` | Tasbih Counter | `/amal/tasbih` | Amal Stack | `SCR-20`, `SCR-22`, `SCR-06` quick action | Back to `SCR-20` / `SCR-22` (state auto-saved) |
| `SCR-22` | Dhikr Library | `/amal/dhikr` | Amal Stack | `SCR-20`, `SCR-23` | Back to `SCR-20`; tap Dhikr -> `SCR-21` |
| `SCR-23` | Routine Builder | `/amal/routines` | Amal Stack | `SCR-20` | Save/Cancel -> `SCR-20` |
| `SCR-24` | Dua Library | `/knowledge/dua` | Contextual Knowledge Stack | `SCR-06` Dua entry, Web Sidebar | Back to `SCR-06` / Sidebar root |
| `SCR-25` | Dua Details | `/knowledge/dua/[duaId]` | Contextual Knowledge Stack | `SCR-24`, `SCR-06` daily spotlight | Back to `SCR-24` |
| `SCR-26` | Hadith Library | `/knowledge/hadith` | Contextual Knowledge Stack | `SCR-06` Hadith entry, `SCR-08`, Web Sidebar | Back to `SCR-06` / Sidebar root |
| `SCR-27` | Hadith Details | `/knowledge/hadith/[hadithId]` | Contextual Knowledge Stack | `SCR-26`, `SCR-06` daily Hadith | Back to `SCR-26` |
| `SCR-28` | Islamic Calendar | `/planner/calendar` | Contextual Planner Stack | `SCR-06` Hijri date pill, `SCR-32`, Web Sidebar | Back to `SCR-06` / `SCR-32` |
| `SCR-29` | Ramadan Planner | `/planner/ramadan` | Contextual Planner Stack | `SCR-28`, `SCR-06` seasonal banner, `SCR-08`, Web Sidebar | Back to `SCR-28` / `SCR-06` |
| `SCR-30` | Khatam Planner | `/planner/khatam` | Contextual Planner Stack | `SCR-28`, `SCR-19`, `SCR-06`, Web Sidebar | Back to `SCR-28` / `SCR-19` |
| `SCR-31` | Zakat Calculator | `/planner/zakat` | Contextual Planner Stack | `SCR-28`, `SCR-06` planner hub, Web Sidebar | Back to `SCR-28` / `SCR-06` |
| `SCR-32` | Profile | `/profile` | Tab 5: Profile | Bottom Tab, Web Header Avatar | Root tab |
| `SCR-33` | Personal Insights | `/profile/insights` | Profile Stack | `SCR-32`, `SCR-07` | Back to `SCR-32` / `SCR-07` |
| `SCR-34` | Settings | `/settings` | Profile Stack | `SCR-32`, Web Sidebar footer | Back to `SCR-32` |
| `SCR-35` | Backup & Sync | `/settings/sync` | Profile / Settings Stack | `SCR-32`, `SCR-34`, Sync error toast | Back to `SCR-32` / `SCR-34` |
| `SCR-36` | Privacy & About | `/settings/about` | Profile / Settings Stack | `SCR-32`, `SCR-34`, `SCR-02` privacy link | Back to `SCR-32` / `SCR-34` |

---

## 4. Platform-Specific Shell Architecture

### 4.1 Android Shell
- **5-Tab Bottom Navigation Bar:** `Home`, `Quran`, `Prayer`, `Amal`, `Profile`.
- **Tab Preservation:** Each tab maintains its own stack state; switching from `Quran` (`SCR-15`) to `Prayer` (`SCR-09`) and back to `Quran` restores the exact Ayah scroll position.
- **Tapping an Active Tab:** Scrolls to top on list screens or pops nested detail stack back to the tab root.
- **Persistent Mini Audio Bar:** Docks directly above the bottom navigation bar across tabs whenever Quran audio (`SCR-17`) is playing or paused in session.

### 4.2 Desktop Web Shell (`>= 1024px`)
- **Left Editorial Sidebar (`260px` fixed):**
  - Brand wordmark (*NIYYAHRA*) at top.
  - **Practice:** Home (`/home`), Prayer Times (`/prayer`), Qibla (`/prayer/qibla`), Daily Amal (`/amal`), Tasbih (`/amal/tasbih`).
  - **Knowledge:** Quran (`/quran`), Dua Library (`/knowledge/dua`), Hadith Library (`/knowledge/hadith`), Bookmarks (`/quran/bookmarks`).
  - **Growth:** Islamic Calendar (`/planner/calendar`), Ramadan Planner (`/planner/ramadan`), Khatam Planner (`/planner/khatam`), Zakat Calculator (`/planner/zakat`), Personal Insights (`/profile/insights`).
  - **Account Footer:** Profile (`/profile`), Settings (`/settings`), Sync Status pill (`/settings/sync`).
- **Top Header (`64px`):** Current Hijri + Gregorian date, active location badge (links to `/prayer/settings`), global quick search (`Ctrl/Cmd + K`), notification bell (`/notifications`), theme toggle.
- **Main Editorial Content Area:** Centered reading/working measure (`max-width: 960px` for editorial/planner views; `720px` optimal reading column for Quran/Hadith/Dua).
- **Optional Contextual Right Panel (`340px`):** Shown on wide viewports (`>= 1280px`) for `SCR-15` Quran Reader (displays `SCR-16` Ayah Details inline without full-page navigation) and `SCR-06` Home Dashboard (displays `SCR-07` Daily Overview summary).

---

## 5. Guest vs. Authenticated Access & Error Recovery Flows

### Guest vs. Authenticated Matrix
- **100% Accessible as Guest:** `SCR-01` through `SCR-34`, `SCR-36` (all worship, Quran, audio, Tasbih, Duas, Hadith, planners, Zakat, local insights).
- **Authenticated Features (`SCR-35`):** Cloud backup, multi-device sync, remote session management, and permanent cloud account deletion.
- **Authentication Entry Flow:** Triggered strictly when the user opens `SCR-35` Backup & Sync or taps "Sign in to sync" inside `SCR-32` Profile—presented as a clean authentication sheet/route inside `SCR-35` (Email OTP / Password / Google OAuth) that merges local SQLite data cleanly upon sign-in.

### Error & Recovery Navigation Flows
1. **Deep Link to Missing/Deleted Note or Bookmark:** Routes gracefully to `SCR-18` with a non-blocking banner *"This note is no longer available locally"* and action to return to `SCR-14`.
2. **Offline Route Access for Undownloaded Tafsir/Audio:** Displays inline contextual fallback inside `SCR-16` / `SCR-17` with an **"Open Offline Settings"** or **"Retry"** button—never a blank crash screen.
3. **Expired Auth Session:** Does **not** kick the user out of worship screens! Displays a calm banner in `SCR-32` / `SCR-35` (*"Cloud sync paused — sign in again to resume backup"*) while preserving full offline local usage.
