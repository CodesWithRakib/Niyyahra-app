# SCR-16 — Ayah Details

## 1. Screen ID and Name
- **Screen ID:** `SCR-16`
- **Screen Name:** Ayah Details
- **Group:** D. Quran
- **Web Route:** `/quran/[surahId]/[ayahNumber]` (and rendered inline in Desktop Reader right panel)

## 2. Product Purpose
Provide a focused study space for a single Ayah—uniting its Arabic script, multiple translations, separately attributed Tafsir, personal reflection notes, bookmarking, and respectful sharing.

## 3. Target User
Reflective readers, learners studying verse context (*Tafsir*), and users recording personal Quran notes.

## 4. Entry Points
- `SCR-15` (Quran Reader) -> tap any Ayah.
- `SCR-06` (Home Dashboard) -> Daily Ayah spotlight.
- `SCR-18` (Bookmarks & Notes) -> tap Note -> `View Ayah Details`.

## 5. Exit Points
- Close / Back -> `SCR-15` (returns to exact Ayah scroll position).
- `Prev Ayah` / `Next Ayah` stepper -> stays within `SCR-16` for consecutive study.
- `Play Audio` -> updates `SCR-17` / mini audio player.

## 6. Information Hierarchy
1. **Top Context Header:** `Surah Al-Fatiha · 1:2` + `< Prev | Next >` Ayah buttons + `Bookmark` & `Play` icons.
2. **Primary Arabic Verse Block:** Generous centered/right-aligned Uthmani Arabic text (`Amiri`).
3. **Segmented Study Tabs:** `Translation` | `Tafsir` | `Notes & Reference` (explicitly separating Divine scripture, human translation, and scholarly Tafsir!).
4. **Active Tab Content:**
   - *Translation:* Selected Bangla/English translations with explicit translator attribution.
   - *Tafsir:* Sourced Tafsir commentary with book & scholar attribution and clear `"Scholarly Exegesis"` label.
   - *Notes & Reference:* Surah, Ayah, Juz, Hizb, Page number + personal private reflection note editor (`auto-saved`).
5. **Bottom Action Strip:** `Copy with Citation` | `Share Text` | `Bookmark / Tag`.

## 7. Detailed Layout Description
Elevated reading sheet (`surface.primary`) on mobile modal/push stack; on Desktop Web (`/quran/[surahId]`), seamlessly opens as the `340px–380px` Right Contextual Panel alongside `SCR-15` (and also resolves cleanly as a full standalone URL `/quran/1/2` if shared or opened directly!).

## 8. Component Placement
- Header: `ModalOrStackHeader` (`Al-Baqarah 2:255`) + `AyahStepperArrows`.
- Scripture Block: `ArabicVerseDisplay` (`Amiri`).
- Tabs: `EditorialUnderlineTabs` (`Translation`, `Tafsir`, `Notes & Reference`).
- Note Editor: `AutoGrowTextarea` + `"Saved locally"` subtle status indicator.
- Actions: `ActionIconRow` (`Play`, `Bookmark`, `Copy`, `Share`).

## 9. Typography Rules
- Arabic Ayah: `Amiri` (`28px–32px`, `lineHeight: 2.0x`).
- Tafsir prose: `bodyLg` (`16px`, `lineHeight: 27px`, comfortable serif/sans measure).
- Source Attribution: `bodySm` (`text.secondary`) pinned visibly above Tafsir text.

## 10. Color and Surface Usage
- Tafsir tab includes a calm `status.infoBg` header tag (`"Tafsir Ibn Kathir — Scholarly Commentary"`) distinguishing commentary from Quran text.

## 11. Light Theme Behavior
`#FFFCF5` sheet surface, `#192D25` text, `#174B3B` active tab underline & actions.

## 12. Dark Theme Behavior
`#193B33` sheet surface, `#F3EBDC` text, `#D7BF87` active tab underline & accents.

## 13. Primary Actions
- Switch between `Translation`, `Tafsir`, and `Notes`.
- Add/edit personal reflection note (persisted immediately to SQLite `quran_notes`).
- Bookmark Ayah (with optional color/collection tag).

## 14. Secondary Actions
- Copy Arabic + Translation + mandatory citation (`"— Quran, Al-Baqarah (2:255)"`).
- Play single Ayah recitation.

## 15. Interactions and Gestures
- Swipe left/right (or tap `< / >`) moves smoothly to adjacent Ayah without closing `SCR-16`.
- Note editor auto-saves `500ms` after typing stops.

## 16. Navigation Behavior
Closing returns directly to `SCR-15` scrolled to whichever Ayah the user stepped to inside `SCR-16`!

## 17. Data Requirements
- Local SQLite: `quran_ayahs`, `quran_translations`, `quran_tafsir` (cached/downloaded packs), `quran_bookmarks`, `quran_notes`.
- Online fallback fetch for Tafsir pack if not yet downloaded locally (`GET /api/v1/content/tafsir/:surah/:ayah`).

## 18. Loading State
Arabic and bundled translations load instantaneously (`< 20ms`). Undownloaded Tafsir shows clean 3-line skeleton while fetching.

## 19. Empty State
- Notes tab before user writes anything: `"Record a personal reflection for this Ayah. Your notes stay private and sync only if you enable Backup & Sync."`

## 20. Error State
If online Tafsir fetch fails: `"Could not load Tafsir right now."` + `Retry` button + `"Download Tafsir for offline study"` link.

## 21. Offline State
Arabic, Translations, Bookmarks, Notes, and downloaded Tafsir work 100% offline. If Tafsir wasn't downloaded offline, displays calm message: `"Tafsir requires an internet connection or an offline Tafsir pack download."`

## 22. Permission-Denied State
Not applicable.

## 23. Android-Specific Behavior
Uses native Android `Share` intent cleanly for formatted Ayah text; keyboard avoids covering the Note input via `KeyboardAvoidingView` / `adjustResize`.

## 24. Mobile Web Behavior
Full route or slide-up sheet; native `navigator.share` with clipboard fallback on browsers without Web Share API.

## 25. Tablet Behavior
Centered modal sheet (`maxWidth: 640px`) or side panel inside Reader.

## 26. Desktop Behavior
Embedded right panel (`360px`) inside `SCR-15` Reader, plus full standalone editorial view when visited via `/quran/[surahId]/[ayahNumber]`.

## 27. Accessibility Requirements
- Tab transitions announce active panel cleanly; Copy button announces `"Ayah copied to clipboard"` via toast & `aria-live`.

## 28. Analytics Events
- `ayah_details_viewed` (`tab: 'translation' | 'tafsir' | 'notes'`) — never logs personal note text!

## 29. Acceptance Criteria
- [ ] Tafsir always displays explicit scholar/book attribution separately from Quran translation.
- [ ] Copying or sharing an Ayah always appends exact `Surah Name (Surah:Ayah)` citation.
- [ ] Personal notes auto-save offline reliably.

## 30. Dependencies and Open Questions
- Requires `DEC-001` approval for English and Bangla Tafsir sources.
