# SCR-28 — Islamic Calendar

## 1. Screen ID and Name
- **Screen ID:** `SCR-28`
- **Screen Name:** Islamic Calendar
- **Group:** G. Islamic Planner
- **Web Route:** `/planner/calendar`

## 2. Product Purpose
Provide a synchronized Hijri & Gregorian monthly calendar highlighting key Islamic dates (*Ramadan, Eid, Ashura, Arafah, White Days*) with transparent moon-sighting offset adjustments and direct access to NIYYAHRA's worship planners.

## 3. Target User
Users checking Hijri dates, planning White Days (*Ayyam al-Bid*) fasting, or navigating to Ramadan, Khatam, and Zakat planners.

## 4. Entry Points
- `SCR-06` (Home Dashboard) -> Hijri Date Pill or Planner hub.
- `SCR-32` (Profile) -> Islamic Planners.
- Desktop Sidebar -> `Islamic Calendar`.

## 5. Exit Points
- `Ramadan Planner` -> `SCR-29`.
- `Khatam Planner` -> `SCR-30`.
- `Zakat Calculator` -> `SCR-31`.
- Tap any date -> inspect Hijri/Gregorian equivalence & prayer times summary (`SCR-09`).

## 6. Information Hierarchy
1. **Top Bar:** `Islamic Calendar` + `Today` quick reset + Hijri Offset Adjustment button (`±2 days`).
2. **Active Month Header:** Hijri Month & Year (`Ramadan 1447 AH`) paired cleanly with Gregorian span (`Feb – Mar 2026`).
3. **Interactive Monthly Grid:** Clean 7-column editorial calendar displaying both Hijri day (primary) and Gregorian day (subtle corner numeral), marking White Days (`13, 14, 15` Hijri) and notable Islamic dates with understated gold/emerald dots.
4. **Selected Date Detail Strip:** Shows exact dual date, notable Islamic significance if any, and fasting/prayer context.
5. **Planner Suite Links:** Clean borderless tonal rows launching `Ramadan Planner` (`SCR-29`), `Khatam Planner` (`SCR-30`), and `Zakat Calculator` (`SCR-31`).

## 7. Detailed Layout Description
Clean editorial calendar matrix on `surface.primary` with generous cell spacing (`>= 44x44px` day cells), zero noisy clutter inside grid cells (only Hijri number, small Gregorian number, and at most 1 subtle indicator dot). Below the grid sit the selected-day note and direct links to the three specialized planners.

## 8. Component Placement
- Header: `StackHeader` + `TextButton(Today)` + `IconButton(Hijri Offset)`.
- Month Nav: `MonthStepperBar` (`< Ramadan 1447 AH >`).
- Grid: `DualCalendarGrid` (7 columns, zero borders, generous spacing and circular active pills).
- Selected Info: `SelectedDateSummaryRow`.
- Planner Hub: `EditorialLinkRow` x3 (`SCR-29`, `SCR-30`, `SCR-31`).

## 9. Typography Rules
- Hijri Day Number: `bodyLg` SemiBold `tabular-nums`.
- Gregorian Sub-number: `10px` (`text.secondary`, `tabular-nums`).

## 10. Color and Surface Usage
- **Selected Day:** Solid `brand.primary` circle (`#174B3B` Light / `#D7BF87` Dark) with `brand.onPrimary` text.
- **Today Pill:** Tonal `accent.tint` circle (`#F2EBDC` Light / `#23473E` Dark) with `accent.text` bold numeral (zero outline border).
- **White Days / Notable Dates:** Subtle `accent.decorative` dot (`4px`) beneath numeral + legend row underneath calendar.

## 11. Light Theme Behavior
`#F5F1E8` canvas, `#FFFCF5` calendar surface, `#174B3B` active selection, `#B69A61` notable-date dots.

## 12. Dark Theme Behavior
`#102E28` canvas, `#193B33` calendar surface, `#D7BF87` active selection & dots.

## 13. Primary Actions
- Browse Hijri months forward/backward.
- Adjust Hijri moon-sighting offset (`-2`, `-1`, `0`, `+1`, `+2` days) with clear disclaimer: `"Astronomical Umm al-Qura estimate. Follow local crescent sighting announcements."`
- Launch `SCR-29`, `SCR-30`, or `SCR-31`.

## 14. Secondary Actions
- Filter/view annual list of Upcoming Significant Dates (`1 Muharram`, `10 Muharram Ashura`, `1 Ramadan`, `Laylat al-Qadr nights`, `9 Dhul Hijjah Arafah`, `Eids`).
- Jump to `SCR-09` Prayer Times for selected date.

## 15. Interactions and Gestures
- Swipe left/right on calendar grid moves across Hijri months.

## 16. Navigation Behavior
Root entry into the Planner suite; preserves offset preference globally across `SCR-06`, `SCR-09`, and `SCR-29`.

## 17. Data Requirements
- Deterministic Umm al-Qura / tabular Hijri conversion engine in `@niyyahra/domain` + user `hijri_offset_days` preference (`-2..+2`).

## 18. Loading State
Instant mathematical calculation (`< 15ms`).

## 19. Empty State
For dates with no special milestone: cleanly displays `"Regular day"` + prayer/fasting window note (e.g., `"Monday — Sunnah fasting day"` if Mon/Thu!).

## 20. Error State
Clamped safe date range (`1350 AH – 1500 AH`) prevents invalid out-of-range conversions.

## 21. Offline State
100% functional offline.

## 22. Permission-Denied State
Not applicable.

## 23. Android-Specific Behavior
Supports both LTR and RTL calendar week-start localization (e.g., Saturday/Sunday/Monday start configurable or locale-matched).

## 24. Mobile Web Behavior
Clean responsive 7-column grid fitting `320px+` screens without text overlap.

## 25. Tablet Behavior
2-column layout: Monthly Calendar left, Upcoming Milestones & Planner Suite right.

## 26. Desktop Behavior
`940px` workspace: Calendar left (`520px`), Selected Day Detail + Notable Dates + Planner Links right (`380px`).

## 27. Accessibility Requirements
- Each calendar cell announces full dual date and markers: `"15 Ramadan 1447, March 4 2026, White Day"`.

## 28. Analytics Events
- `islamic_calendar_viewed` (`hijri_offset_used`)

## 29. Acceptance Criteria
- [ ] Hijri offset (`±2 days`) immediately updates `SCR-28`, `SCR-06`, and `SCR-09`.
- [ ] Disclaimer clearly notes astronomical estimate vs. local moon sighting.
- [ ] All three planner screens (`SCR-29`, `SCR-30`, `SCR-31`) are cleanly reachable.

## 30. Dependencies and Open Questions
- Confirm default week-start preference (`Sunday` vs `Saturday` vs `Monday` in `bn`/`en`/`ar`).
