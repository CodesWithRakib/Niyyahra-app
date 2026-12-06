# SCR-15 — Quran Reader

## 1. Screen ID and Name
- **Screen ID:** `SCR-15`
- **Screen Name:** Quran Reader
- **Group:** D. Quran
- **Web Route:** `/quran/[surahId]` (with optional `?ayah=N` or `?page=N`)

## 2. Product Purpose
Deliver a deeply respectful, serene, distraction-free Arabic-first Quran reading experience with optional Bangla/English translations, crisp typography controls, inline audio playback, and seamless Ayah reflection.

## 3. Target User
All users reading daily Quran, memorizing, studying translations, or following audio recitation.

## 4. Entry Points
- `SCR-14` (Quran Library) -> Surah / Juz / Page / Search result.
- `SCR-06` (Home Dashboard) -> Continue Reading.
- `SCR-18` (Bookmarks & Notes) -> Saved bookmark or note.
- `SCR-30` (Khatam Planner) -> Today's reading assignment.

## 5. Exit Points
- Tap an Ayah -> `SCR-16` (Ayah Details) on mobile / opens Right Split Panel on Desktop Web!
- Tap Mini Audio Player -> `SCR-17` (Quran Audio Player).
- Back -> `SCR-14` (Quran Library) or calling screen (saves exact reading position automatically).

