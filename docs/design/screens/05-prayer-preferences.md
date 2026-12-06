# SCR-05 — Prayer Preferences

## 1. Screen ID and Name
- **Screen ID:** `SCR-05`
- **Screen Name:** Prayer Preferences
- **Group:** A. Onboarding & Setup
- **Web Route:** `/onboarding/prayer`

## 2. Product Purpose
Configure prayer calculation method, juristic Asr school (Madhhab), and initial notification preference with smart regional defaults so the user lands on `SCR-06` Home Dashboard with immediately accurate prayer times.

## 3. Target User
New users finishing onboarding (`SCR-04` -> `SCR-05`).

## 4. Entry Points
- `SCR-04` (Location Setup) -> `Continue`.

## 5. Exit Points
- **Primary CTA (`Finish Setup`):** Marks `onboarding_completed = true` and navigates to `SCR-06` (Home Dashboard), clearing onboarding stack.
- **Back:** Returns to `SCR-04`.

## 6. Information Hierarchy
1. Step indicator (`Step 3 of 3`) + Back button.
2. Title (`Prayer Preferences`) and location context subtitle (`"Recommended defaults for Dhaka, Bangladesh"`).
3. Interactive preference selectors:
   - **Calculation Method** (e.g., Karachi / MWL / ISNA / Umm al-Qura / Egyptian / Singapore / Tehran) — auto-suggested by country from `SCR-04`!
   - **Asr Juristic Method (Madhhab)** (Standard Shafi/Maliki/Hanbali vs. Hanafi — with clear brief explanation of 1x vs. 2x shadow length).
   - **Prayer Reminders Toggle** (on Android: prompts notification permission cleanly; on Web: enables in-app/browser reminder toggle with honest capability note).
4. Live 5-Prayer Preview strip (`Fajr`, `Dhuhr`, `Asr`, `Maghrib`, `Isha`) updating in real time as options change!
5. `Finish Setup` CTA.

## 7. Detailed Layout Description
Focused editorial form with zero card bloat. Preference rows sit cleanly inside a quiet `surface.primary` block with `1px` dividers. Below the selectors sits a minimalist horizontal 5-prayer preview strip so the user immediately verifies that the resulting times match their local mosque before tapping `Finish Setup`.

## 8. Component Placement
- Header: `OnboardingHeader` (`Step 3 of 3`).
- Selectors: `SettingPickerRow` (Calculation Method opens clean bottom sheet / modal selector), `SegmentedControl` or `RadioRow` (Madhhab: Standard / Hanafi), `ToggleRow` (Prayer Notifications).
- Live Preview: `CompactPrayerPreviewStrip` (`5` equal columns showing calculated times for today).
- Footer: `PrimaryButton` (`Finish Setup`).

## 9. Typography Rules
- Live preview times use `tabular-nums` (`13px` SemiBold) so times stay horizontally aligned when toggling Standard vs. Hanafi Asr.

## 10. Color and Surface Usage
- Live Asr preview subtly highlights (`accent.tint`) when Madhhab changes to give immediate cause-and-effect clarity.

## 11. Light Theme Behavior
`#F5F1E8` background, `#FFFCF5` selector block, `#174B3B` active controls & CTA.

## 12. Dark Theme Behavior
`#102E28` background, `#193B33` selector block, `#D7BF87` active controls & CTA.

## 13. Primary Actions
- Select Calculation Method -> opens picker sheet with Fajr/Isha angle details (`18° / 17°`, etc.).
- Toggle Madhhab (`Standard` vs. `Hanafi`).
- Tap **Finish Setup** -> persists preferences, schedules Android prayer alarms if enabled, navigates (`replace`) to `SCR-06`.

## 14. Secondary Actions
- Back to `SCR-04`.
- Fine-tune angles/high-latitude rules later via `SCR-13`.

## 15. Interactions and Gestures
- Changing Calculation Method or Madhhab recalculates the 5-prayer preview instantaneously (`< 10ms` pure JS math via `@niyyahra/domain`).
- Enabling Notifications on Android 13+ triggers `POST_NOTIFICATIONS` OS prompt gracefully.

## 16. Navigation Behavior
`Finish Setup` replaces entire onboarding navigation stack so hardware Back on `SCR-06` never re-enters `SCR-05`.

## 17. Data Requirements
- Regional default mapping table (e.g., Bangladesh/Pakistan/India -> University of Islamic Sciences Karachi + Hanafi suggestion; North America -> ISNA; UK/Europe -> MWL; Saudi -> Umm al-Qura) — strictly labeled *"Suggested — tap to change"*.
- Persists `calc_method`, `madhhab`, `notifications_enabled`, `onboarding_completed = true`.

## 18. Loading State
Brief saving indicator on `Finish Setup` while scheduling initial 7 days of local Android prayer notifications (`< 300ms`).

## 19. Empty State
Not applicable.

## 20. Error State
If notification scheduling fails, setup still completes into `SCR-06` and logs a non-blocking alert in `SCR-13`.

## 21. Offline State
100% functional offline.

## 22. Permission-Denied State
If user declines Android `POST_NOTIFICATIONS` or Web `Notification.permission`: toggle gracefully reverts to `Off` with calm message: `"Reminders are off. You can enable prayer notifications anytime in Prayer Settings."`

## 23. Android-Specific Behavior
On Android 13+, explains notification permission prior to OS dialog; on Android 12+, checks `SCHEDULE_EXACT_ALARM` availability without blocking onboarding (defers exact alarm settings nudge to `SCR-13` if needed).

## 24. Mobile Web Behavior
Notification toggle explains: `"Browser reminders work when NIYYAHRA is open or installed as a PWA."`

## 25. Tablet Behavior
Centered `560px` column.

## 26. Desktop Behavior
Centered `580px` column with live 5-prayer preview strip comfortably spaced underneath.

## 27. Accessibility Requirements
- Madhhab options include accessible descriptions explaining Standard vs. Hanafi Asr timing.
- Live preview strip announces updated Asr time via polite live region when toggled.

## 28. Analytics Events
- `onboarding_completed` (`calc_method`, `madhhab`, `notifications_enabled`).

## 29. Acceptance Criteria
- [ ] Changing Madhhab immediately updates Asr time in the live preview strip.
- [ ] Denying notification permission never blocks `Finish Setup`.
- [ ] Hardware Back from `SCR-06` cannot return to `SCR-05`.

## 30. Dependencies and Open Questions
- Confirm country-to-default-method lookup table with regional advisors (`Bangladesh`: Karachi vs. Islamic Foundation Bangladesh custom angles `18° / 18°`—recommend including Islamic Foundation Bangladesh preset!).
