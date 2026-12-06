# SCR-18 — Bookmarks & Notes

## 1. Screen ID and Name
- **Screen ID:** `SCR-18`
- **Screen Name:** Bookmarks & Notes
- **Group:** D. Quran
- **Web Route:** `/quran/bookmarks`

## 2. Product Purpose
Organize saved Quran bookmarks, personal reflection notes, and favorited Duas/Hadith (or filtered strictly cleanly by tabs) so users can return effortlessly to meaningful verses and study threads.

## 3. Target User
Students, reflective readers, and users keeping personal thematic collections.

## 4. Entry Points
- `SCR-14` (Quran Library) -> `Bookmarks` button.
- `SCR-32` (Profile) -> `My Bookmarks & Notes`.
- Desktop Sidebar -> `Bookmarks`.

## 5. Exit Points
- Tap Bookmark -> `SCR-15` (Quran Reader scrolled to exact Ayah).
- Tap Note -> `SCR-16` (Ayah Details Notes tab) or `SCR-15`.
- Tap Saved Dua/Hadith (if unified tab selected) -> `SCR-25` / `SCR-27`.

## 6. Information Hierarchy
1. **Top Bar:** `Bookmarks & Notes` + Search icon.
2. **Segmented Filter Tabs:** `Bookmarks` | `Notes` | `Saved Duas & Hadith` (optional quiet 3rd tab so saved items across Knowledge don't need separate unlinked screens!).
3. **Tag / Folder Filter Pills** (optional color/topic tags: `All`, `Reflections`, `Memorization`, `Comfort`).
4. **Chronological / Surah-Ordered List:** Clean editorial rows showing Surah:Ayah badge, Arabic snippet preview, user's note excerpt (if Note), tag pill, and timestamp.

## 7. Detailed Layout Description
Clean single-column editorial list on `bg.canvas` separated by generous spacing and subtle `surface.primary` tonal blocks (zero borders). Notes render the user's personal reflection text prominently alongside a soft tonal quote strip of the referenced Ayah (`"Al-Inshirah 94:6"`).

## 8. Component Placement
- Header: `StackHeader` + `InlineSearchBar` (collapsible).
- Tabs: `EditorialSegmentedTabs` (`Bookmarks`, `Notes`, `Favorites`).
- Filter Chips: `HorizontalTagChips`.
- List: `BookmarkItemRow` / `NoteCardRow` (with `Edit`, `Jump to Ayah`, and `Delete` actions).

## 9. Typography Rules
- Ayah Reference: `label` (`12px` SemiBold `accent.text`).
- Arabic Preview: `Amiri` (`20px`, 1–2 line clamp cleanly without slicing diacritics!).
- Note Body: `bodyMd` (`15px/23px`, `text.primary`).

## 10. Color and Surface Usage
- Tag dots use muted botanical palette (`#174B3B`, `#B69A61`, `#2C5266`, `#8A5A12`)—no neon highlighters.

## 11. Light Theme Behavior
`#F5F1E8` canvas, `#FFFCF5` note cards/rows, `#192D25` ink.

## 12. Dark Theme Behavior
`#102E28` canvas, `#193B33` note rows, `#F3EBDC` ink, `#D7BF87` Ayah references.

## 13. Primary Actions
- Tap any Bookmark/Note -> opens `SCR-15` directly at that Ayah (or `SCR-16` for inline note editing).
- Search across all personal notes and Surah names locally.

## 14. Secondary Actions
- Edit note or change tag inline.
- Delete bookmark/note (with `Undo` snackbar for `5s` or confirmation dialog for notes with text).
- Export Notes (`JSON / Markdown` via `SCR-35` or quick export button).

## 15. Interactions and Gestures
- Swipe left on mobile row reveals `Delete` (with `Undo`).
- Sort toggle: `Newest First` vs. `Quran Order (Surah 1 -> 114)`.

## 16. Navigation Behavior
Restores list scroll position and active tab when returning from `SCR-15`.

## 17. Data Requirements
- Local SQLite `quran_bookmarks`, `quran_notes`, `user_favorites` (`dua`, `hadith`) joined with `surahs` & `quran_ayahs`.
- Soft-deleted records keep `deleted_at` tombstone until synced (`SYNCHRONIZATION-STRATEGY.md`).

## 18. Loading State
Immediate local SQLite query (`< 30ms`).

## 19. Empty State
- Empty Bookmarks: `"No bookmarked Ayahs yet"` + `"Tap any Ayah while reading to save your place."` + CTA `Open Quran` (`SCR-14`).
- Empty Notes: `"Your study reflections will appear here"` + CTA `Start Reading` (`SCR-14`).

## 20. Error State
Inline retry if local DB read/delete fails.

## 21. Offline State
100% functional offline; edits queue for cloud sync when signed in.

## 22. Permission-Denied State
Not applicable.

## 23. Android-Specific Behavior
Supports TalkBack custom swipe actions (`Delete`, `Open in Reader`).

## 24. Mobile Web Behavior
Full-width clean editorial list with inline action buttons (`Open`, `Edit`, `Delete`).

## 25. Tablet Behavior
Centered `680px` list.

## 26. Desktop Behavior
`920px` master-detail layout: searchable list of Notes/Bookmarks left; full Ayah + Note editor preview right (`SCR-16` style) so users can review/edit multiple notes rapidly!

## 27. Accessibility Requirements
- Deleting a note requires clear announcement and keyboard-accessible Undo / Confirm dialog.

## 28. Analytics Events
- `bookmarks_screen_viewed` (`tab`) — never logs note contents or specific bookmarked Ayah IDs externally!

## 29. Acceptance Criteria
- [ ] Creating, editing, or deleting a note in `SCR-16` reflects immediately in `SCR-18` and vice versa.
- [ ] Quran-order sorting orders verses accurately by `(surah_id, ayah_number)`.
- [ ] Undo restores accidentally deleted bookmark cleanly.

## 30. Dependencies and Open Questions
- Confirm whether `Saved Duas & Hadith` tab stays inside `SCR-18` or links from `SCR-24`/`SCR-26` (having a 3rd tab here + filter inside `SCR-24`/`SCR-26` gives users zero dead ends!).
