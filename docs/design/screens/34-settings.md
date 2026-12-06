# SCR-34 — Settings

## 1. Screen ID and Name
- **Screen ID:** `SCR-34`
- **Screen Name:** Settings
- **Group:** H. Profile & Settings
- **Web Route:** `/settings`

## 2. Product Purpose
Centralize all application-wide preferences—Appearance (Light/Dark/System), Language, Typography & Reading defaults, Haptics/Sound, Offline Storage management, and Prayer configuration links—in a crisp, unbloated structure.

## 3. Target User
All users tailoring NIYYAHRA's reading comfort, theme, language, and device storage.

## 4. Entry Points
- `SCR-32` (Profile) -> `Settings`.
- Desktop Sidebar footer -> `Settings`.
- `SCR-03` (when changing language later pops back here).

## 5. Exit Points
- `Language` -> `SCR-03` (Language Selection).
- `Prayer & Notifications` -> `SCR-13` (Prayer Settings).
- `Backup & Sync` -> `SCR-35`.
- `Privacy & About` -> `SCR-36`.
- Back -> `SCR-32`.

## 6. Information Hierarchy
1. **Appearance & Language:**
   - `Theme Mode` (`System Default` | `Light — Editorial` | `Dark — Modern Dark`).
   - `App Language` (`English` | `বাংলা` | `العربية` -> `SCR-03`).
2. **Quran & Knowledge Defaults:**
   - `Arabic Font Size` preview + quick slider (`22px–40px`).
   - `Default Quran Translation(s)` picker.
   - `Show Transliteration` toggle (for Dua & Dhikr).
3. **Worship & Alerts:**
   - `Prayer, Adhan & Location` -> `SCR-13`.
   - `Hijri Calendar Offset` (`±2 days`).
4. **Interaction & Accessibility:**
   - `Tasbih Haptic Feedback` toggle.
   - `Tasbih Volume-Button Counting` toggle (Android only).
   - `Reduce Motion` override toggle.
5. **Offline Content & Storage:**
   - `Downloaded Audio & Packs` (shows MB used, e.g., `48 MB` -> expandable Offline Storage Manager sheet to remove specific reciter/Surah audio).
6. **Data & Legal Links:** `Backup & Sync` (`SCR-35`), `Privacy & About` (`SCR-36`).

## 7. Detailed Layout Description
Structured grouped preference sections on `bg.canvas` using borderless `surface.primary` tonal blocks (`lg` radius) separated by `20px` whitespace! Switching Theme updates the entire app instantaneously without flicker.

## 8. Component Placement
- Header: `StackHeader` (`Settings`).
- Grouped Sections: `SettingsSectionHeader` + `SettingsGroupBox` containing `NavigationRow`, `SegmentedControl` (Theme), `ToggleRow`, and `StorageUsageRow`.

## 9. Typography Rules
- Section Headers: `label` (`12px` tracked uppercase `text.secondary`).
- Row Title: `bodyMd` Medium; Value Caption: `bodyMd` (`text.secondary`).

## 10. Color and Surface Usage
- Theme switcher shows clean 3-option pill (`System` | `Light` | `Dark`) inside `surface.subtle`.

## 11. Light Theme Behavior
`#F5F1E8` canvas, `#FFFCF5` setting groups, `#174B3B` active switches & theme pill.

## 12. Dark Theme Behavior
`#102E28` canvas, `#193B33` setting groups, `#D7BF87` active switches & theme pill.

## 13. Primary Actions
- Toggle Theme (`System`, `Light`, `Dark`) immediately.
- Adjust default Arabic/Translation font size with live preview line right inside Settings!
- Manage offline downloaded audio storage.

## 14. Secondary Actions
- Navigate to `SCR-03`, `SCR-13`, `SCR-35`, `SCR-36`.

## 15. Interactions and Gestures
- Clearing downloaded audio cache asks confirmation (`"Remove 48 MB of downloaded audio? Your bookmarks and progress will not be affected."`).

## 16. Navigation Behavior
All settings persist immediately on change; zero `"Save"` button required.

## 17. Data Requirements
- Local SQLite `user_preferences` + file-system storage inspection (`FileSystem` on Android / Cache Storage API on Web).

## 18. Loading State
Storage size calculation runs asynchronously (`< 100ms`), showing `"Calculating..."` briefly on the Storage row only.

## 19. Empty State
Not applicable.

## 20. Error State
If storage cleanup fails, shows calm inline error `"Could not clear audio files. Please try again."`

## 21. Offline State
100% functional offline (except downloading *new* translation/audio packs).

## 22. Permission-Denied State
Not applicable directly (notification/location permissions handled gracefully in `SCR-13` & `SCR-04`).

## 23. Android-Specific Behavior
Includes `Tasbih Volume Button Counting` toggle and native Android App Theme (`Appearance.setColorScheme` / edge-to-edge status bar icon color sync).

## 24. Mobile Web Behavior
Hides Android-only `Volume Button Counting` option cleanly so Web never displays dead settings.

## 25. Tablet Behavior
Centered `640px` settings column.

## 26. Desktop Behavior
`760px` structured preference sections with inline category anchor navigation if desired.

## 27. Accessibility Requirements
- Includes explicit `Reduce Motion` override alongside OS `prefers-reduced-motion` detection.
- Every toggle announces label + current state cleanly.

## 28. Analytics Events
- `theme_changed` (`mode: 'system' | 'light' | 'dark'`)

## 29. Acceptance Criteria
- [ ] Theme change applies live across all screens with zero restart required.
- [ ] Clearing downloaded audio never touches user prayer logs, bookmarks, or notes.
- [ ] Android-only hardware settings are hidden cleanly on Web.

## 30. Dependencies and Open Questions
- Confirm default translation pack auto-installed on first launch (`Bangla + English` bundled or selected by `SCR-03` language).
