# SCR-09 — Prayer Times

## 1. Screen ID and Name
- **Screen ID:** `SCR-09`
- **Screen Name:** Prayer Times
- **Group:** C. Prayer & Qibla
- **Web Route:** `/prayer`

## 2. Product Purpose
Provide exact daily and date-browsable prayer schedules, live countdown to the next Salah, quick access to Qibla direction, and seamless entry into prayer/Qaza logging and calculation settings.

## 3. Target User
Users checking today's prayer schedule, verifying upcoming sunrise/Maghrib/Fajr times, or planning travel dates.

## 4. Entry Points
- Bottom Tab 3 (`Prayer`) on Android & Mobile Web.
- Desktop Sidebar (`Prayer Times`).
- `SCR-06` (Home Dashboard) -> Next Prayer Hero.
- Prayer alarm notification tap.

## 5. Exit Points
- **Qibla Quick Action:** `SCR-12` (Qibla Compass).
- **Log Prayers / History:** `SCR-10` (Prayer Tracker).
- **Qaza Ledger:** `SCR-11` (Qaza Tracker).
- **Gear / Method Pill:** `SCR-13` (Prayer Settings).
- **Location Pill:** `SCR-04` (Location Setup).

## 6. Information Hierarchy
1. **Top Bar:** Location pill (`Dhaka, BD` -> `SCR-04`), Qibla shortcut button (`SCR-12`), Settings gear (`SCR-13`).
2. **Next Prayer Hero Banner:** Current/Next prayer name, tabular countdown (`01:24:36`), and exact start time + calculation method caption (`"Karachi · Hanafi"`).
3. **Date Switcher:** `< Previous Day | Today (Hijri + Gregorian) | Next Day >` + quick `"Jump to Today"` reset pill.
4. **Daily Timetable List:** `Fajr`, `Sunrise (Shuruq)`, `Dhuhr`, `Asr`, `Maghrib`, `Isha` (plus optional `Tahajjud / Last Third of Night` subtle footnote) with per-prayer alarm status indicator and quick check-off toggle!
5. **Contextual Action Strip:** Direct calm navigation links to `Prayer Tracker` (`SCR-10`) and `Qaza Tracker` (`SCR-11`).

## 7. Detailed Layout Description
Focused vertical timetable on Android; clean 2-column layout on Desktop Web (left `Prayer Hero` + `Quick Tools`; right crisp `Timetable` + `Prohibited/Makruh Window` informational notes if enabled). Uses subtle `accent.tint` highlight on the single active/next prayer row rather than heavy gradient cards on every row.

## 8. Component Placement
- Header: `LocationChip` + `IconButton(Compass)` + `IconButton(Settings)`.
- Hero: `NextPrayerCountdownCard` (restrained botanical emerald surface).
- Stepper: `DateNavigatorBar` (supports Hijri + Gregorian date display).
- List: `PrayerTimeRow` x6 (Icon/Sun phase, Prayer Name, Time `tabular-nums`, inline Bell toggle, inline Check status icon).
- Footer Strip: `InlineActionLinks` (`Prayer Tracker ->`, `Qaza Tracker ->`).

## 9. Typography Rules
- Countdown: `displayLg` (`32px`, `tabular-nums`).
- Prayer Names: `bodyLg` SemiBold; Active prayer highlighted in `brand.primary` (Light) / `accent.text` (Dark).
- Times: `headingMd` (`18px`, `tabular-nums`).

## 10. Color and Surface Usage
- Active/next prayer row shifts tonally to `surface.primary` (`lg` radius, zero border) with a subtle `3px` pill-ended leading accent bar in `accent.decorative` (`#B69A61` / `#D7BF87`); passed prayers render cleanly in `text.secondary`.

## 11. Light Theme Behavior
`#F5F1E8` canvas, `#174B3B` hero banner, `#FFFCF5` active prayer row, `#192D25` text.

## 12. Dark Theme Behavior
`#102E28` canvas, `#193B33` hero banner, `#D7BF87` countdown & active highlight.

## 13. Primary Actions
- Toggle individual prayer reminder bell inline (persists to `SCR-13` alarm config).
- Tap any prayer row's check indicator to quickly mark `On Time` / `Late` or open `SCR-10` for full status.

## 14. Secondary Actions
- Browse forward/back by date (up to ±1 year locally computed).
- Open `SCR-12` (Qibla Compass), `SCR-11` (Qaza Tracker), `SCR-13` (Prayer Settings).

## 15. Interactions and Gestures
- Horizontal swipe or `< / >` tap advances day; `"Today"` pill snaps immediately back to current date.
- Tapping Sunrise shows subtle info tooltip noting *Shuruq* marks the end of Fajr time (not a prayer alarm by default, unless user enables Sunrise alert in `SCR-13`).

## 16. Navigation Behavior
Root of Tab 3 (`Prayer`). Preserves viewed date while navigating to `SCR-13` and recalculates upon return if method/location changed.

## 17. Data Requirements
- Pure local deterministic calculation in `@niyyahra/domain` (`adhan`-compatible astronomical engine) using user's `lat`, `lon`, `timezone`, `calc_method`, `madhhab`, `high_latitude_rule`, and manual prayer minute adjustments.
- Reads today's `prayer_logs` and `prayer_alarm_prefs`.

## 18. Loading State
Sub-10ms pure computation; zero network spinner.

## 19. Empty State
Only if location was never set: centered prompt `"Location needed to calculate prayer times"` -> `SCR-04`.

## 20. Error State
If device clock/timezone appears invalid or polar high-latitude edge occurs without rule: displays calm warning with link to `SCR-13` High Latitude Adjustment.

## 21. Offline State
100% functional offline indefinitely (computed mathematically on device).

## 22. Permission-Denied State
If Android exact alarm permission (`SCHEDULE_EXACT_ALARM`) is revoked, tapping an inline bell displays calm modal explaining how to grant exact alarms in Android Settings so Adhan fires reliably on time.

## 23. Android-Specific Behavior
Inline bell toggle schedules/cancels exact local `AlarmManager` / `notifee` triggers immediately.

## 24. Mobile Web Behavior
Shows schedule and live countdown accurately; alarm bell column informs user gently that reliable background Adhan alarms require the Android app (offers Web browser tab/PWA notifications where supported).

## 25. Tablet Behavior
Side-by-side `Hero + Quick Tracker` (left) and `Full Schedule` (right).

## 26. Desktop Behavior
`960px` two-column workspace: left column holds Next Prayer Hero, Qibla bearing summary (`"277.6° W — Dhaka"`), and Quick Log; right column shows full timetable + monthly printable/viewable schedule drawer link.

## 27. Accessibility Requirements
- Each prayer row reads full semantic context: `"Asr, 4:32 PM, reminder enabled, not yet logged"`.
- Tabular numerals prevent screen jitter.

## 28. Analytics Events
- `prayer_times_viewed` (`date_offset_days`)
- `prayer_alarm_toggled` (`prayer_name`, `enabled`)

## 29. Acceptance Criteria
- [ ] Prayer times calculate identically offline and online across `@niyyahra/domain` on Web and Android.
- [ ] Changing Madhhab or Method in `SCR-13` updates `SCR-09` immediately upon return.
- [ ] Sunrise is clearly distinguished from the 5 obligatory prayers.

## 30. Dependencies and Open Questions
- Verify exact angle preset for Islamic Foundation Bangladesh (`18° / 18°` vs Karachi `18° / 18°` or regional adjustment).
