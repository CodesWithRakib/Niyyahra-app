# SCR-19 — Quran Progress

## 1. Screen ID and Name
- **Screen ID:** `SCR-19`
- **Screen Name:** Quran Progress
- **Group:** D. Quran
- **Web Route:** `/quran/progress`

## 2. Product Purpose
Give users an honest, motivating, non-competitive overview of their Quran reading journey across all 114 Surahs and 30 Juz, linking naturally to `SCR-30` Khatam Planner.

## 3. Target User
Regular Quran readers and Khatam planners tracking long-term completion without gamified anxiety.

## 4. Entry Points
- `SCR-14` (Quran Library) -> `Progress` button.
- `SCR-30` (Khatam Planner) -> `View Detailed Surah Progress`.
- `SCR-33` (Personal Insights) -> `Quran Details`.

## 5. Exit Points
- Tap any Surah / Juz -> `SCR-15` (Quran Reader at first unread Ayah or Surah start).
- Tap `Configure Khatam Plan` -> `SCR-30` (Khatam Planner).

## 6. Information Hierarchy
1. **Top Bar:** `Quran Progress` + `Reset / Edit Progress` overflow menu.
2. **Overall Completion Summary:** Minimalist circular arc (`45% · 2,806 of 6,236 Ayahs` or `52 of 114 Surahs`) + active Khatam pace banner if a Khatam plan exists.
3. **Weekly Reading Rhythm:** Quiet 7-bar editorial chart showing Ayahs/Pages read per day (no competitive streak flames).
4. **30-Juz Visual Grid / Surah Completion Breakdown:** Toggle between `By Juz (30)` and `By Surah (114)` showing subtle completion percentage bars (`Completed`, `In Progress`, `Unread`)—tappable to resume or mark read!

## 7. Detailed Layout Description
Clean analytical editorial screen on `bg.canvas`. Top progress ring and weekly chart sit comfortably with generous breathing room; below, the **Juz Grid (30 clean numbered tiles)** or **Surah List** lets users see at a glance which Juz/Surahs are complete and jump straight to the next unread verse.

## 8. Component Placement
- Header: `StackHeader` + `OverflowMenu(Mark Juz/Surah Complete)`.
- Summary Split: `ProgressRing` (`116px`) + `MetricPair` (`Ayahs Read`, `Pages Read`, `Surahs Completed`).
- Weekly Chart: `MinimalBarChart` (Mon–Sun Ayahs/Pages read).
- Breakdown Tabs: `SegmentedControl` (`Juz 1–30` | `Surahs 1–114`).
- Grid/List: `JuzCompletionTile` x30 (subtle fill proportional to completion) or `SurahProgressRow` x114.

## 9. Typography Rules
- Percentages & Ayah counts: `tabular-nums`.
- Juz Numbers: `14px` SemiBold.

## 10. Color and Surface Usage
- Unread Juz tile: borderless `surface.primary` soft tile (`md` radius).
- In-progress Juz tile: soft `accent.tint` with thin `brand.primary` progress bar at bottom.
- Completed Juz tile: subtle `status.successBg` with checkmark (`status.successText`).

## 11. Light Theme Behavior
`#F5F1E8` canvas, `#FFFCF5` tiles, `#174B3B` ring & completed indicators.

## 12. Dark Theme Behavior
`#102E28` canvas, `#193B33` tiles, `#D7BF87` ring & in-progress bar, `#8FD4B4` completed checks.

## 13. Primary Actions
- Tap any Juz or Surah -> opens `SCR-15` at the first unread Ayah in that section!
- Tap `Set / View Khatam Plan` -> `SCR-30`.

## 14. Secondary Actions
- Manually mark a Surah or Juz as `"Read"` (useful for users who also read from a physical printed Mushaf and want NIYYAHRA progress to reflect it!).
- Filter Surahs by `All`, `In Progress`, `Completed`, `Unread`.

## 15. Interactions and Gestures
- Long-press (Mobile) or overflow click (Web) on a Juz/Surah offers `"Mark as Completed"` / `"Clear Progress"`.

## 16. Navigation Behavior
Pushes cleanly onto Quran stack; updates automatically whenever user reads in `SCR-15`.

## 17. Data Requirements
- Local SQLite `quran_ayah_progress` (bitmask or range intervals per Surah for ultra-compact storage & conflict-free sync!), `quran_daily_stats`, `khatam_plans`.

## 18. Loading State
Fast local aggregation (`< 40ms`).

## 19. Empty State
For `0%` new user: `"Your journey begins with the first verse"` + single calm button `Start Surah Al-Fatiha` (`SCR-15`) or `Log Existing Reading` (manual mark-read).

## 20. Error State
Inline retry if progress recalculation fails.

## 21. Offline State
100% functional offline.

## 22. Permission-Denied State
Not applicable.

## 23. Android-Specific Behavior
6-column or 5-column responsive Juz tile layout with `>= 48dp` tile height.

## 24. Mobile Web Behavior
5-column Juz grid on mobile viewport (`375px+`).

## 25. Tablet Behavior
6-column Juz grid + side-by-side summary ring & weekly chart.

## 26. Desktop Behavior
`920px` editorial analytics layout: Summary + Weekly chart top row; 10-column Juz grid (3 clean rows of 10!) or searchable Surah table below.

## 27. Accessibility Requirements
- Each Juz tile announces `"Juz 15, 62 percent read, tap to continue"`.
- Weekly chart provides accessible summary table/text alternative.

## 28. Analytics Events
- `quran_progress_viewed`

## 29. Acceptance Criteria
- [ ] Reading in `SCR-15` updates `SCR-19` percentages accurately without double-counting.
- [ ] Physical Mushaf readers can manually mark Surahs/Juz complete.
- [ ] Zero punitive messaging if weekly bars are empty.

## 30. Dependencies and Open Questions
- Confirm automatic Ayah-read detection dwell threshold in `SCR-15` (proposed: `>= 3s` viewport dwell or tapping `Mark Page/Surah Complete`).
