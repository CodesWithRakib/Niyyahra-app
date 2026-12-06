# SCR-22 — Dhikr Library

## 1. Screen ID and Name
- **Screen ID:** `SCR-22`
- **Screen Name:** Dhikr Library
- **Group:** E. Amal & Dhikr
- **Web Route:** `/amal/dhikr`

## 2. Product Purpose
Provide a curated, source-attributed library of authentic Dhikr phrases and Adhkar sets with Arabic script, reviewed translations, recommended counts, and one-tap launch into Tasbih (`SCR-21`) or Routine Builder (`SCR-23`).

## 3. Target User
Users learning new Adhkar, choosing a Dhikr for Tasbih, or verifying exact Arabic wording & virtue references.

## 4. Entry Points
- `SCR-20` (Daily Amal) -> `Dhikr Library`.
- `SCR-21` (Tasbih Counter) -> `Change Dhikr`.
- `SCR-23` (Routine Builder) -> `Pick from Dhikr Library`.

## 5. Exit Points
- Tap `Count in Tasbih` -> `SCR-21` (loads selected Dhikr & recommended target).
- Tap `Add to Routine` -> `SCR-23` (or quick-adds to `SCR-20`).
- Back -> `SCR-20` / `SCR-21`.

## 6. Information Hierarchy
1. Top Bar (`Dhikr Library` + Search bar).
2. Category Filter Chips (`All`, `After Salah`, `Morning & Evening`, `Istighfar`, `Salawat`, `Quranic`).
3. Editorial List of Dhikr Entries: Arabic phrase (`Amiri`), transliteration (optional toggle), localized translation (`en`/`bn`), recommended repetition pill (`33x`, `100x`, `10x`), and verifiable Hadith/Quran source reference.
4. Custom Dhikr Creation Row (`"+ Add Personal Dhikr"` for user's own Tasbih phrase).

## 7. Detailed Layout Description
Clean vertical editorial list on `bg.canvas` separated by generous spacing (`12px–16px` rhythm, zero borders). Tapping an entry expands subtle inline virtue/source details inside a borderless `surface.primary` shift with two crisp pill buttons: `Count in Tasbih` and `Add to Routine`.

## 8. Component Placement
- Header: `StackHeader` + `SearchInput`.
- Filter Strip: `FilterChipRow`.
- List: `DhikrLibraryRow` (Arabic headline, translation, citation caption, `Count ->` icon button).
- Bottom Action / Header Action: `SecondaryButton("+ Custom Dhikr")` -> modal input.

## 9. Typography Rules
- Arabic Dhikr: `Amiri` (`22px`, `lineHeight: 42px`, `dir="rtl"`).
- Citation: `bodySm` (`text.secondary` / `accent.text`).

## 10. Color and Surface Usage
- Verified reference tag: subtle `surface.subtle` pill; primary action button uses `brand.primary` tint.

## 11. Light Theme Behavior
`#F5F1E8` canvas, `#FFFCF5` search & expanded item surface, `#174B3B` actions.

## 12. Dark Theme Behavior
`#102E28` canvas, `#193B33` surfaces, `#D7BF87` accents & Arabic highlights.

## 13. Primary Actions
- Tap `Count in Tasbih` -> switches active phrase in `SCR-21` and navigates there cleanly.
- Search by Arabic, Bangla, English, or category.

## 14. Secondary Actions
- `Add to Daily Routine` -> adds directly to `SCR-20` / `SCR-23`.
- Create/edit custom personal Dhikr phrase (stored locally only).

## 15. Interactions and Gestures
- Tap item to expand full virtue/reference note (e.g., *Sahih Muslim 2691*) without needing a separate screen.

## 16. Navigation Behavior
If entered from `SCR-21` (`Change Dhikr`), selecting a phrase updates `SCR-21` and pops back cleanly rather than stacking duplicate Tasbih screens.

## 17. Data Requirements
- Local SQLite `dhikr_items` (CMS-published verified corpus + user `is_custom` rows) with FTS search.

## 18. Loading State
Sub-20ms local SQLite read.

## 19. Empty State
Search with zero hits: `"No matching Dhikr found"` + CTA `Clear Search` or `Create Custom Dhikr`.

## 20. Error State
Inline retry if local DB query fails.

## 21. Offline State
100% functional offline.

## 22. Permission-Denied State
Not applicable.

## 23. Android-Specific Behavior
Smooth `FlashList` scrolling with keyboard dismiss on scroll.

## 24. Mobile Web Behavior
Sticky search & category chips.

## 25. Tablet Behavior
2-column layout or `680px` centered list.

## 26. Desktop Behavior
`820px` editorial catalog with category sidebar/chips and quick `Start Tasbih` action on hover/focus.

## 27. Accessibility Requirements
- Arabic phrases marked `lang="ar"`; source citations clearly read by screen readers.

## 28. Analytics Events
- `dhikr_selected_for_tasbih` (`dhikr_id`, excludes custom user phrase text).

## 29. Acceptance Criteria
- [ ] Every curated Dhikr displays an explicit verified source citation (`DEC-001`).
- [ ] Selecting a Dhikr from `SCR-21` pops back with phrase and target loaded cleanly.
- [ ] User can create and count a custom Dhikr offline.

## 30. Dependencies and Open Questions
- Scholarly review of starter Dhikr library and transliteration strings (`DEC-001`).
