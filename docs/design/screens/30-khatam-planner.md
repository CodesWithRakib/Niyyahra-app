# SCR-30 — Khatam Planner

## 1. Screen ID and Name
- **Screen ID:** `SCR-30`
- **Screen Name:** Khatam Planner
- **Group:** G. Islamic Planner
- **Web Route:** `/planner/khatam`

## 2. Product Purpose
Help users plan a complete Quran reading (*Khatam*)—whether in 30 days during Ramadan, 60 days, or a custom date—automatically calculating realistic daily pacing and adapting gently when schedules shift.

## 3. Target User
Users aiming to finish reading the Quran intentionally with steady daily structure.

## 4. Entry Points
- `SCR-28` (Islamic Calendar) -> `Khatam Planner`.
- `SCR-19` (Quran Progress) -> `Set Khatam Plan`.
- `SCR-29` (Ramadan Planner) -> `Quran Goal`.
- `SCR-06` (Home Dashboard) -> Active Khatam resume line.

## 5. Exit Points
- `Read Today's Portion` -> `SCR-15` (Quran Reader at current unread page/Surah!).
- `View Full Surah Progress` -> `SCR-19` (Quran Progress).
- Back -> `SCR-28` / `SCR-19`.

## 6. Information Hierarchy
1. **Top Bar:** `Khatam Planner` + `Edit / Reset Plan` button.
2. **Active Plan Hero:** Circular or linear progress (`18 of 30 Days · 362 / 604 Pages`) + calm pacing badge (`"On pace · 20 pages/day"` or `"Adjusted pace · 22 pages/day"`).
3. **Today's Reading Assignment:** Clear concrete scope (`"Today: Juz 19 · Page 362–381"` or `Surah Al-Furqan 25:21 -> Ash-Shu'ara 26:227`) + prominent CTA `Read Today's Portion ->` (`SCR-15`).
4. **Plan Configuration / Adjuster:** Start from (`Beginning` vs `Current Reading Progress`), Target Date (or preset: `30 Days`, `60 Days`, `90 Days`, `6 Months`), Reading Unit (`Pages (604)` | `Juz (30)` | `Ayahs (6,236)`).
5. **Gentle Recalculate Action:** If behind schedule, offers one-tap `"Rebalance Pace to Target Date"` or `"Extend Target Date"` without shaming alerts!

## 7. Detailed Layout Description
Focused planner canvas on `bg.canvas`. If no plan exists yet, shows a calm setup form with real-time daily target preview (`"Finish in 45 days = ~13.4 pages/day"`). Once active, the screen elevates **Today's Assignment** cleanly on `surface.primary` with a single `Read Today's Portion` CTA and quiet milestone timeline underneath.

## 8. Component Placement
- Header: `StackHeader` + `TextButton(Edit Plan)`.
- Progress Block: `LinearKhatamMeter` + `StatPair` (`Completed`, `Remaining`, `Daily Target`).
- Today Assignment Card: `SurfaceContainer` (`Today's Portion`, Surah/Page span, `PrimaryButton("Read Now -> SCR-15")`, `SecondaryButton("Mark Today Complete")` for physical Mushaf readers!).
- Setup / Adjust Form: `DatePicker` / `DurationPresets`, `StartingPointRadio`, `RecalculateBanner` (shown gently if behind).

## 9. Typography Rules
- Daily Target & Page Ranges: `headingMd` `tabular-nums`.

## 10. Color and Surface Usage
- Behind-pace notice uses calm `status.infoBg` (never angry red!) offering flexible pace adjustment.

## 11. Light Theme Behavior
`#F5F1E8` canvas, `#FFFCF5` assignment block, `#174B3B` progress fill & `Read Now` CTA.

## 12. Dark Theme Behavior
`#102E28` canvas, `#193B33` assignment block, `#D7BF87` progress fill & CTA.

## 13. Primary Actions
- Create a Khatam plan (by target date or duration preset).
- Tap **Read Now** -> opens `SCR-15` directly at the exact start of today's unread portion!
- Tap **Mark Today Complete** (for users reading from a physical printed Quran who still want NIYYAHRA to track their plan!).

## 14. Secondary Actions
- Rebalance daily pace or extend end date.
- Archive completed Khatam (keeps a quiet private milestone log) and start a new Khatam.

## 15. Interactions and Gestures
- Changing duration preset (`30 / 60 / 90 days`) updates estimated daily pages/Ayahs live before saving.

## 16. Navigation Behavior
Syncs automatically with reading sessions logged in `SCR-15` and `SCR-19`.

## 17. Data Requirements
- Local SQLite `khatam_plans` (`id`, `title`, `start_date`, `target_date`, `unit_type`, `total_units`, `completed_units`, `status`) synced with `quran_ayah_progress`.

## 18. Loading State
Immediate local calculation (`< 20ms`).

## 19. Empty State
Before creating first plan: clean setup wizard `"Set a calm, achievable pace to complete the Quran."` with preset buttons (`30 Days`, `60 Days`, `90 Days`, `Custom Date`).

## 20. Error State
Prevents selecting a past target date (`"Please choose today or a future date"`).

## 21. Offline State
100% functional offline; syncs plan state when signed in.

## 22. Permission-Denied State
Not applicable.

## 23. Android-Specific Behavior
Optional daily Khatam reading reminder notification configured cleanly via Android local scheduler.

## 24. Mobile Web Behavior
Clean single-column layout; sticky `Read Today's Portion` CTA.

## 25. Tablet Behavior
2-column layout: Today's Assignment & Progress left, Pace Schedule & Settings right.

## 26. Desktop Behavior
`920px` layout: Today's Assignment + Milestone Timeline left; Plan Editor & Quran Progress link right.

## 27. Accessibility Requirements
- Progress bar and daily reading span announced cleanly with exact Surah and Page numbers.

## 28. Analytics Events
- `khatam_plan_created` (`duration_days`, `unit_type`)
- `khatam_portion_completed`

## 29. Acceptance Criteria
- [ ] Reading pages in `SCR-15` advances active Khatam plan automatically.
- [ ] Physical Mushaf readers can mark daily portions complete cleanly.
- [ ] Falling behind offers calm pace rebalancing without punitive red warnings.

## 30. Dependencies and Open Questions
- Confirm default Mushaf page-to-Ayah lookup table (`604` pages) in `@niyyahra/domain`.
