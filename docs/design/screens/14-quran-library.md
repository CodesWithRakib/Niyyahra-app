# SCR-14 — Quran Library

## 1. Screen ID and Name
- **Screen ID:** `SCR-14`
- **Screen Name:** Quran Library
- **Group:** D. Quran
- **Web Route:** `/quran`

## 2. Product Purpose
Provide a serene, fast-navigable entry to the Noble Quran across Surahs, Juz, and Mushaf Pages, paired with quick resume, instant offline search, bookmarks, and reading progress.

## 3. Target User
Daily Quran readers, Khatam planners, and listeners looking up specific Surahs or verses.

## 4. Entry Points
- Bottom Tab 2 (`Quran`) on Android & Mobile Web.
- Desktop Sidebar (`Quran`).
- `SCR-06` (Home Dashboard) -> Quran section.

## 5. Exit Points
- Tap Surah / Juz / Page / Search result -> `SCR-15` (Quran Reader).
- Tap `Bookmarks & Notes` -> `SCR-18`.
- Tap `Reading Progress` -> `SCR-19`.
- Tap persistent Mini Audio Bar -> `SCR-17` (Quran Audio Player).

## 6. Information Hierarchy
1. **Top Editorial Header:** `The Noble Quran` + quick icon actions (`Bookmarks` `SCR-18`, `Progress` `SCR-19`, `Offline Packs`).
2. **Last Read Resume Banner (Single restrained row):** `"Continue: Al-Kahf (18:32) · Juz 15"` with one-tap `Resume ->` (`SCR-15`).
3. **Instant Search Bar:** Search by Surah name (Arabic, English, Bangla, transliteration), Surah:Ayah (`2:255`), or keyword across downloaded translations.
4. **Segmented View Switcher:** `Surah` (114) | `Juz` (30) | `Page` (604) | `Bookmarks` quick filter.
5. **Scrollable Index List:** Numbered editorial rows with Arabic Surah calligraphy name on trailing edge, transliterated + localized Surah title, revelation place (*Makki* / *Madani*), Ayah count, and offline audio download status dot.

## 7. Detailed Layout Description
Editorial index layout on `bg.canvas` separated by generous vertical spacing (`12px–16px` rhythm, zero borders)—avoiding heavy card boxes for every one of the 114 Surahs. Each row balances the Latin/Bangla index on the left with clean Arabic Surah name (`Amiri`) on the right. On Desktop Web, optional right panel shows quick Juz index jump & recent bookmarks (`SCR-18`) without leaving `/quran`.

## 8. Component Placement
- Header: `ScreenTitle` + `IconButton(Bookmarks)` + `IconButton(Progress)`.
- Resume Row: `ResumeReadingStrip` (borderless `surface.primary` tonal container with `accent.decorative` bookmark ribbon and pill `Resume` button).
- Search: `SearchInput` (`"Search Surah, Ayah (2:255), or keyword..."`).
- Tabs: `EditorialSegmentedTabs` (`Surah`, `Juz`, `Page`).
- List: `VirtualizedList` (`FlashList` on RN) rendering `SurahIndexRow` / `JuzIndexRow` / `PageGridRow`.

## 9. Typography Rules
- Surah Number badge: `tabular-nums`, `13px` SemiBold inside minimal borderless `surface.subtle` circular pill.
- Surah English/Bangla Title: `headingMd` (`17px` SemiBold).
- Arabic Surah Name: `Amiri` (`22px`, `lineHeight: 36px`, `dir="rtl"`).

## 10. Color and Surface Usage
- Resume strip sits gently on `surface.primary`; Surah rows render cleanly directly on `bg.canvas` with subtle hover/press tint (`surface.subtle`).

## 11. Light Theme Behavior
`#F5F1E8` canvas, `#FFFCF5` resume strip & search bar, `#174B3B` active tab underline & progress bar.

## 12. Dark Theme Behavior
`#102E28` canvas, `#193B33` resume strip & search bar, `#D7BF87` active tab underline & Surah badge.

## 13. Primary Actions
- Tap any Surah/Juz/Page row -> opens `SCR-15` (Quran Reader) scrolled directly to target.
- Tap `Resume` -> opens `SCR-15` at exact last Ayah.

## 14. Secondary Actions
- Enter `2:255` in search -> offers direct jump chip `"Go to Al-Baqarah, Ayah 255"` -> `SCR-15`.
- Tap `Play Surah` overflow button -> starts audio in mini player / `SCR-17`.

## 15. Interactions and Gestures
- Smooth alphabet/number fast-scroll scrubber on Android for 114 Surahs & 604 Pages.
- Full-text search powered by local SQLite FTS5 (`<= 150ms`).

## 16. Navigation Behavior
Root of Tab 2 (`Quran`). Preserves active tab (`Surah`/`Juz`/`Page`) and search state while visiting `SCR-15` and popping back.

## 17. Data Requirements
- Local SQLite `surahs` (114), `juz_mappings` (30), `mushaf_pages` (604), `quran_ayahs_fts` (6,236 Ayahs for local translation search), `quran_reading_state`, `audio_downloads`.

## 18. Loading State
Metadata loads synchronously/sub-20ms from bundled SQLite.

## 19. Empty State
Search with zero hits: `"No verses or Surahs matched 'xyz' in your downloaded translations"` + suggestion to check spelling or download full translation pack if partial.

## 20. Error State
If search FTS index needs rebuild after upgrade, displays subtle `"Rebuilding search index..."` inline indicator automatically.

## 21. Offline State
100% functional offline for browsing, Surah/Juz/Page navigation, and searching downloaded translations.

## 22. Permission-Denied State
Not applicable.

## 23. Android-Specific Behavior
Uses `FlashList` for 60 FPS scrolling; mini audio player docks cleanly above Tab bar.

## 24. Mobile Web Behavior
Sticky search + segmented tabs on scroll.

## 25. Tablet Behavior
2-column Surah index grid (`maxWidth: 840px`) or left Surah list + right Progress/Bookmarks summary.

## 26. Desktop Behavior
Main column (`Surah/Juz/Page` list with quick keyboard `/` search focus) + right contextual panel showing `Recent Bookmarks` (`SCR-18`) and `Khatam / Quran Progress` (`SCR-19`).

## 27. Accessibility Requirements
- Each Surah row announces: `"Surah 18, Al-Kahf, The Cave, Makki, 110 Ayahs"`.
- Tab switcher follows `role="tablist"` / `role="tab"` keyboard arrows.

## 28. Analytics Events
- `quran_library_opened`
- `quran_search_performed` (`query_type: 'surah' | 'reference' | 'keyword'`, no raw query text if privacy mode strict)

## 29. Acceptance Criteria
- [ ] All 114 Surahs, 30 Juz, and 604 Pages are navigable offline.
- [ ] Typing `2:255` or `Ayat al-Kursi` provides immediate direct jump to `SCR-15`.
- [ ] Zero card-grid clutter; Arabic Surah names render without clipping.

## 30. Dependencies and Open Questions
- Confirm default Mushaf pagination mapping (15-line Madani Mushaf 604 pages standard).
