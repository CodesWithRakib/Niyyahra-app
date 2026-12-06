# SCR-03 — Language Selection

## 1. Screen ID and Name
- **Screen ID:** `SCR-03`
- **Screen Name:** Language Selection
- **Group:** A. Onboarding & Setup
- **Web Route:** `/onboarding/language` (or inline modal from `/settings`)

## 2. Product Purpose
Allow users to select their primary interface language (**Bangla**, **English**, or **Arabic**) immediately, updating typography, script direction (LTR/RTL), and translation defaults cleanly.

## 3. Target User
All users during onboarding (`SCR-02` -> `SCR-03`) or returning users changing UI language via Settings (`SCR-34`).

## 4. Entry Points
- `SCR-02` (Welcome Screen) -> `Get Started`.
- `SCR-34` (Settings) -> `Language`.

## 5. Exit Points
- **Onboarding Mode (`Continue`):** Navigates to `SCR-04` (Location Setup).
- **Settings Mode (`Save` / Back):** Pops back to `SCR-34` with updated UI locale.

## 6. Information Hierarchy
1. Step indicator (`Step 1 of 3` in onboarding mode; omitted in Settings mode) + Back button.
2. Screen title (`Choose Your Language`) and brief explanation (`"Controls menus, labels, and default translations. You can change this anytime."`).
3. Three clean selectable language rows: **বাংলা (Bangla)**, **English**, **العربية (Arabic)** — each rendered in its own native script and font!
4. Live preview strip showing a sample greeting + prayer label in the selected language.
5. Sticky `Continue` / `Apply Language` primary button.

## 7. Detailed Layout Description
Quiet, focused selection screen on `bg.canvas`. Instead of cluttered flag icons (languages span nations), each row displays the native script name (`বাংলা`, `English`, `العربية`), English/localized sub-label, and a refined radio/checkmark indicator. Selecting Arabic previews RTL direction smoothly without jarring layout jumps.

## 8. Component Placement
- Header: `TopBar` with Back button + subtle linear step progress bar (`33%`).
- Body: `SelectableRowGroup` (`3` options inside a borderless `surface.primary` tonal block separated by generous `12px` spacing) + `LocalePreviewNote`.
- Footer: `PrimaryButton` (`Continue`).

## 9. Typography Rules
- Each option row uses its own native script font regardless of current UI locale (`Noto Sans Bengali` for বাংলা, `Manrope` for English, `Noto Naskh Arabic` for العربية).

## 10. Color and Surface Usage
- Active row gets `accent.tint` tonal fill and filled `brand.primary` checkmark pill (no outline border); inactive rows sit cleanly on `surface.primary`.

## 11. Light Theme Behavior
`#F5F1E8` canvas, `#FFFCF5` option list surface, `#174B3B` selected radio & CTA.

## 12. Dark Theme Behavior
`#102E28` canvas, `#193B33` option list surface, `#D7BF87` selected radio & CTA.

## 13. Primary Actions
- Tap a language option to select and preview immediately.
- Tap **Continue** (onboarding) -> saves `locale` to SQLite/preferences and advances to `SCR-04`.

## 14. Secondary Actions
- Back navigation (`SCR-02` or `SCR-34`).

## 15. Interactions and Gestures
- Single tap selects row (`instant` haptic tick on Android).
- Switching to `العربية` sets `dir="rtl"` immediately on Web; on Android, triggers smooth `I18nManager.forceRTL(true)` notice if native layout flip requires activity reload (with zero data loss).

## 16. Navigation Behavior
Preserves selected language across forward/back navigation during onboarding.

## 17. Data Requirements
- Local persistence: `user_preferences.ui_locale` (`'bn' | 'en' | 'ar'`), `default_translation_lang`.
- No network dependency (all 3 UI translation bundles are compiled locally).

## 18. Loading State
If switching to RTL on Android requires an app-shell reload, shows brief `"Applying Arabic layout..."` overlay (`< 400ms`).

## 19. Empty State
Not applicable (always defaults to OS locale or `en`).

## 20. Error State
If persistence write fails (rare storage full error), shows inline alert `"Could not save language preference."`

## 21. Offline State
100% functional offline.

## 22. Permission-Denied State
Not applicable.

## 23. Android-Specific Behavior
Uses `expo-localization` for initial default detection; handles `I18nManager` RTL switch gracefully if toggling between LTR (`bn`/`en`) and RTL (`ar`).

## 24. Mobile Web Behavior
Full-width mobile container (`maxWidth: 480px`), `Continue` anchored cleanly above bottom viewport safe area.

## 25. Tablet Behavior
Centered narrow column (`maxWidth: 520px`) with generous canvas margins.

## 26. Desktop Behavior
Centered editorial cardless column (`maxWidth: 540px`) with top breadcrumb/step indicator.

## 27. Accessibility Requirements
- Each language option has `role="radio"`, `aria-checked`, and explicit `lang` attribute (`lang="bn"`, `lang="en"`, `lang="ar"`) so TalkBack/NVDA switches pronunciation engines accurately.

## 28. Analytics Events
- `language_selected` (`locale: 'bn' | 'en' | 'ar'`, `context: 'onboarding' | 'settings'`).

## 29. Acceptance Criteria
- [ ] All 3 languages render in their bundled native fonts offline.
- [ ] No national flags are used to represent languages.
- [ ] Switching to Arabic applies RTL alignment accurately; switching back to Bangla/English restores LTR.

## 30. Dependencies and Open Questions
- Complete localized UI strings file (`en.json`, `bn.json`, `ar.json`) verified by native speakers.
