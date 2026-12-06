# SCR-06 — Home Dashboard

## 1. Screen ID and Name
- **Screen ID:** `SCR-06`
- **Screen Name:** Home Dashboard
- **Group:** B. Home & Dashboard
- **Web Route:** `/home`

## 2. Product Purpose
Serve as the calm daily sanctuary anchoring all three NIYYAHRA pillars—showing the active prayer countdown, an inviting Quran reading continuation, daily Amal momentum, and quiet contextual entry points into Knowledge and Planners without turning into a noisy grid of identical cards.

## 3. Target User
All active users (both quick daily check-ins and deep evening study).

## 4. Entry Points
- `SCR-01` (Splash) / `SCR-05` (Finish Setup).
- Bottom Tab 1 (`Home`) on Android & Mobile Web.
- Desktop Sidebar `Home` item.

## 5. Exit Points
- Tap Next Prayer Hero -> `SCR-09` (Prayer Times).
- Tap Daily Progress Pill -> `SCR-07` (Daily Overview).
- Tap Notifications Bell -> `SCR-08` (Notifications Center).
- Tap Hijri Date Pill -> `SCR-28` (Islamic Calendar).
- Tap Resume Quran -> `SCR-15` (Quran Reader at last Ayah).
- Tap Qibla / Tasbih / Dua / Hadith / Planners contextual links -> `SCR-12`, `SCR-21`, `SCR-24/25`, `SCR-26/27`, `SCR-29`, `SCR-30`, `SCR-31`.

## 6. Information Hierarchy
1. **Top Editorial Bar:** Time-aware greeting (`"As-salamu alaykum"` + optional user first name if set), dual Hijri + Gregorian date (tappable -> `SCR-28`), City pill, Notification Bell (`SCR-08`).
2. **Primary Focal Strip (Prayer Hero):** Next obligatory prayer name, tabular live countdown (`01:24:36`), and compact 5-prayer timeline strip beneath with quiet indicator for today's logged prayers.
3. **Continue Journey Row:** Direct `Continue Reading` link (Surah & Ayah bookmark/last position -> `SCR-15`) paired subtly with active Khatam pace if enabled.
4. **Daily Practice & Reflection Split:**
   - Quiet horizontal progress summary (`3 of 5 Prayers · Morning Dhikr` -> `SCR-07` / `SCR-20`).
   - Curated Editorial Reflection (verified Ayah or Hadith of the Day with exact citation -> `SCR-16` or `SCR-27`).
5. **Contextual Discovery Links (Clean Tonal Rows, NOT 8-box icon grid):** Direct calm paths to **Qibla Compass**, **Tasbih**, **Dua Library**, **Hadith Library**, and **Islamic Planners** (and seasonal Ramadan highlight during Shaban/Ramadan).

## 7. Detailed Layout Description
Asymmetric editorial flow rejecting repetitive boxed grids:
- **Mobile:** Vertical editorial scroll on `bg.canvas`. Top greeting sits directly on canvas without a box; the **Prayer Hero** is the sole deep-botanical focal container (`#174B3B` or `#193B33`, borderless and shadowless, zero mosque photo clutter); below it, **Continue Reading**, **Daily Overview**, **Curated Reflection**, and **Explore** sections sit cleanly on `bg.canvas` separated by `24px–32px` whitespace rhythm and subtle tonal shifts (`surface.primary`).
- **Desktop Web:** Two-zone editorial canvas: Main column (`~62%`) houses Prayer Hero, Continue Reading, Curated Reflection, and Quick Explore links; Contextual Right Panel (`340px`) embeds live `SCR-07` Daily Overview checklist and upcoming Islamic Calendar milestones (`SCR-28`).

## 8. Component Placement
- Top: `EditorialGreetingHeader` + `IconButton(Bell)` with quiet unread dot (no red screaming counter).
- Hero: `PrayerCountdownBanner` (next prayer + 5-prayer mini strip).
- Action Strip: `InlineResumeBar` (`Continue Surah Al-Kahf · Ayah 18` -> `SCR-15`).
- Overview Link Row: `CompactProgressRow` (progress arc `28px` + `"4 of 6 daily goals"` -> `SCR-07`).
- Editorial Quote: `ScriptureSpotlightBlock` (Arabic/Translation excerpt + citation + bookmark/open action).
- Contextual Directory: `EditorialLinkList` (`2`-column compact pill/tonal links on mobile, clean borderless list or sidebar on desktop).

