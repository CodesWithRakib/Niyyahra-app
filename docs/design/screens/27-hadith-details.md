# SCR-27 — Hadith Details

## 1. Screen ID and Name
- **Screen ID:** `SCR-27`
- **Screen Name:** Hadith Details
- **Group:** F. Dua & Hadith
- **Web Route:** `/knowledge/hadith/[hadithId]`

## 2. Product Purpose
Present a complete Hadith with Arabic *matn*, verified Bangla and/or English translation, narrator attribution, full book/chapter/number reference, authenticity grading source, and calm reflection/sharing tools.

## 3. Target User
Learners studying Prophetic narrations carefully and sharing verified Hadith with accurate citations.

## 4. Entry Points
- `SCR-26` (Hadith Library).
- `SCR-06` (Home Dashboard) -> Curated Daily Hadith.
- `SCR-08` (Notifications Center) -> Daily Hadith reminder.
- `SCR-18` (Bookmarks & Notes) -> Saved Hadith.

## 5. Exit Points
- Back -> `SCR-26` / `SCR-06`.
- `< Previous | Next >` -> next Hadith in selected Collection or Topic.

## 6. Information Hierarchy
1. **Top Bar:** Collection title (`Sahih al-Bukhari`) + `Favorite`, `Copy`, `Share`.
2. **Metadata Strip:** Narrator (`Narrated by Abu Hurairah (RA)`), Reference (`Book 78, Hadith 49`), and verified Authenticity Badge (`Sahih — Agreed Upon` / grading source).
3. **Arabic Matn Block (Toggleable/Expandable if long, shown cleanly at top by default):** Uthmani/Naskh Arabic (`Amiri`).
4. **Verified Translation Block:** Bangla and/or English translation (`bodyLg`, generous editorial line height).
5. **Scholarly Context Note (Optional when CMS provides verified brief explanation):** Clearly labeled `"Context Note — [Source]"`.
6. **Footer:** Full Attribution + `< Previous | Next >` navigation.

## 7. Detailed Layout Description
Long-form editorial reading canvas (`surface.primary` centered sheet, `maxWidth: 720px`) designed to handle both short 2-line narrations and multi-paragraph Hadith gracefully without truncation.

## 8. Component Placement
- Header: `StackHeader` + `IconButton(Favorite, Copy, Share)`.
- Metadata Pill Row: `CollectionBadge`, `GradingBadge`, `NarratorLine`.
- Arabic Section: `ArabicScriptureCanvas` (collapsible toggle if user prefers translation-first on very long narrations, defaults to visible).
- Translation Section: `TranslationProseBlock` + `TranslatorAttributionCaption`.
- Footer: `PrevNextCollectionNav`.

## 9. Typography Rules
- Arabic Matn: `Amiri` (`24px`, `lineHeight: 48px`, `letterSpacing: 0`).
- Translation: `bodyLg` (`17px/28px` editorial reading size).

## 10. Color and Surface Usage
- Borderless, shadowless `surface.primary` reading sheet (`lg` radius) sitting cleanly on `bg.canvas`.

## 11. Light Theme Behavior
`#F5F1E8` canvas, `#FFFCF5` reading surface, `#192D25` ink, `#174B3B` verified grading badge.

## 12. Dark Theme Behavior
`#102E28` canvas, `#193B33` reading surface, `#F3EBDC` ink, `#D7BF87` accents.

## 13. Primary Actions
- Read Arabic & verified translation.
- Favorite/Save Hadith locally (syncs when signed in).
- Copy or Share formatted Hadith with **mandatory full citation** (`Narrator + Text + Collection & Number`).

## 14. Secondary Actions
- Toggle font size (`Standard` / `Large`) or toggle showing Bangla + English side-by-side.
- Step `< Prev | Next >` through collection.

## 15. Interactions and Gestures
- Swipe left/right on mobile moves smoothly to adjacent Hadith in collection.

## 16. Navigation Behavior
Back preserves exact scroll & filter state in `SCR-26`.

## 17. Data Requirements
- Local SQLite `hadith_items` joined with `hadith_collections`.

## 18. Loading State
Immediate local SQLite read (`< 15ms`).

## 19. Empty State
Invalid ID shows `"Hadith entry not found"` + `Return to Hadith Library` (`SCR-26`).

## 20. Error State
Inline retry if local read fails.

## 21. Offline State
100% functional offline for cached collections.

## 22. Permission-Denied State
Not applicable.

## 23. Android-Specific Behavior
Native Android Share sheet shares clean formatted text with attribution footer.

## 24. Mobile Web Behavior
Clean vertical scroll; sticky prev/next footer bar.

## 25. Tablet Behavior
Centered `680px` reading frame.

## 26. Desktop Behavior
`720px` editorial page (or right-hand detail panel inside `/knowledge/hadith`).

## 27. Accessibility Requirements
- Arabic block marked `lang="ar"`; full metadata read in logical reading order.

## 28. Analytics Events
- `hadith_viewed` (`hadith_id`, `collection_id`)

## 29. Acceptance Criteria
- [ ] Every Hadith displays narrator, collection reference, and grading source cleanly.
- [ ] Long multi-paragraph Hadith scroll cleanly without clipping or card overflow.
- [ ] Copy/Share always includes exact Hadith citation.

## 30. Dependencies and Open Questions
- Confirm scholarly explanation notes availability in starter corpus (`DEC-001`).
