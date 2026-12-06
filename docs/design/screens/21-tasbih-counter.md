# SCR-21 — Tasbih Counter

## 1. Screen ID and Name
- **Screen ID:** `SCR-21`
- **Screen Name:** Tasbih Counter
- **Group:** E. Amal & Dhikr
- **Web Route:** `/amal/tasbih`

## 2. Product Purpose
Provide a deeply tactile, reliable, distraction-free digital Tasbih counter with Arabic Dhikr display, customizable targets, round tracking, haptic/sound cues, and guarded reset protection.

## 3. Target User
Users counting post-Salah Tasbih (33x33x34), daily Istighfar/Salawat targets, or custom Dhikr goals.

## 4. Entry Points
- `SCR-20` (Daily Amal) -> Tap Tasbih or a Dhikr Amal item.
- `SCR-22` (Dhikr Library) -> Tap `Count in Tasbih`.
- `SCR-06` (Home Dashboard) -> Quick Tasbih entry.

## 5. Exit Points
- Back -> `SCR-20` / `SCR-22` (current count auto-saved safely).
- `Switch Dhikr` -> `SCR-22` (Dhikr Library) or inline Dhikr picker sheet.

## 6. Information Hierarchy
1. **Top Bar:** Back button, Active Dhikr Picker Pill (`"SubhanAllah · Change"`), Sound/Haptic toggle, Custom Target button (`33` | `99` | `100` | `Custom`).
2. **Arabic Dhikr Phrase & Meaning:** Clear centered Arabic script (`سُبْحَانَ اللَّهِ`) + concise translation (`"Glory be to Allah"`).
3. **Interactive Count & Progress Ring:** Large crisp tabular count (`33 / 100`) surrounded by a calm circular progress arc, plus subtle `Rounds Completed` caption (`"Round 1 · Total today: 133"`).
4. **Ergonomic Tap Zone:** Generous lower-half tap surface (or full center dial + dedicated `+` tactile button) designed for eyes-closed / one-handed thumb tapping without accidentally hitting Reset!
5. **Guarded Bottom Utility Row:** `Undo (-1)` | `Reset` (requires confirmation!) | `Target`.

## 7. Detailed Layout Description
Focused, serene instrument screen. Rejects busy wooden-bead photorealistic clip art (`Preview-2` had a 3D rosary overlay) in favor of an **architectural precision ring & generous thumb tap canvas** in deep forest/parchment tones. Reset is intentionally separated from the tap zone and protected behind a confirmation prompt whenever `count > 0`.

## 8. Component Placement
- Header: `StackHeader` + `DhikrSelectorChip` + `IconButton(Haptics/Sound)`.
- Top Focal: `ArabicPhraseDisplay` (`Amiri`, `28px`) + 1-line translation.
- Center Dial: `TasbihProgressRing` (`220px`–`240px`) displaying `count` (`56px` `tabular-nums`) and `/ target`.
- Tap Zone: `TactileTapSurface` covering generous lower center area (`min 160dp` height) with subtle ripple/scale pulse (`1.0 -> 0.97 -> 1.0`).
- Footer Controls: `UndoButton(-1)`, `TargetPresetChip`, `ResetButton` (left/corner separated).

## 9. Typography Rules
- Primary Count: `56px` SemiBold, `tabular-nums` (zero horizontal shift from `9` to `10` to `100`).
- Arabic Dhikr: `Amiri` (`28px–32px`, `lineHeight: 56px`, `letterSpacing: 0`).

## 10. Color and Surface Usage
- **Counting State:** Deep calm ring (`#174B3B` Light / `#D7BF87` Dark) on `surface.primary` or serene `#102E28` focus backdrop (supports optional `"Focus Dark Mode"` for eyes-rested Dhikr!).
- **Target Reached State:** Gentle gold/emerald ring completion pulse (`accent.decorative` `#B69A61` / `#D7BF87`) + distinct double-tap haptic pattern so user feels completion without needing to stare at the screen!

