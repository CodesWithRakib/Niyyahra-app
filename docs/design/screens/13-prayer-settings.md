# SCR-13 — Prayer Settings

## 1. Screen ID and Name
- **Screen ID:** `SCR-13`
- **Screen Name:** Prayer Settings
- **Group:** C. Prayer & Qibla
- **Web Route:** `/prayer/settings`

## 2. Product Purpose
Provide complete, transparent control over prayer time calculation methods, juristic rules, manual minute adjustments, high-latitude fallbacks, and per-prayer notification/Adhan behavior.

## 3. Target User
Users matching local mosque timetables, travelers adjusting locations, and Android users tuning Adhan alerts.

## 4. Entry Points
- `SCR-09` (Prayer Times) -> Settings gear.
- `SCR-34` (Settings) -> `Prayer & Notifications`.
- `SCR-08` (Notifications Center) -> Settings shortcut.

## 5. Exit Points
- Back to `SCR-09` / `SCR-34` (all changes auto-save and immediately recompute schedules).
- `Location` row -> `SCR-04` (Location Setup).

## 6. Information Hierarchy
1. **Location & Timezone** (`City, Country`, `GPS vs Manual` indicator -> taps to `SCR-04`).
2. **Calculation Rules:** Calculation Method (with Fajr/Isha angles displayed), Asr Juristic Method (`Standard` vs `Hanafi`), High-Latitude Rule (`Middle of the Night`, `One-Seventh`, `Angle-Based`), Manual Minute Offsets (`Fajr .. Isha ±30m`).
3. **Notifications & Adhan (Android / Web differentiated):** Master toggle, per-prayer alert mode (`Silent` | `Notification Only` | `Chime` | `Adhan` on Android), Pre-prayer reminder offset (`e.g., 10 min before`), Android Battery/Exact Alarm Health Check row.
4. **Tracker Preferences:** Optional `Show Exempt Status` toggle, `Auto-prompt Qaza on Missed`.

## 7. Detailed Layout Description
Structured editorial preference list on `bg.canvas` grouped into 4 quiet borderless tonal sections (`surface.primary` blocks separated by `20px` spacing). Avoids nesting modals unnecessarily except for clean picker sheets (Calculation Method, Manual Offsets, Adhan Sound preview).

## 8. Component Placement
- Header: `StackHeader` (`Prayer Settings`).
- Section 1 (`Location`): `NavigationRow` -> `SCR-04`.
- Section 2 (`Calculation`): `PickerRow` (Method), `PickerRow` (Madhhab), `PickerRow` (High Latitude), `ActionRow` (`Manual Adjustments` sheet).
- Section 3 (`Notifications`): `ToggleRow` (Master), `PrayerAlertConfigList` (5 rows + Sunrise optional), `DeviceHealthRow` (Android Exact Alarm & Battery Optimization check).
- Section 4 (`Tracking`): `ToggleRow` (`Show Exempt Status`, `Prompt Qaza when Missed`).

## 9. Typography Rules
- Section Labels: `label` (`12px` uppercase tracked `text.secondary`).
- Row Title: `bodyMd` (`15px`); Current Value: `bodyMd` (`text.secondary` / `accent.text`).

## 10. Color and Surface Usage
- Healthy Android alarm status: `status.successBg` + `status.successText` (`"Exact prayer alarms active"`).
- Restricted battery/alarm permission: `status.warningBg` + `status.warningText` with `"Fix now"` link to OS settings.

## 11. Light Theme Behavior
`#F5F1E8` canvas, `#FFFCF5` preference groups, `#174B3B` switches & active selections.

## 12. Dark Theme Behavior
`#102E28` canvas, `#193B33` preference groups, `#D7BF87` switches & active values.

## 13. Primary Actions
- Select Calculation Method / Madhhab -> immediately updates local preference and triggers 7-day alarm reschedule.
- Preview and pick Adhan / gentle chime sound (Android).

## 14. Secondary Actions
- Fine-tune individual prayer offsets (`-30` to `+30` minutes) to match local Jamaat/mosque schedule.
- Run Android `"Test Prayer Notification"` button.

## 15. Interactions and Gestures
- Audio preview inside Adhan picker plays a 5-second clip and stops cleanly on dismiss.

## 16. Navigation Behavior
Auto-saves on every change; back navigation immediately reflects recalculated times on `SCR-09` and `SCR-06`.

## 17. Data Requirements
- Local SQLite `prayer_preferences` + `prayer_alarm_prefs`.
- Triggers `@niyyahra/domain` schedule recalculation + Android `AlarmScheduler.rescheduleNext7Days()`.

## 18. Loading State
None (instant local state).

## 19. Empty State
Not applicable.

## 20. Error State
If OS denies exact alarm scheduling during test, displays clear troubleshooting link.

## 21. Offline State
100% functional offline (bundled Adhan audio files & pure local calculation).

## 22. Permission-Denied State
Displays explicit Android health banner if `POST_NOTIFICATIONS` or `SCHEDULE_EXACT_ALARM` is disabled, with direct button to Android App Info / Alarms & Reminders settings.

## 23. Android-Specific Behavior
Includes **Alarm Reliability Diagnostics** (`Exact Alarm Permission`, `Battery Optimization Exemption Guidance`, `Test Notification`)—critical because OEM Android skins (Xiaomi/Samsung/Vivo) aggressively kill background prayer alarms.

## 24. Mobile Web Behavior
Replaces Adhan Alarm Health section with honest Web Notification status (`"Browser alerts require active/PWA context"`).

## 25. Tablet Behavior
Centered `640px` editorial settings column.

## 26. Desktop Behavior
`760px` structured preference sections with inline dropdowns/modals instead of mobile bottom sheets.

## 27. Accessibility Requirements
- All switches have clear `role="switch"` and descriptive labels including current state.
- Audio preview button clearly announces `"Play sample"` / `"Stop sample"`.

## 28. Analytics Events
- `prayer_method_changed` (`method`, `madhhab`)
- `prayer_test_notification_triggered`

## 29. Acceptance Criteria
- [ ] Changing method, Madhhab, or manual offsets triggers immediate recalculation and Android alarm rescheduling.
- [ ] Android Alarm Reliability card accurately detects missing `SCHEDULE_EXACT_ALARM` / notification permissions.
- [ ] Web platform accurately reflects Web notification capabilities without exposing broken Android-only alarm controls.

## 30. Dependencies and Open Questions
- Confirm bundled default Adhan / soft chime audio assets and their licensing (`DEC-002`).
