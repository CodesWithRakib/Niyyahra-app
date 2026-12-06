# SCR-33 — Personal Insights

## 1. Screen ID and Name
- **Screen ID:** `SCR-33`
- **Screen Name:** Personal Insights
- **Group:** H. Profile & Settings
- **Web Route:** `/profile/insights`

## 2. Product Purpose
Offer reflective, private, non-competitive personal consistency trends across Prayer, Quran, and Daily Amal—helping users observe gentle patterns over 7 days, 30 days, and 1 year without shame or gamified points.

## 3. Target User
Users wanting quiet perspective on their worship rhythm over recent weeks/months.

## 4. Entry Points
- `SCR-32` (Profile) -> `Personal Insights`.
- `SCR-07` (Daily Overview) -> `View Monthly Insights`.
- Desktop Sidebar -> `Personal Insights`.

## 5. Exit Points
- Tap Prayer summary -> `SCR-10` (Prayer Tracker).
- Tap Quran summary -> `SCR-19` (Quran Progress).
- Tap Amal summary -> `SCR-20` (Daily Amal).
- Back -> `SCR-32` / `SCR-07`.

## 6. Information Hierarchy
1. **Top Bar:** `Personal Insights` + Time-Range Switcher (`7 Days` | `30 Days` | `12 Months`).
2. **Reflection Summary Line:** Calm observational sentence (e.g., `"You logged prayers on 24 of the last 30 days and read 142 pages of Quran."` — strictly neutral/encouraging, never `"You failed 6 days!"`).
3. **Three Pillar Visuals (Restrained Editorial Charts):**
   - **Salah Rhythm:** Clean vertical bar/dot consistency chart (showing `On Time` vs `Logged` proportions) + link to `SCR-10`.
   - **Quran Engagement:** Pages/Ayahs read over period + current Khatam pace (`SCR-19`).
   - **Daily Amal & Dhikr:** Completed routine habits + Tasbih totals (`SCR-20`).
4. **Private Insight Privacy Note:** Subtle footer `"Insights are computed locally on your device for personal reflection only."`

## 7. Detailed Layout Description
Editorial analytics page on `bg.canvas` using `surface.primary` clean chart containers with generous whitespace and crisp SVG line/bar visualizations (`1px` subtle gridlines, zero flashy 3D gradients or arcade badges).

## 8. Component Placement
- Header: `StackHeader` + `SegmentedControl(7D | 30D | 1Y)`.
- Lead Summary: `EditorialSummaryStatement`.
- Chart Sections (stacked vertically on mobile, 2+1 editorial layout on desktop):
  - `SalahConsistencyChart` (bar/heatmap strip) + `QuickLink("Open Prayer Tracker")`.
  - `QuranVolumeChart` (smooth area/bar chart) + `QuickLink("Open Quran Progress")`.
  - `AmalRhythmSummary` (completion trend + top consistent habit) + `QuickLink("Open Daily Amal")`.

## 9. Typography Rules
- Summary Percentages / Totals: `displayMd` (`26px`, `tabular-nums`).
- Chart Axis Labels: `11px` (`text.secondary`, `tabular-nums`).

## 10. Color and Surface Usage
- Primary chart bars/lines: `brand.primary` (`#174B3B` Light / `#D7BF87` Dark).
- Secondary comparison (e.g., Late vs On-Time): soft `accent.decorative` (`#B69A61` / `#8FD4B4`).
- Exempt days excluded gracefully from negative denominators so exempted days never appear as "failures"!

## 11. Light Theme Behavior
`#F5F1E8` canvas, `#FFFCF5` chart blocks, `#174B3B` primary bars.

## 12. Dark Theme Behavior
`#102E28` canvas, `#193B33` chart blocks, `#D7BF87` primary bars & line accents.

## 13. Primary Actions
- Switch time windows (`7D` | `30D` | `1Y`).
- Inspect exact day/month tooltip by tapping/hovering a bar.
- Drill down into `SCR-10`, `SCR-19`, or `SCR-20`.

## 14. Secondary Actions
- Export personal summary (routes cleanly to `SCR-35` JSON export).

## 15. Interactions and Gestures
- Touch-drag or mouse-hover across chart bars displays exact date + count tooltip cleanly.

## 16. Navigation Behavior
Stack route under Profile; preserves selected timeframe (`7D`/`30D`/`1Y`) while returning from drill-downs.

## 17. Data Requirements
- Local SQLite aggregation queries across `prayer_logs`, `quran_daily_stats`, `amal_logs`, and `tasbih_daily_stats` (or synced historical rows when signed in).

## 18. Loading State
Fast local SQLite `GROUP BY` queries (`< 50ms`).

## 19. Empty State
For brand-new user with zero logs: calm preview `"Your personal insights will gently take shape after a few days of prayer, Quran reading, or Amal logging."` with quick links to `SCR-10` and `SCR-15`.

## 20. Error State
Inline fallback `"Unable to compute charts right now"` with `Retry`.

## 21. Offline State
100% functional offline (computed directly from local SQLite!).

## 22. Permission-Denied State
Not applicable.

## 23. Android-Specific Behavior
Responsive SVG charts (`react-native-svg` or `victory-native` minimal custom SVG) with smooth touch scrubbing.

## 24. Mobile Web Behavior
Clean responsive SVG charts scaling smoothly to viewport width.

## 25. Tablet Behavior
2-column chart layout.

## 26. Desktop Behavior
`940px` editorial report: Summary + Salah chart wide top row; Quran & Amal charts side-by-side below.

## 27. Accessibility Requirements
- Every chart includes a screen-reader accessible data summary (`"Salah consistency over last 30 days: 80 percent logged, 112 on time, 8 late"`).

## 28. Analytics Events
- `personal_insights_viewed` (`timeframe`) — **zero** personal consistency percentages or counts sent externally!

## 29. Acceptance Criteria
- [ ] `Exempt` prayer days are handled neutrally and do not depress consistency metrics unfairly.
- [ ] Charts compute 100% locally offline.
- [ ] Zero competitive badges, streak-shaming messages, or comparison language.

## 30. Dependencies and Open Questions
- Confirm exact denominator treatment for `Exempt` days in `prayer_consistency_pct` (recommended: `OnTime / (TotalDays - ExemptDays)` with clear caption `"Excludes exempt days"`).
