# SCR-11 — Qaza Tracker

## 1. Screen ID and Name
- **Screen ID:** `SCR-11`
- **Screen Name:** Qaza Tracker
- **Group:** C. Prayer & Qibla
- **Web Route:** `/prayer/qaza`

## 2. Product Purpose
Help users privately inventory missed obligatory prayers (*Qaza*)—whether a single recent prayer or multi-year historical obligations—and gently track each prayer completed without overwhelm or guilt.

## 3. Target User
Users keeping track of recent missed prayers or systematically making up historical Qaza prayers over months/years.

## 4. Entry Points
- `SCR-09` (Prayer Times) -> `Qaza Tracker`.
- `SCR-10` (Prayer Tracker) -> `View Qaza` or `Add to Qaza`.

## 5. Exit Points
- Back to `SCR-09` / `SCR-10`.

## 6. Information Hierarchy
1. Top Bar (`Qaza Tracker` + `History / Log` sheet trigger).
2. **Calm Total Summary:** Large clean numeric readout (`12` remaining Qaza prayers) + quiet encouraging subtitle (`"Every prayer returned is a step forward."`).
3. **Per-Prayer Breakdown Rows (`Fajr`, `Dhuhr`, `Asr`, `Maghrib`, `Isha`, plus optional `Witr` for Hanafi users!):** Each row displays prayer name, remaining count (`tabular-nums`), `-1 Completed` button, and `+1 Missed` button.
4. **Bulk Setup / Estimator Helper:** Collapsible `"Estimate Multi-Year Qaza"` button (lets user enter years/months to add structured counts cleanly, or set exact starting balances).
5. **Recent Activity Log:** Calm chronological feed of completed/added Qaza entries with undo support.

## 7. Detailed Layout Description
Quiet editorial ledger on `bg.canvas`. Avoids oversized circular game counters. Total remaining count sits cleanly at the top with generous margins, followed by a `surface.primary` structured 5–6 row ledger where each prayer has crisp `-1` (Done) and `+1` (Add) stepper controls (`48x48dp` targets).

## 8. Component Placement
- Header: `StackHeader` + `IconButton(Setup / Estimator)`.
- Hero Metric: `CenteredMetricHeader` (Total Remaining + optional completion pace note).
- Ledger: `QazaPrayerRow` x5/6 (Prayer label, count, `-1` primary subtle button, `+1` secondary button).
- Secondary Action: `SecondaryPillButton(Bulk Add / Year Estimator)` -> opens clean borderless modal sheet.
- History List: `ActivityLogList` (recent 10 entries + `View All`).

## 9. Typography Rules
- Total Remaining Count: `displayLg` (`36px`, `tabular-nums`).
- Per-Prayer Counts: `headingLg` (`22px`, `tabular-nums`).

## 10. Color and Surface Usage
- `-1 Completed` uses `status.successBg` / `brand.primary` tint so completing a make-up prayer feels calmly rewarding.
- Zero critical red badges on large Qaza numbers (a user entering `1,825` prayers from 5 years must feel encouraged, never judged!).

## 11. Light Theme Behavior
`#F5F1E8` canvas, `#FFFCF5` ledger rows, `#174B3B` primary actions & decrement highlight.

## 12. Dark Theme Behavior
`#102E28` canvas, `#193B33` ledger rows, `#D7BF87` accents, `#8FD4B4` completed decrement feedback.

## 13. Primary Actions
- Tap **-1 Completed** on a prayer row -> decrements remaining count by `1` (clamped at `0`) and appends a `completed` event to `qaza_history`.
- Tap **+1** to add a newly missed prayer.

## 14. Secondary Actions
- **Bulk Setup / Year Estimator:** Enter number of days/months/years (or manual counts per prayer) to initialize or adjust balances.
- **Undo Last Action:** Immediate toast `"Marked 1 Fajr Qaza completed — Undo"`.
- **Witr Toggle:** Automatically includes `Witr` row if Madhhab = `Hanafi` (or user toggles `Track Witr Qaza`).

## 15. Interactions and Gestures
- Long-press or Edit tap on individual prayer count allows typing an exact integer directly without tapping `+1` 500 times.
- Confirmation prompt before resetting/clearing all Qaza history.

## 16. Navigation Behavior
Stack screen under Prayer tab; modal sheet for Bulk Estimator & Full History.

## 17. Data Requirements
- Local SQLite `qaza_balances` (`prayer_name`, `remaining_count`, `updated_at`) + `qaza_events` (`id`, `prayer_name`, `delta`, `reason`, `occurred_at`, `sync_status`).
- Event-sourced deltas ensure multi-device sync never drops a `-1` tap!

## 18. Loading State
Instant local SQLite read (`< 20ms`).

## 19. Empty State
When all balances are `0`: calm centered message `"No missed prayers recorded"` with two quiet actions: `Set Starting Qaza Balance` (for historical make-up) and `Back to Prayer Times`.

## 20. Error State
Inline retry if local SQLite transaction fails.

## 21. Offline State
100% functional offline; event deltas sync cleanly when online.

## 22. Permission-Denied State
Not applicable.

## 23. Android-Specific Behavior
Gentle tactile haptic feedback on `-1 Completed`.

## 24. Mobile Web Behavior
Clean stacked rows; full numeric keypad on bulk estimator inputs.

## 25. Tablet Behavior
2-column split: Ledger left, Recent History & Estimator right.

## 26. Desktop Behavior
`880px` layout with Ledger & Estimator left, and full scrollable History log right.

## 27. Accessibility Requirements
- Buttons explicitly labeled `"Complete one Fajr Qaza prayer, currently 3 remaining"`.
- Live region announces updated remaining count after `-1` / `+1`.

## 28. Analytics Events
- Strictly **no** personal Qaza counts transmitted in analytics! Optional boolean `qaza_feature_used` only if telemetry enabled.

## 29. Acceptance Criteria
- [ ] `-1` / `+1` updates balance and writes immutable delta event in `qaza_events`.
- [ ] Hanafi Witr option is supported cleanly.
- [ ] Bulk Estimator supports entering years/days cleanly without tedious tapping.
- [ ] Zero red warning colors or judgmental messaging when counts are high.

## 30. Dependencies and Open Questions
- Confirm default inclusion of Witr when Madhhab is set to Hanafi (`SCR-05` / `SCR-13`).
