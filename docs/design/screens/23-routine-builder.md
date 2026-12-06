# SCR-23 — Routine Builder

## 1. Screen ID and Name
- **Screen ID:** `SCR-23`
- **Screen Name:** Routine Builder
- **Group:** E. Amal & Dhikr
- **Web Route:** `/amal/routines`

## 2. Product Purpose
Empower users to design sustainable, realistic personal worship routines anchored to natural Islamic time anchors (*After Fajr*, *Morning*, *After Asr*, *Before Sleep*) without over-scheduling or rigidity.

## 3. Target User
Users tailoring NIYYAHRA's Amal checklists to their personal schedule and spiritual goals.

## 4. Entry Points
- `SCR-20` (Daily Amal) -> `Routines` / `Edit`.
- `SCR-07` (Daily Overview) empty state -> `Build Routine`.

## 5. Exit Points
- `Save` / Back -> returns to `SCR-20` with updated checklists immediately live.
- `Pick from Dhikr Library` -> `SCR-22` (returns selected Dhikr into builder).

## 6. Information Hierarchy
1. **Top Bar:** `Routine Builder` + `+ New Routine` button.
2. **Existing Routines List:** Grouped by time anchor (`Morning`, `After Salah`, `Evening`, `Custom Time`), showing item count, active toggle, and `Edit` / `Reorder` controls.
3. **Routine Editor Sheet / View:**
   - Routine Title (`"Post-Fajr Quiet Time"`).
   - Time Anchor (`Morning`, `Evening`, `After Salah`, `Anytime`).
   - Days Active (`Daily` or custom days `S M T W T F S`).
   - Ordered Items List (links to `Dhikr` from `SCR-22`, `Quran Portion`, `Dua`, or custom text habit) with drag/arrow reorder and delete.
   - Optional Gentle Reminder Toggle (time or relative-to-prayer offset on Android).

## 7. Detailed Layout Description
Structured editorial builder. On mobile, existing routines sit in a clean list; tapping one (or `+ New Routine`) opens the focused editor view cleanly. On Desktop Web, master-detail split shows all routines on the left and the active routine editor on the right!

## 8. Component Placement
- Header: `StackHeader` + `PrimaryCompactButton("+ New")`.
- Routine List: `RoutineSummaryRow` (Title, Anchor badge, Active switch, Edit chevron).
- Editor Form: `TextInput(Title)`, `AnchorChipSelector`, `DayOfWeekPicker`, `ReorderableItemList`, `AddItemActionSheet` (`Add Dhikr`, `Add Quran Goal`, `Add Dua`, `Add Custom Habit`).

## 9. Typography Rules
- Routine Titles: `headingMd` (`18px` SemiBold).
- Anchor/Days captions: `bodySm` (`text.secondary`).

## 10. Color and Surface Usage
- Active routines sit on borderless `surface.primary` tonal blocks (`lg` radius); paused routines dim gently (`text.secondary` on `surface.subtle`) without deletion so seasonal routines (e.g., *Monday/Thursday Sunnah* or *Friday Surah Al-Kahf*) can be toggled easily!

## 11. Light Theme Behavior
`#F5F1E8` canvas, `#FFFCF5` editor form, `#174B3B` primary buttons & active day pills.

## 12. Dark Theme Behavior
`#102E28` canvas, `#193B33` editor form, `#D7BF87` accents & active pills.

## 13. Primary Actions
- Create, edit, pause/resume, or delete a custom routine.
- Add linked items (Dhikr with target count, Quran pages/Surah, or custom habit) and reorder them.

## 14. Secondary Actions
- Duplicate or reset starter templates (`"Suggested Morning Adhkar"`, `"Friday Sunnahs"`).

## 15. Interactions and Gestures
- Accessible up/down move buttons alongside drag handles for reordering items cleanly on both mobile touch and desktop keyboard.

## 16. Navigation Behavior
If user navigates out with unsaved edits in a routine form, shows gentle `"Discard unsaved changes?"` prompt.

## 17. Data Requirements
- Local SQLite `routines` (`id`, `title`, `anchor`, `days_mask`, `reminder_time`, `is_active`, `sort_order`) and `routine_items` (`id`, `routine_id`, `item_type`, `ref_id`, `custom_title`, `target_count`, `sort_order`).

## 18. Loading State
Immediate local SQLite read (`< 20ms`).

## 19. Empty State
If user removes all routines: `"Create a simple routine that fits your day—even one minute of Dhikr counts."` + `Add Routine` & `Restore Starter Suggestions`.

## 20. Error State
Inline validation error if Routine Title is blank (`"Please enter a routine name"`).

## 21. Offline State
100% functional offline; queued for sync when signed in.

## 22. Permission-Denied State
If user enables an optional routine reminder while Android `POST_NOTIFICATIONS` is off, explains cleanly and offers `Open Settings`.

## 23. Android-Specific Behavior
Updates scheduled routine reminder notifications cleanly on save.

## 24. Mobile Web Behavior
Full-page modal/stack editor with sticky `Save Routine` button.

## 25. Tablet Behavior
2-column master-detail builder.

## 26. Desktop Behavior
`960px` master-detail workspace: Routines list left (`340px`), interactive Routine Editor right (`580px`).

## 27. Accessibility Requirements
- Reorder handles paired with explicit `"Move item up"` / `"Move item down"` buttons for keyboard and TalkBack users.

## 28. Analytics Events
- `routine_saved` (`anchor`, `item_count`) — never logs personal routine titles!

## 29. Acceptance Criteria
- [ ] Routines created/edited in `SCR-23` immediately govern what appears in `SCR-20` and `SCR-07`.
- [ ] Items can link directly to a `SCR-22` Dhikr (opening `SCR-21` on tap) or `SCR-15` Quran Surah.
- [ ] Reordering works via both touch and keyboard/screen reader.

## 30. Dependencies and Open Questions
- Confirm starter template set (e.g., *Morning*, *Evening*, *Friday Sunnahs*) for review (`DEC-001`).