## 6. Information Hierarchy
1. **Auto-Hiding Top Reader Bar:** Back button, Surah Name + Juz/Page metadata (`Al-Baqarah · Juz 1 · Page 2`), Quick Audio Play toggle, Reader Typography/Settings (`Aa`) button, Bookmark Surah/Page icon.
2. **Surah Header Banner:** Clean borderless tonal Surah opening (`surface.subtle` soft container, no gaudy clip art) showing Surah Name in Arabic (`Amiri`), localized meaning, Ayah count, and *Bismillah* (`بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ` — omitted automatically for Surah At-Tawbah #9!).
3. **Ayah Flow (Primary Canvas):**
   - **Verse-by-Verse Editorial Mode (Default):** Clean spacious Arabic Uthmani Ayah right-aligned (`dir="rtl"`) with subtle Ayah medallion (`﴿١﴾`), followed directly below by clean left-aligned (or RTL if Arabic-only) translation(s) and subtle action triggers (Play Ayah, Bookmark, Details/Tafsir) on tap.
   - **Reading / Mushaf-Flow Mode (Optional toggle in `Aa`):** Continuous Arabic script block with inline Ayah markers for uninterrupted Arabic recitation without translation clutter.
4. **Surah Footer Navigation:** Clean `<- Previous Surah` and `Next Surah ->` + `Mark Portion Complete` (updates `SCR-19` / `SCR-30`).
5. **Persistent Audio Mini-Bar** (docked at bottom when playing/paused).

## 7. Detailed Layout Description
True reading paper aesthetic. On Light mode, `#FFFCF5` warm ivory reading canvas (`720px` max reading column on Desktop Web) with generous line spacing (`24px–32px` vertical rhythm) separating Ayahs—never noisy boxes or borders around verses. Tapping anywhere on the quiet canvas toggles distraction-free chrome hide/show; tapping an Ayah highlights it gently with `accent.tint` and opens `SCR-16` (or Desktop right panel).

## 8. Component Placement
- Header: `CollapsibleReaderToolbar` (Surah dropdown switcher, Play Surah button, `Aa` Typography Sheet trigger, Reading Mode toggle).
- Surah Opening: `SurahCalligraphyHeader` + `BismillahBanner` (skipped on Surah 1's separate line if Ayah 1, and strictly skipped on Surah 9).
- Body: `VirtualizedAyahList` (`AyahVerseBlock` items).
- Typography Popover/Sheet (`Aa`): Arabic font size slider (`22px–40px`), Translation font size slider, Translation selector (`None`, `Bangla`, `English`, `Both`), Mode (`Verse-by-Verse` | `Arabic Only`), Screen Wake-Lock toggle.
- Bottom: `MiniAudioBar` (when active) + `SurahFooterNav`.

## 9. Typography Rules
- **Arabic Ayah:** `Amiri`, default `28px`, `lineHeight: 56px` (`2.0x`), `letterSpacing: 0`, `writingDirection: rtl`, explicit non-breaking space before Ayah marker.
- **Bangla Translation:** `Noto Sans Bengali`, `16px`, `lineHeight: 27px`.
- **English Translation:** `Manrope`, `16px`, `lineHeight: 26px`.
- **Translator Attribution:** `bodySm` (`13px`) subtly displayed once at Surah top or inside `Aa` sheet so attribution is always clear without repeating 286 times!

## 10. Color and Surface Usage
- **Light Mode:** `#FFFCF5` crisp ivory reading canvas (`text.primary` `#192D25` gives `14.20:1` contrast—razor-sharp and effortless on the eyes).
- **Dark Mode:** `#102E28` deep botanical forest (`text.primary` `#F3EBDC` `12.28:1`), active playing/selected Ayah tinted `#193B33` with subtle `#D7BF87` left/right accent bar.

## 11. Light Theme Behavior
Warm paper `#FFFCF5` reading surface with `#192D25` ink and `#B69A61` delicate Ayah number medallions.

## 12. Dark Theme Behavior
Deep restful `#102E28` surface with `#F3EBDC` Arabic text and `#D7BF87` Ayah medallions—ideal for Tahajjud / night reading without glare.

## 13. Primary Actions
- Scroll and read continuously.
- Tap an Ayah -> opens `SCR-16` (Ayah Details: Tafsir, Copy, Share, Bookmark, Personal Note) or highlights inline.
- Tap Play -> streams/plays offline recitation from that Ayah (`SCR-17` mini-bar).

## 14. Secondary Actions
- Open `Aa` Typography & Translation settings sheet.
- Bookmark current reading position (`Last Read` pin updates automatically or via explicit Bookmark tap).
- Jump to Next/Previous Surah or another Ayah via Surah/Ayah quick jumper.

## 15. Interactions and Gestures
- **Tap blank margin:** Toggles immersive distraction-free mode (hides top toolbar & bottom bars).
- **Long-press Ayah (Mobile) / Click Ayah action bar (Web):** Quick bookmark, play from here, copy with citation, or open `SCR-16`.
- **Auto-scroll sync:** When audio is playing and Ayah timing metadata is available, smoothly scrolls active Ayah into comfortable view (pauses auto-scroll if user manually scrolls away, offering `"Sync to Audio"` pill).
- **Keep Screen Awake:** Optional toggle (`expo-keep-awake`) so screen does not dim mid-recitation.

## 16. Navigation Behavior
Restores exact Ayah offset when returning from `SCR-16` or switching tabs; auto-saves `last_read` position throttled every 3 seconds and on unmount.

## 17. Data Requirements
- Local SQLite `quran_ayahs` (Arabic Uthmani text, Juz, Page, Sajdah flag), `quran_translations` (Bangla/English verified texts), `bookmarks`, `notes`, `quran_reading_progress`.
- Automatic reading progress tracking: marks Ayahs/Pages read when dwelled on or explicitly advanced, updating `SCR-19` & `SCR-30`.

## 18. Loading State
Sub-50ms local SQLite chunk load per Surah (`50` Ayahs initial window for long Surahs like Al-Baqarah).

## 19. Empty State
Not applicable for Arabic Quran (bundled 100% locally). If a secondary downloaded translation fails/is absent, falls back cleanly to Arabic + prompt `"Download Bangla/English translation pack"`.

## 20. Error State
If an invalid Surah ID (`< 1` or `> 114`) is requested via URL `/quran/999`, redirects cleanly to `/quran` (`SCR-14`) with polite toast `"Surah not found"`.

## 21. Offline State
Arabic Quran and default bundled translation work **100% offline**. Remote audio/Tafsir gracefully fall back to offline cache status.

## 22. Permission-Denied State
Not applicable.

## 23. Android-Specific Behavior
Uses `FlashList` with `estimatedItemSize` and `windowSize` tuning for zero frame drops on 286-Ayah Surahs; supports `expo-keep-awake` and hardware volume/media controls when audio is active.

## 24. Mobile Web Behavior
Clean vertical reading column (`16px` margins) with floating bottom mini-controls for typography (`Aa`) and next/prev Surah.

## 25. Tablet Behavior
Centered `680px` editorial page frame on `bg.canvas` resembling a refined printed volume.

## 26. Desktop Behavior
`720px` central reading column flanked by Left Sidebar (collapsible for immersive reading!) and optional Right Contextual Panel (`SCR-16` Ayah Details & Tafsir inline!). Keyboard shortcuts: `J/K` next/prev Ayah, `Space` play/pause audio, `B` bookmark.

## 27. Accessibility Requirements
- Arabic text tagged `lang="ar"` so screen readers invoke Arabic TTS cleanly; translations tagged `lang="bn"` or `lang="en"`.
- Sajdah (*prostration*) verses clearly labeled in text and screen reader metadata (`"Ayah of Sajdah"`).

## 28. Analytics Events
- `quran_surah_opened` (`surah_id`, `mode: 'verse' | 'arabic_only'`)

## 29. Acceptance Criteria
- [ ] Surah At-Tawbah (#9) strictly does **not** render standalone *Bismillah* header.
- [ ] Arabic diacritics (*tashkeel*) render cleanly with zero top/bottom clipping across all 5 font sizes (`22px–40px`).
- [ ] Reading position persists across app restarts and feeds `SCR-19` & `SCR-30`.
- [ ] Long Surahs scroll smoothly (`>= 55 FPS`) offline.

## 30. Dependencies and Open Questions
- Requires `DEC-001` sign-off on exact Uthmani Arabic text corpus and Bangla/English translation editions.
