# SCR-25 — Dua Details

## 1. Screen ID and Name
- **Screen ID:** `SCR-25`
- **Screen Name:** Dua Details
- **Group:** F. Dua & Hadith
- **Web Route:** `/knowledge/dua/[duaId]`

## 2. Product Purpose
Present an individual supplication with reverent Arabic typography, optional reviewed transliteration, verified Bangla/English translation, clear source attribution, optional audio pronunciation, and next/previous navigation.

## 3. Target User
Users reciting a Dua, memorizing pronunciation, or sharing an authentic supplication with family.

## 4. Entry Points
- `SCR-24` (Dua Library).
- `SCR-06` (Home Dashboard) -> Featured Dua.
- `SCR-18` (Bookmarks & Notes) -> Saved Duas.

## 5. Exit Points
- Back -> `SCR-24` / `SCR-06`.
- `< Previous | Next >` -> consecutive Dua within same category.

## 6. Information Hierarchy
1. **Top Bar:** Category title + `Share`, `Copy`, `Favorite` buttons.
2. **Dua Title & Occasion Context:** e.g., `"Supplication Seeking Beneficial Knowledge"` + recommended count badge (`1x` / `3x` when applicable).
3. **Arabic Text Block:** Large, crisp Uthmani/Naskh Arabic text (`Amiri`) with full *tashkeel*.
4. **Transliteration (Collapsible / Optional Toggle):** Only shown when verified by CMS reviewer.
5. **Translation Block:** Clear Bangla and/or English translation (`bodyLg`).
6. **Source & Virtue Footer:** Explicit citation (`e.g., Sunan Ibn Majah 925; Quran 20:114`) + authenticity note when provided.
7. **Inline Audio Bar (If audio available for Dua):** Play/Pause + Speed (`0.8x / 1x`) for learning pronunciation.

## 7. Detailed Layout Description
Quiet, focused reading sheet (`surface.primary` centered frame on `bg.canvas`, max `680px` reading measure). Generous vertical padding surrounds the Arabic text so it breathes like a printed prayer book rather than cramped social-card graphics.

## 8. Component Placement
- Header: `StackHeader` + `IconButton(Favorite)` + `IconButton(Copy)` + `IconButton(Share)`.
- Title Row: `HeadingMd` + `RecitationCountPill` (if `> 1x`).
- Arabic Block: `ArabicScriptureCanvas` (`Amiri`, `26px–32px`, `lineHeight: 2.0x`).
- Pronunciation Aid: `CollapsibleTransliteration` (respects global Settings toggle).
- Translation: `TranslationProseBlock`.
- Footer: `CitationFooterBox` + `InlineAudioPlayerPill` (when audio track exists) + `PrevNextCategoryNav`.

## 9. Typography Rules
- Arabic: `Amiri` (`28px` default, `lineHeight: 56px`, `letterSpacing: 0`).
- Translation: `bodyLg` (`16px/27px`).
- Reference: `bodySm` (`text.secondary`).

## 10. Color and Surface Usage
- `#FFFCF5` (Light) / `#193B33` (Dark) borderless, shadowless reading sheet (`lg` radius) sitting cleanly on `bg.canvas`.
- Generous vertical spacing (or subtle `surface.subtle` band) separates Arabic from translation.

## 11. Light Theme Behavior
`#F5F1E8` outer canvas, `#FFFCF5` reading sheet, `#192D25` text, `#174B3B` audio & favorite buttons.

## 12. Dark Theme Behavior
`#102E28` outer canvas, `#193B33` reading sheet, `#F3EBDC` text, `#D7BF87` accents.

## 13. Primary Actions
- Read/recite Arabic & translation.
- Play pronunciation audio (when available).
- Toggle Favorite bookmark.

## 14. Secondary Actions
- Copy or Share formatted Dua (always appends source citation!).
- Toggle Transliteration visibility inline.
- Step `< Prev | Next >` inside category.

## 15. Interactions and Gestures
- Swipe left/right on mobile moves smoothly to Next/Previous Dua in the current category.

## 16. Navigation Behavior
Back returns cleanly to `SCR-24` preserving category filter.

## 17. Data Requirements
- Local SQLite `duas` (`id`, `category_id`, `arabic_text`, `transliteration`, `translation_en`, `translation_bn`, `reference_text`, `virtue_note`, `repeat_count`, `audio_url`).

## 18. Loading State
Immediate local SQLite read (`< 15ms`).

## 19. Empty State
Invalid ID via deep link shows `"Dua not found"` + `Return to Dua Library` (`SCR-24`).

## 20. Error State
If optional pronunciation audio fails to stream: `"Audio unavailable offline"` without blocking text reading.

## 21. Offline State
All text, translations, and references work 100% offline. Audio streams when online or plays from cache if downloaded.

## 22. Permission-Denied State
Not applicable.

## 23. Android-Specific Behavior
Uses native share sheet for clean plain-text sharing.

## 24. Mobile Web Behavior
Clean centered reading column; bottom prev/next navigation bar.

## 25. Tablet Behavior
Centered `640px` reading sheet.

## 26. Desktop Behavior
`720px` editorial page (or right-hand detail panel inside `/knowledge/dua`).

## 27. Accessibility Requirements
- Explicit `lang="ar"` on Arabic block, `lang="bn"`/`lang="en"` on translation.
- Audio play button clearly labeled `"Listen to Dua recitation"`.

## 28. Analytics Events
- `dua_viewed` (`dua_id`, `category_id`)

## 29. Acceptance Criteria
- [ ] Copy/Share always preserves exact source citation.
- [ ] Transliteration is hidden gracefully if `null` (never auto-generated on the fly).
- [ ] Audio playback stops cleanly when leaving `SCR-25` unless persisted intentionally.

## 30. Dependencies and Open Questions
- Confirm scope of Dua audio recordings for v1.0 (`DEC-002`).