## 11. Light Theme Behavior
`#F5F1E8` canvas, `#FFFCF5` dial center, `#174B3B` progress arc & tap feedback.

## 12. Dark Theme Behavior
`#102E28` canvas, `#193B33` dial center, `#D7BF87` progress arc & count highlight.

## 13. Primary Actions
- Tap anywhere inside the main dial / tap surface to increment count by `+1`.
- When `count === target`: triggers target-completed haptic/chime, increments `rounds_completed`, and offers seamless next tap to start next round (`0/target` or `continuing`) OR advance to next phrase in Post-Salah sequence (*SubhanAllah -> Alhamdulillah -> Allahu Akbar*)!

## 14. Secondary Actions
- **Undo (`-1`):** Cleanly corrects an accidental extra tap.
- **Reset (Guarded):** Tapping Reset opens concise confirmation dialog (`"Reset current count of 47?"` -> `Cancel` | `Reset`)—unless `count === 0`.
- **Change Target:** Quick presets (`33`, `99`, `100`, `1000`, `Open / No Limit`) or custom number input (`1–9999`).
- **Auto-Sequence Toggle:** Optional 33-33-34 Tasbih Fatimah cycle mode.

## 15. Interactions and Gestures
- **Android Volume Button Counting (Optional Setting):** Allows discreet pocket/eyes-free counting via Volume Up/Down while `SCR-21` is foregrounded (opt-in toggle in `SCR-21` / `SCR-34`).
- **Web Keyboard Support:** Pressing `Space` or `Enter` increments count cleanly (when focus is not on a secondary button).

## 16. Navigation Behavior
Auto-persists `current_count`, `active_dhikr_id`, `target`, and `today_total` to SQLite on every tap (or debounced within `100ms` + immediate save on blur/background) so OS app kill never loses count!

## 17. Data Requirements
- Local SQLite `tasbih_sessions` (`dhikr_id`, `current_count`, `target_count`, `rounds_completed`, `daily_total`, `updated_at`) + `dhikr_library`.

## 18. Loading State
Immediate local load (`< 15ms`).

## 19. Empty State
Always initializes with a default Dhikr (*SubhanAllah*, target `33`) so user can start counting in 1 tap immediately.

## 20. Error State
If persistence write fails, keeps active count in memory and retries silently.

## 21. Offline State
100% functional offline.

## 22. Permission-Denied State
Not applicable (haptics via `expo-haptics` / Android `VIBRATE` manifest permission require no runtime user prompt).

## 23. Android-Specific Behavior
- Distinct haptic signatures via `expo-haptics`: `ImpactFeedbackStyle.Light` on normal tap, `NotificationFeedbackType.Success` when target round completes!
- Keeps active count intact across background/resume and screen rotation.

## 24. Mobile Web Behavior
Web Vibration API (`navigator.vibrate(15)`) where supported on Android Chrome; gentle optional subtle click tone via Web Audio API if Sound enabled.

## 25. Tablet Behavior
Centered dial (`280px`) with Dhikr preset selector list cleanly beside it.

## 26. Desktop Behavior
Centered `640px` serene focus studio with `Spacebar to count` keyboard hint and quick preset switcher on the side.

## 27. Accessibility Requirements
- Tap surface has `accessibilityRole="button"`, `accessibilityLabel="Increment Tasbih count, currently 33 of 100"`, and polite count announcement on milestone/completion (without stuttering on rapid taps).
- `Reset` button clearly separated in tab order from increment button.

## 28. Analytics Events
- `tasbih_round_completed` (`target_preset`, no personal Dhikr totals tracked externally if privacy strict).

## 29. Acceptance Criteria
- [ ] Resetting while `count > 0` always requires explicit confirmation.
- [ ] Backgrounding or closing Android app restores exact `current_count` upon return.
- [ ] Rapid tapping (`> 4 taps/sec`) never drops counts or lags UI.
- [ ] Post-Salah 33-33-34 sequence mode transitions smoothly.

## 30. Dependencies and Open Questions
- Confirm default optional soft click audio chime asset (`DEC-002` / internal synthesized Web/Android sound).
