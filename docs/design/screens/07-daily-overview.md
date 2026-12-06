# SCR-07 — Daily Overview

## 1. Screen ID and Name
- **Screen ID:** `SCR-07`
- **Screen Name:** Daily Overview
- **Group:** B. Home & Dashboard
- **Web Route:** `/home/overview` (and embedded right-panel summary on Desktop `/home`)

## 2. Product Purpose
Give users a calm, unified daily view of their three worship rhythms—**Prayers**, **Quran**, and **Amal/Dhikr**—encouraging steady intention without competitive streaks or punitive scoring.

## 3. Target User
Daily practitioners checking off afternoon/evening worship goals and reviewing today's personal rhythm.

## 4. Entry Points
- `SCR-06` (Home Dashboard) -> Daily Overview progress row.
- `SCR-32` / `SCR-33` quick today link.

## 5. Exit Points
- Tap Prayer item -> `SCR-10` (Prayer Tracker).
- Tap Quran target -> `SCR-15` (Quran Reader) or `SCR-30` (Khatam Planner).
- Tap Amal / Dhikr item -> `SCR-20` (Daily Amal) or `SCR-21` (Tasbih Counter).
- Tap `View Longer-Term Insights` -> `SCR-33` (Personal Insights).

## 6. Information Hierarchy
1. Top Bar (`Daily Overview` + Today's Hijri & Gregorian date).
2. Calm Circular Progress Ring (`4 of 7 completed today` — calm percentage/fraction, no trophy animations).
3. Three Grouped Sections separated by editorial headers & generous whitespace:
   - **Obligatory Prayers** (`Fajr .. Isha` quick status pills).
   - **Quran Reading** (Today's pages/Ayahs read vs. personal target if Khatam/daily goal set).
   - **Daily Amal & Duas** (Interactive checkboxes synced directly with `SCR-20`).
4. Quiet closing link to `SCR-33` (Personal Insights).

## 7. Detailed Layout Description
Clean editorial checklist canvas rather than dense dashboard widgets. The circular progress ring sits centered at top on mobile (or top-left summary block on desktop) with generous whitespace, followed by three clean borderless tonal list sections (`surface.primary` with `16px–24px` spacing).

## 8. Component Placement
- Top: `StackHeader` with Back button + Date subtitle.
- Summary: `ProgressRing` (`120px` diameter, `6px` stroke) + summary caption (`"Steady progress today"`).
- Section 1: `PrayerQuickToggleRow` (5 compact interactive circles for Fajr–Isha).
- Section 2: `ProgressListRow` (Quran pages/Ayahs today -> opens `SCR-15`).
- Section 3: `AmalCheckList` (interactive rows synced with `SCR-20`).
- Footer link: `TextLinkButton` (`View Monthly Insights` -> `SCR-33`).

## 9. Typography Rules
- Ring Center Value: `displayMd` (`26px`, `tabular-nums`).
- Section Headers: `label` (`12px` tracked uppercase `text.secondary`).

## 10. Color and Surface Usage
- Progress ring track: `surface.subtle`; active arc: `brand.primary` (`#174B3B` Light / `#D7BF87` Dark).
- Uncompleted items never render angry red alerts—simply show quiet tonal `surface.subtle` check circles.

## 11. Light Theme Behavior
`#F5F1E8` canvas, `#FFFCF5` summary ring container, `#174B3B` ring arc & checkmarks.

## 12. Dark Theme Behavior
`#102E28` canvas, `#193B33` summary container, `#D7BF87` ring arc, `#8FD4B4` completed checks.

## 13. Primary Actions
- Toggle any Amal item or Prayer completion status directly from Overview (writes immediately to SQLite).
- Tap `Continue Quran` to jump straight into reading (`SCR-15`).

## 14. Secondary Actions
- Tap date stepper (`< Yesterday | Today`) to review/correct yesterday's log without jumping screens.

## 15. Interactions and Gestures
- Smooth animated SVG stroke transition (`240ms`) on ring progress when checking items off.
- Subtle single haptic confirmation on toggle (Android).

## 16. Navigation Behavior
Stack screen under Home tab on Android; standalone route `/home/overview` (and side-panel widget on `/home`) on Web.

## 17. Data Requirements
- Aggregates today's rows from `prayer_logs`, `quran_reading_sessions`, `amal_logs`, and `khatam_plans`.

## 18. Loading State
Instant local SQLite query (`< 30ms`); minimal skeleton only if DB locked.

## 19. Empty State
If user has not configured any Amal routines yet: `"No daily Amal items configured yet."` + CTA `Build Your Routine` -> `SCR-23`.

## 20. Error State
Inline retry banner if local write fails.

## 21. Offline State
100% functional offline; queues changes for sync when online.

## 22. Permission-Denied State
Not applicable.

## 23. Android-Specific Behavior
Supports hardware Back to `SCR-06`; state changes reflect immediately on `SCR-06` and `SCR-20`.

## 24. Mobile Web Behavior
Single vertical column with sticky header.

## 25. Tablet Behavior
2-column layout (Ring + Prayer quick bar on left; Quran + Amal checklist on right).

## 26. Desktop Behavior
Clean `760px` centered editorial report with left/right summary split.

## 27. Accessibility Requirements
- Progress ring exposes `role="progressbar"` with `aria-valuenow`, `aria-valuemax`, and descriptive `aria-label`.
- Checkboxes have `48x48dp` / `44x44px` interactive bounds.

## 28. Analytics Events
- `daily_overview_item_toggled` (`category: 'prayer' | 'amal'`).

## 29. Acceptance Criteria
- [ ] Checking an Amal item in `SCR-07` immediately reflects in `SCR-20` and `SCR-06`.
- [ ] Switching to Yesterday allows calm retroactive logging.
- [ ] Zero punitive colors or streak-loss warnings appear on 0% days.

## 30. Dependencies and Open Questions
- Confirm default starter Amal checklist items for new users before they customize in `SCR-23`.
