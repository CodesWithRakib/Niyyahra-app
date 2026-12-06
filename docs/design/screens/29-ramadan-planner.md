# SCR-29 — Ramadan Planner

## 1. Screen ID and Name
- **Screen ID:** `SCR-29`
- **Screen Name:** Ramadan Planner
- **Group:** G. Islamic Planner
- **Web Route:** `/planner/ramadan`

## 2. Product Purpose
Help users prepare for and peacefully organize their Ramadan worship—tracking daily fasting status, Suhoor/Iftar windows from local prayer times, Taraweeh/Qiyam prayers, daily Sadaqah/charity intentions, and Last 10 Nights readiness without performative guilt.

## 3. Target User
Users planning before Ramadan (`Shaban`), actively observing Ramadan, or tracking missed fasting days (*Qaza*) afterward.

## 4. Entry Points
- `SCR-28` (Islamic Calendar) -> `Ramadan Planner`.
- `SCR-06` (Home Dashboard) -> Seasonal Ramadan spotlight (visible during Shaban/Ramadan) or Planner hub.
- `SCR-08` (Notifications Center) -> Ramadan preparation reminder.
- Desktop Sidebar -> `Ramadan Planner`.

## 5. Exit Points
- `Quran Khatam Goal` -> `SCR-30` (Khatam Planner).
- `Zakat Calculation` -> `SCR-31` (Zakat Calculator).
- Back -> `SCR-28` / `SCR-06`.

## 6. Information Hierarchy
1. **Top Bar:** `Ramadan Planner` + Hijri Year selector (`1447 AH` / `1448 AH`).
2. **Suhoor & Iftar Timing Strip:** Automatically computed from `SCR-09` local coordinates (`Suhoor Ends / Fajr` and `Iftar / Maghrib` with calm countdown when in Ramadan, or `"Starts in ~X days"` pre-Ramadan).
3. **30-Day Fasting Tracker Grid (3 rows x 10 or clean 30-day list):** Allows tapping any day `1–30` to log `Fasted` | `Exempt (Travel/Health)` | `Missed (Needs Qaza)` | `Made Up`—keeping Qaza fast count visible privately!
4. **Daily Ramadan Worship Checklist:** `Taraweeh / Qiyam`, `Daily Quran Portion` (linked to `SCR-30`), `Daily Sadaqah / Kindness`, `Evening Dua Before Iftar`.
5. **Last 10 Nights & Eid Readiness Section:** Quiet checklist for *Laylatul Qadr* Duas (`Allahumma innaka 'afuwwun...` linking to `SCR-25`) and *Zakat al-Fitr* reminder.

## 7. Detailed Layout Description
Structured seasonal planner on `bg.canvas`. Top timing strip sits cleanly on elevated `surface.primary`; the 30-day grid uses calm restrained numbered cells (`40x40px`) rather than loud trophy counters; below sits today's expandable checklist and direct bridge links to `SCR-30` Khatam and `SCR-31` Zakat.

## 8. Component Placement
- Header: `StackHeader` + `YearDropdown(1447 AH)`.
- Timing Banner: `SuhoorIftarStrip` (`Fajr` & `Maghrib` times + countdown).
- Fasting Tracker: `Ramadan30DayGrid` + `FastSummaryCaption` (`22 Fasted · 2 Remaining Qaza`).
- Daily Worship: `ChecklistBlock` (`Taraweeh`, `Quran`, `Charity`, `Iftar Dua`).
- Action Links: `LinkRow(Khatam Plan)` + `LinkRow(Zakat Calculator)`.

## 9. Typography Rules
- Suhoor/Iftar Times: `headingMd` `tabular-nums`.
- Day Cells `1–30`: `bodySm` SemiBold `tabular-nums`.

## 10. Color and Surface Usage
- `Fasted`: `status.successBg` + `status.successText`.
- `Exempt`: soft `status.infoBg` (calm slate-blue, zero stigma).
- `Missed`: neutral `surface.subtle` + subtle dot indicator (reminds gently in Qaza summary).

## 11. Light Theme Behavior
`#F5F1E8` canvas, `#FFFCF5` timing & checklist surfaces, `#174B3B` fasted states, `#B69A61` Last 10 Nights highlight.

## 12. Dark Theme Behavior
`#102E28` canvas, `#193B33` surfaces, `#D7BF87` Suhoor/Iftar highlight & accents.

## 13. Primary Actions
- Tap any Ramadan day (`1–30`) -> opens compact inline popover/sheet to mark Fasting status (`Fasted`, `Exempt`, `Missed`, `Qaza Completed`) + optional private note.
- Check off daily Ramadan habits (Taraweeh, Charity, Iftar Dua).

## 14. Secondary Actions
- Jump directly to `SCR-30` (Khatam Planner) or `SCR-31` (Zakat Calculator).
- Configure Suhoor/Iftar reminder offset in `SCR-13`.

## 15. Interactions and Gestures
- Outside Ramadan month, screen defaults smoothly to **Preparation / Post-Ramadan Qaza Review Mode** (never shows an empty dead screen!).

## 16. Navigation Behavior
Persists year selection (`1447 AH` vs previous years) so users can track Qaza fasts across years!

## 17. Data Requirements
- Local SQLite `ramadan_plans` (`hijri_year`, `start_date_override`), `ramadan_day_logs` (`hijri_year`, `day_num`, `fast_status`, `taraweeh`, `charity`, `notes`).
- Local prayer calculation for daily Suhoor/Iftar across the 30 days.

## 18. Loading State
Immediate local computation (`< 30ms`).

## 19. Empty State
Before user starts logging: `"Welcome to Ramadan 1447 AH"` + quiet CTA `Set Up Ramadan Plan` (confirms local Ramadan 1 date / Hijri offset and links Khatam goal).

## 20. Error State
If location is missing for Suhoor/Iftar times: shows inline prompt `"Set your city for accurate Suhoor & Iftar times"` -> `SCR-04`.

## 21. Offline State
100% functional offline.

## 22. Permission-Denied State
Not applicable.

## 23. Android-Specific Behavior
Grid cells maintain `>= 44dp` tap targets (`6` columns x `5` rows on narrow screens).

## 24. Mobile Web Behavior
`6` columns x `5` rows on `375px` screens; clean stacked checklist below.

## 25. Tablet Behavior
`10` columns x `3` rows grid + side-by-side daily checklist.

## 26. Desktop Behavior
`940px` workspace: `10x3` interactive Ramadan Grid + Selected Day Fasting Editor left; Daily Worship Checklist & Quick Links right.

## 27. Accessibility Requirements
- Each day cell announces `"Ramadan Day 14, Fasted"` or `"Ramadan Day 21, Unlogged"`.

## 28. Analytics Events
- `ramadan_planner_viewed` — never logs individual `Exempt` or `Missed` fasting statuses externally!

## 29. Acceptance Criteria
- [ ] Suhoor and Iftar times derive accurately from user's `SCR-04`/`SCR-13` settings.
- [ ] `Exempt` and `Missed` fasts track Qaza count privately without judgmental colors.
- [ ] Multi-year support allows completing Ramadan fast Qaza after Eid.

## 30. Dependencies and Open Questions
- Confirm local Ramadan Day 1 manual override option (`±2 days`) synced with `SCR-28`.
