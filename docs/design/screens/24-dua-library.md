# SCR-24 — Dua Library

## 1. Screen ID and Name
- **Screen ID:** `SCR-24`
- **Screen Name:** Dua Library
- **Group:** F. Dua & Hadith
- **Web Route:** `/knowledge/dua`

## 2. Product Purpose
Offer a well-organized, verified directory of authentic Quranic and Prophetic supplications (*Duas*) across daily situations, searchable across Arabic, Bangla, and English.

## 3. Target User
Users seeking specific daily Duas (morning/evening, travel, distress, forgiveness, family, sleep) with reliable citations.

## 4. Entry Points
- `SCR-06` (Home Dashboard) -> Contextual `Dua` link.
- Desktop Sidebar -> `Dua Library`.
- `SCR-18` (Bookmarks & Notes) -> Browse Duas.

## 5. Exit Points
- Tap any Dua -> `SCR-25` (Dua Details).
- Back -> `SCR-06` (or Sidebar root).

## 6. Information Hierarchy
1. **Top Bar:** `Dua Library` + `Favorites Only` toggle icon.
2. **Search Input:** Instant offline search across titles, occasions, and translations (`bn`/`en`/`ar`).
3. **Editorial Category Directory:** Clean topic rows (`Morning & Evening`, `Prayer & Mosque`, `Home & Travel`, `Protection & Ease`, `Forgiveness & Guidance`, `Quranic Rabbana Duas`) showing item count per category.
4. **Expanded / Filtered Dua List:** Shows Dua title, brief Arabic opening snippet, occasion summary, and source badge (`e.g., Hisn al-Muslim · Sahih Muslim`).

## 7. Detailed Layout Description
Clean editorial index on `bg.canvas`. Instead of 12 identical colorful icon tiles, categories appear as full-radius pill filters (`pill` radius) or clean 2-column typographic category rows separated by generous whitespace, followed by the borderless Dua list rows.

## 8. Component Placement
- Header: `StackHeader` + `IconButton(Favorites Filter)`.
- Search: `SearchInput` (`"Search Duas by topic or keyword..."`).
- Categories: `HorizontalCategoryChips` (and clean category overview when search is empty).
- List: `DuaListRow` (Title, 1-line Arabic opening, Reference badge, Bookmark toggle).

## 9. Typography Rules
- Dua Title: `headingMd` (`17px` SemiBold).
- Arabic Preview: `Amiri` (`20px`, 1 line, `dir="rtl"`).
- Reference Tag: `bodySm` (`text.secondary`).

## 10. Color and Surface Usage
- Category pills use borderless `surface.subtle` (`pill` radius); active category fills cleanly with `brand.primary` (`#174B3B` Light / `#D7BF87` Dark).

## 11. Light Theme Behavior
`#F5F1E8` canvas, `#FFFCF5` search & category surfaces, `#174B3B` active chips & favorites.

## 12. Dark Theme Behavior
`#102E28` canvas, `#193B33` surfaces, `#D7BF87` active chips & favorites.

## 13. Primary Actions
- Browse by category or search -> tap Dua row -> opens `SCR-25` (Dua Details).
- Toggle favorite bookmark inline.

## 14. Secondary Actions
- Filter by `Favorites` only.

## 15. Interactions and Gestures
- Instant local FTS5 search (`<= 100ms`).

## 16. Navigation Behavior
Preserves selected category & scroll position when returning from `SCR-25`.

## 17. Data Requirements
- Local SQLite `duas` + `dua_categories` + `duas_fts` + `user_favorites` (populated via verified Admin CMS bundle).

## 18. Loading State
Immediate local SQLite query (`< 25ms`).

## 19. Empty State
- Empty search: `"No Duas matched your search"` + `Clear Filters`.
- Empty Favorites: `"Save Duas you recite often for quick access here."`

## 20. Error State
Inline retry if local DB query fails.

## 21. Offline State
100% functional offline (core Dua corpus bundled locally).

## 22. Permission-Denied State
Not applicable.

## 23. Android-Specific Behavior
Uses `FlashList` for smooth scrolling across large Dua collections.

## 24. Mobile Web Behavior
Sticky search and category chips.

## 25. Tablet Behavior
2-column category grid + list.

## 26. Desktop Behavior
`960px` master-detail workspace: Category filter + Dua list left, active `SCR-25` Dua Details preview right!

## 27. Accessibility Requirements
- Favorite toggle announces `"Added to favorite Duas"` / `"Removed from favorites"`.

## 28. Analytics Events
- `dua_library_viewed` (`category`)

## 29. Acceptance Criteria
- [ ] Every Dua entry displays a non-empty verified source attribution.
- [ ] Search works across Bangla, English, and Arabic offline.
- [ ] Favorites filter persists across restarts and syncs when signed in.

## 30. Dependencies and Open Questions
- Requires `DEC-001` scholarly clearance of initial *Hisn al-Muslim* / Quranic Dua corpus.