## 9. Typography Rules
- Greeting: `headingLg` (`22px/30px`).
- Next Prayer Name: `displayMd` (`26px`).
- Countdown Timer: `displayLg` (`32px`, `tabular-nums`, weight `600`).
- Reflection Quote: `Amiri` (`22px`, lineHeight `42px`) for Arabic + `bodyLg` for translation.

## 10. Color and Surface Usage
- **Prayer Hero:** Deep emerald/forest surface (`#174B3B` in Light mode with `#FFFCF5` text and `#D7BF87` countdown/active prayer accent; `#193B33` in Dark mode with `#F3EBDC` text and `#D7BF87` accent).
- Everything below the hero uses `bg.canvas` and `surface.primary` sparingly so the Prayer Hero stays visually dominant.

## 11. Light Theme Behavior
Warm parchment `#F5F1E8` canvas, deep emerald `#174B3B` prayer hero, crisp `#192D25` editorial ink below.

## 12. Dark Theme Behavior
Deep forest `#102E28` canvas, `#193B33` borderless prayer hero, `#F3EBDC` editorial ink.

## 13. Primary Actions
- Tap **Prayer Hero** -> `SCR-09` (Prayer Times).
- Tap **Continue Reading** -> `SCR-15` (Quran Reader).
- Tap **Today's Overview** -> `SCR-07` (Daily Overview).

## 14. Secondary Actions
- Tap any prayer pill in the 5-prayer strip to quick-log status or jump to `SCR-10`.
- Tap contextual links (`Qibla`, `Tasbih`, `Dua`, `Hadith`, `Planners`).

## 15. Interactions and Gestures
- Pull-to-refresh on mobile triggers gentle background sync (if signed in) and refreshes content manifest without blocking UI.
- Countdown ticks every `1s` efficiently (pauses timer intervals when app is backgrounded).

## 16. Navigation Behavior
Root of Tab 1 (`Home`). Tapping `Home` tab while scrolled down smoothly scrolls to top.

## 17. Data Requirements
- Local astronomical prayer times for today (`@niyyahra/domain`).
- Local SQLite reads: `prayer_logs` (today), `quran_reading_state` (last Surah/Ayah), `amal_logs` (today), `daily_curated_reflections` (cached bundle), `notifications` unread flag.

## 18. Loading State
Initial skeleton never exceeds `150ms` because all core data comes from local SQLite; shows subtle placeholder lines only during cold DB hydration.

## 19. Empty State
- For a brand-new user with no Quran reading history yet, `Continue Reading` gracefully reads: `"Begin your Quran journey — Open Al-Fatiha"` -> `SCR-15`.

## 20. Error State
- If location coordinates are missing (rare skipped/corrupted edge case), Prayer Hero shows a calm inline prompt: `"Set your city to view prayer times"` -> `SCR-04`.

## 21. Offline State
100% functional offline using local prayer calculations and cached curated daily reflections. Shows no intrusive "Offline!" red banner; subtle sync badge in Profile/Settings only.

## 22. Permission-Denied State
Not applicable directly (location already configured or set manually in `SCR-04`).

## 23. Android-Specific Behavior
Respects edge-to-edge status bar contrast against the top `bg.canvas`; mini audio bar docks cleanly above bottom tabs if audio is active.

## 24. Mobile Web Behavior
Responsive single-column stack; bottom tab bar hides or stays sticky depending on scroll, keeping `Prayer Hero` immediately visible above the fold.

## 25. Tablet Behavior
2-column asymmetric split (`Prayer Hero + Reflection` left, `Overview + Contextual Links` right).

## 26. Desktop Behavior
Main column (`Prayer Hero`, `Continue Reading`, `Editorial Reflection`, `Contextual Entry List`) + right contextual panel (`Daily Overview` live checklist).

## 27. Accessibility Requirements
- Live countdown timer must **not** announce every second to screen readers (`aria-live="off"` on ticking seconds; announces only on explicit user focus or minute milestones if requested).
- Clear landmark regions (`header`, `main`, `aside` on desktop).

## 28. Analytics Events
- `home_viewed` (platform, theme)
- `home_contextual_nav_clicked` (`target_screen`)

## 29. Acceptance Criteria
- [ ] Cold start to interactive Home renders in `<= 2.0s` offline.
- [ ] Every core user goal (next prayer, resume Quran, daily overview, contextual tools) is visible without noisy card clutter.
- [ ] Countdown switches seamlessly from Isha to next day's Fajr after Isha passes.

## 30. Dependencies and Open Questions
- Daily Curated Reflection batch requires `CMS-07` editorial population (`DEC-001`).
