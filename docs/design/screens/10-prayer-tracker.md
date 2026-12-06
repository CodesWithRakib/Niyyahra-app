# SCR-10 — Prayer Tracker

## 1. Screen ID and Name
- **Screen ID:** `SCR-10`
- **Screen Name:** Prayer Tracker
- **Group:** C. Prayer & Qibla
- **Web Route:** `/prayer/tracker`

## 2. Product Purpose
Enable private, calm daily tracking of the 5 obligatory prayers (`On Time`, `Late`, `Missed`, or optional `Exempt`) with weekly consistency awareness and a respectful bridge into Qaza recovery—never using shame or social leaderboards.

## 3. Target User
Users building consistency in daily Salah or gently tracking habits over weeks and months.

## 4. Entry Points
- `SCR-09` (Prayer Times) -> `Prayer Tracker` action.
- `SCR-07` (Daily Overview) -> Prayers section.
- `SCR-33` (Personal Insights) -> `Log / Edit Prayers`.

## 5. Exit Points
- Back to `SCR-09` / `SCR-07`.
- **Log Missed in Qaza:** `SCR-11` (Qaza Tracker).
- **View Monthly Trends:** `SCR-33` (Personal Insights).

## 6. Information Hierarchy
1. Top Bar (`Prayer Tracker` + Month/Year label).
2. Interactive 7-day Week Strip (`S M T W T F S` with quiet completion dots and active selected day).
3. Selected Day Summary (`"4 of 5 Logged · Mon, 24 Mar"`).
4. Five Prayer Logging Rows (`Fajr`, `Dhuhr`, `Asr`, `Maghrib`, `Isha`), each with segmented status selector (`On Time` | `Late` | `Missed` | `Exempt` optional).
5. Monthly Overview Bar (`23 / 31 days logged` or subtle non-judgmental monthly calendar strip) + Link to `SCR-11` Qaza Tracker.

## 7. Detailed Layout Description
Minimalist editorial tracker on `bg.canvas`. Top week selector uses calm circular day pills (`36px`–`44px`) with subtle green fill for completed days and `surface.subtle` fill for unlogged days (zero outline borders). Below, each of the 5 prayers sits in a clean row with full-radius pill buttons for status selection—avoiding heavy card nesting.

## 8. Component Placement
- Header: `StackHeader` (`Prayer Tracker`) + `MonthPickerTrigger`.
- Strip: `WeekCalendarStrip` (horizontal 7-day selector with `< / >` week arrows).
- Main List: `PrayerStatusRow` x5 (Prayer name + scheduled time + segmented status pills).
- Footer Summary: `QuietStatBanner` (Monthly summary + link to `SCR-11` Qaza Tracker and `SCR-33` Insights).

## 9. Typography Rules
- Day numbers and monthly counts use `tabular-nums`.
- Status pill labels: `label` (`12px` SemiBold).

## 10. Color and Surface Usage
- **On Time:** `status.successBg` + `status.successText` (`#174B3B` Light / `#8FD4B4` Dark).
- **Late:** `status.warningBg` + `status.warningText`.
- **Missed:** Calm neutral muted pill (`surface.subtle` + `text.secondary`—deliberately **not** harsh red!) with optional subtle `"Add to Qaza"` prompt.
- **Exempt:** Soft `infoBg` neutral slate/sage pill (respecting privacy for menstruation/travel without forced explanation).

## 11. Light Theme Behavior
`#F5F1E8` canvas, `#FFFCF5` prayer status rows, `#174B3B` active selection & On-Time fill.

## 12. Dark Theme Behavior
`#102E28` canvas, `#193B33` rows, `#D7BF87` active date ring, `#8FD4B4` On-Time state.

## 13. Primary Actions
- Tap a day in the week strip (or select via month modal) to view/log that day.
- Tap `On Time`, `Late`, `Missed`, or `Exempt` on any prayer (tapping active pill again clears back to `Unlogged`).

## 14. Secondary Actions
- When `Missed` is selected, a quiet non-blocking snackbar/inline chip offers `"Add 1 to Qaza Tracker?"` (`Yes` increments `SCR-11` automatically).
- Toggle whether `Exempt` option is visible in Preferences (`SCR-13` / `SCR-34`, enabled gracefully by default or toggleable).

## 15. Interactions and Gestures
- Swipe left/right on the week strip moves across weeks.
- Prevents logging future prayers beyond today (future prayers show muted `"Upcoming"` state).

## 16. Navigation Behavior
Back returns to `SCR-09`; deep-links to `SCR-11` preserve navigation back to `SCR-10`.

## 17. Data Requirements
- Local SQLite `prayer_logs` (`date_iso`, `prayer_name`, `status`, `updated_at`, `sync_status`).
- Triggers update to `qaza_ledger` only when user confirms adding a missed prayer.

## 18. Loading State
Immediate local query (`< 20ms`).

## 19. Empty State
For dates with no logs yet: all 5 rows show clean `Unlogged` neutral `surface.subtle` pills with subtle hint `"Tap a status to log quietly for your own reflection."`

## 20. Error State
If local SQLite write fails, reverts visual pill state and shows inline retry toast.

## 21. Offline State
100% functional offline; queued for cloud sync if signed in.

## 22. Permission-Denied State
Not applicable.

## 23. Android-Specific Behavior
Gentle haptic tick on status selection.

## 24. Mobile Web Behavior
Compact horizontal status pills wrap gracefully on `< 360px` screens without horizontal overflow.

## 25. Tablet Behavior
2-column layout: Monthly calendar grid left, selected day's 5 prayers right.

## 26. Desktop Behavior
`920px` master-detail view: full interactive month calendar on left + selected day's 5-prayer status sheet and quick Qaza link on right.

## 27. Accessibility Requirements
- Status options implemented as accessible radio group (`role="radiogroup"`) per prayer.
- Future dates marked `aria-disabled="true"`.

## 28. Analytics Events
- Never log specific prayer completion statuses (`On Time` vs `Missed`) to external analytics! Only optional anonymized `prayer_tracker_opened` if user has not disabled telemetry (`SCR-36`).

## 29. Acceptance Criteria
- [ ] Marking a prayer `Missed` never displays shaming red error alerts.
- [ ] User can log past dates accurately and clear accidental taps.
- [ ] Optional `Exempt` status supported privately.
- [ ] `Add to Qaza` accurately increments `SCR-11` by 1.

## 30. Dependencies and Open Questions
- Confirm whether `Add to Qaza` should auto-increment via preference or always ask via quiet inline confirmation (recommended: ask inline by default with `"Always add missed prayers to Qaza"` setting in `SCR-13`).
