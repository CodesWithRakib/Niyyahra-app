# SCR-26 — Hadith Library

## 1. Screen ID and Name
- **Screen ID:** `SCR-26`
- **Screen Name:** Hadith Library
- **Group:** F. Dua & Hadith
- **Web Route:** `/knowledge/hadith`

## 2. Product Purpose
Give users trustworthy, calm access to curated, scholar-verified Hadith collections and topic-based teachings (*Kindness, Patience, Prayer, Character, Intention*) with strict citation and authenticity transparency.

## 3. Target User
Daily learners reading the Hadith of the Day or studying Prophetic character by topic/collection.

## 4. Entry Points
- `SCR-06` (Home Dashboard) -> Contextual `Hadith` link or Daily Hadith card.
- `SCR-08` (Notifications Center) -> Daily Hadith notification.
- Desktop Sidebar -> `Hadith Library`.

## 5. Exit Points
- Tap any Hadith -> `SCR-27` (Hadith Details).
- Back -> `SCR-06` (or Sidebar root).

## 6. Information Hierarchy
1. **Top Bar:** `Hadith Library` + `Saved` filter icon.
2. **Daily Highlight Strip:** Quiet editorial quote excerpt of today's curated Hadith -> opens `SCR-27`.
3. **Search Input:** Search across Arabic, English, Bangla text, narrator, or Hadith number.
4. **Browse Modes:** `By Topic` (e.g., *Intention & Sincerity*, *Prayer*, *Patience*, *Family & Kindness*, *Charity*) | `By Collection` (e.g., *40 Hadith Nawawi*, *Riyad as-Salihin*, *Selected Sahih al-Bukhari*, *Selected Sahih Muslim*).
5. **Hadith Index Rows:** Concise excerpt (2–3 lines), Narrator/Collection reference (`Sahih al-Bukhari 6018`), and verified Grading pill (`Sahih` / `Hasan`).

## 7. Detailed Layout Description
Editorial catalog on `bg.canvas` separated by generous vertical rhythm and subtle `surface.primary` shifts (zero borders). Avoids cluttering every row with decorative scroll icons; lets clean typography and structured collection/grading pills shine.

## 8. Component Placement
- Header: `StackHeader` + `IconButton(Favorites)`.
- Spotlight: `SubtleBannerCard` (`Today's Curated Hadith` -> `SCR-27`).
- Search: `SearchInput`.
- Tabs: `EditorialSegmentedTabs` (`Topics`, `Collections`).
- List: `HadithSummaryRow` (Topic/Excerpt, Source Book & Number, Grading pill, Favorite icon).

## 9. Typography Rules
- Hadith Excerpt: `bodyLg` (`16px/25px`).
- Source & Grading: `label` (`12px` SemiBold).

## 10. Color and Surface Usage
- Grading pill uses calm `status.successBg` (`Sahih`) or `status.infoBg` (`Hasan`)—never fabricated if absent.

## 11. Light Theme Behavior
`#F5F1E8` canvas, `#FFFCF5` daily highlight, `#174B3B` active tabs & tags.

## 12. Dark Theme Behavior
`#102E28` canvas, `#193B33` highlight, `#D7BF87` active tabs & tags.

## 13. Primary Actions
- Filter by Topic or Collection -> tap Hadith row -> `SCR-27`.
- Search keywords or book numbers locally.

## 14. Secondary Actions
- Toggle favorite bookmark inline.

## 15. Interactions and Gestures
- Local SQLite FTS5 instant search across Bangla, English, and Arabic.

## 16. Navigation Behavior
Preserves Topic/Collection tab and scroll position when returning from `SCR-27`.

## 17. Data Requirements
- Local SQLite `hadith_collections`, `hadith_topics`, `hadith_items` (`id`, `collection_id`, `hadith_number`, `narrator`, `arabic_text`, `translation_en`, `translation_bn`, `grading`, `grading_source`, `reference_code`).

## 18. Loading State
Immediate local SQLite read (`< 25ms`).

## 19. Empty State
Empty search: `"No Hadith matched your search in the verified library."` + `Clear Filters`.

## 20. Error State
Inline retry if local DB query fails.

## 21. Offline State
100% functional offline for downloaded/bundled curated collections; clearly notes if optional extended collections require download.

## 22. Permission-Denied State
Not applicable.

## 23. Android-Specific Behavior
Uses `FlashList` for smooth scrolling.

## 24. Mobile Web Behavior
Sticky search + tabs.

## 25. Tablet Behavior
2-column topics overview + list.

## 26. Desktop Behavior
`960px` master-detail workspace: Collections/Topics & List left, full `SCR-27` Hadith reader right!

## 27. Accessibility Requirements
- Grading pill and full book reference included cleanly in row accessibility summary.

## 28. Analytics Events
- `hadith_library_viewed` (`browse_mode`)

## 29. Acceptance Criteria
- [ ] Zero Hadith displayed without a source reference (`collection` + `number`).
- [ ] Authenticity grading is displayed strictly from verified CMS metadata, never inferred.
- [ ] Search works offline across Bangla & English.

## 30. Dependencies and Open Questions
- Confirm initial curated collections scope for v1.0 (`40 Hadith Nawawi` + curated topical *Bukhari/Muslim/Riyad as-Salihin* packs) pending `DEC-001`.
