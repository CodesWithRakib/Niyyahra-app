# SCR-20 — Daily Amal

## 1. Screen ID and Name
- **Screen ID:** `SCR-20`
- **Screen Name:** Daily Amal
- **Group:** E. Amal & Dhikr
- **Web Route:** `/amal`

## 2. Product Purpose
Help users sustain daily voluntary worship (*Amal*)—morning and evening Adhkar, Sunnah habits, daily charity/kindness intentions, and post-Salah Dhikr—with calm checklists and seamless bridges into Tasbih (`SCR-21`), Dhikr Library (`SCR-22`), and Routine Builder (`SCR-23`).

## 3. Target User
Users building steady daily spiritual routines without feeling overwhelmed.

## 4. Entry Points
- Bottom Tab 4 (`Amal`) on Android & Mobile Web.
- Desktop Sidebar (`Daily Amal`).
- `SCR-07` (Daily Overview) -> Amal checklist.

## 5. Exit Points
- Tap Tasbih / Dhikr item with count -> `SCR-21` (Tasbih Counter preloaded with that Dhikr & target!).
- Tap `Dhikr Library` -> `SCR-22`.
- Tap `Build / Edit Routines` -> `SCR-23`.
- Tap Quran habit item -> `SCR-15` (Quran Reader).

## 6. Information Hierarchy
1. **Top Editorial Header:** `Daily Amal` + Today's progress line (`3 of 6 completed`) + quick buttons (`Tasbih` `SCR-21`, `Routines` `SCR-23`).
2. **Time-Window Filter Tabs:** `All` | `Morning` | `Evening` | `After Salah` | `Before Sleep`.
3. **Active Amal Checklist Rows:** Interactive items grouped by routine, showing item title, recommended target (`100x`, `15 min`, `Daily`), completion checkbox, and direct `Start` arrow when linked to Tasbih/Quran/Dua.
4. **Quick Contextual Strip:** Direct entries to **Tasbih Counter** (`SCR-21`) and **Dhikr Library** (`SCR-22`).

## 7. Detailed Layout Description
Quiet editorial checklist on `bg.canvas` separated by `12px–16px` whitespace rhythm and `surface.primary` tonal grouping (zero borders). Avoids stacked shiny card grids. Tapping the checkbox logs completion calmly; tapping the row body of a Dhikr item opens `SCR-21` Tasbih Counter pre-configured for that Dhikr (and auto-checks it in `SCR-20` once the target count is reached!).

## 8. Component Placement
- Header: `ScreenTitle` + `IconButton(Tasbih)` + `TextButton(Routines)`.
- Filter Strip: `HorizontalScrollTabs` (`All`, `Morning`, `Evening`, `After Salah`).
- Checklist: `AmalChecklistRow` (Checkbox `48dp` hit zone, Title, Routine tag, `Start ->` action if linked to Tasbih/Dua/Quran).
- Bottom Strip: `ContextualLinkPair` (`Open Tasbih Counter` -> `SCR-21`, `Browse Dhikr Library` -> `SCR-22`).

## 9. Typography Rules
- Completed item title subtly shifts to `text.secondary` (no heavy strikethrough clutter that hurts readability in Bangla/Arabic).
- Target badge: `label` (`12px` `tabular-nums`).

## 10. Color and Surface Usage
- Checked circle fills with `brand.primary` (`#174B3B` Light / `#D7BF87` Dark) and crisp checkmark (`brand.onPrimary`).
- Active time-of-day tab auto-highlights based on local time (e.g., *Morning* after Fajr, *Evening* after Asr) while letting user switch freely.

## 11. Light Theme Behavior
`#F5F1E8` canvas, `#FFFCF5` checklist section container, `#174B3B` active checks & CTA.

## 12. Dark Theme Behavior
`#102E28` canvas, `#193B33` section container, `#D7BF87` active checks & accents.

## 13. Primary Actions
- Toggle completion check on any daily Amal item (syncs immediately with `SCR-07`).
- Launch linked Tasbih (`SCR-21`) or Dua (`SCR-25`) directly from an Amal row.

## 14. Secondary Actions
- Open `SCR-23` Routine Builder to customize/add/reorder routines.
- Browse `SCR-22` Dhikr Library.

## 15. Interactions and Gestures
- Gentle haptic tick on Android check-off.
- Completing a Tasbih target in `SCR-21` launched from `SCR-20` automatically marks that Amal item done!

## 16. Navigation Behavior
Root of Tab 4 (`Amal`). Preserves active time-window tab across sub-navigation.

## 17. Data Requirements
- Local SQLite `routines`, `routine_items`, `amal_logs` (`date_iso`, `routine_item_id`, `completed`, `completed_at`).
- Ships with thoughtful default starter routines (editable/removable by user).

## 18. Loading State
Instant local SQLite read (`< 20ms`).

## 19. Empty State
If user deleted/disabled all routines or filtered an empty window: `"No items in your Evening routine yet"` + CTA `Add to Routine` (`SCR-23`).

## 20. Error State
Inline retry toast if SQLite write fails.

## 21. Offline State
100% functional offline; queued for sync if signed in.

## 22. Permission-Denied State
Not applicable.

## 23. Android-Specific Behavior
Supports TalkBack custom actions (`"Toggle Morning Dhikr"`, `"Open in Tasbih"`).

## 24. Mobile Web Behavior
Sticky time-window tabs below header.

## 25. Tablet Behavior
2-column layout: Checklist left, Quick Tasbih widget & Dhikr Library links right.

## 26. Desktop Behavior
`920px` editorial layout: Main `Daily Amal` checklist column + Right Contextual Panel with quick `Tasbih Launcher` and `Today's Routine Summary`.

## 27. Accessibility Requirements
- Checkbox and `"Start Tasbih"` trailing button are separate accessible targets (`>= 44x44px` each) so users don't accidentally toggle when trying to open Tasbih.

## 28. Analytics Events
- `amal_screen_viewed`
- `amal_item_completed` (`source: 'manual' | 'tasbih_auto'`, never leaks custom routine titles!)

## 29. Acceptance Criteria
- [ ] Time-window filter defaults smartly to current prayer window (e.g., Morning vs Evening).
- [ ] Launching `SCR-21` from an Amal item auto-completes the item when target is reached.
- [ ] Syncs state bidirectionally with `SCR-07` Daily Overview.

## 30. Dependencies and Open Questions
- Confirm starter default Amal items and Bangla/English copy with content team (`DEC-001`).
