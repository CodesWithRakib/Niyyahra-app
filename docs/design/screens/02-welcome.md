# SCR-02 — Welcome Screen

## 1. Screen ID and Name
- **Screen ID:** `SCR-02`
- **Screen Name:** Welcome Screen
- **Group:** A. Onboarding & Setup
- **Web Route:** `/welcome`

## 2. Product Purpose
Introduce NIYYAHRA's three calm pillars (*Practice, Knowledge, Growth*) with editorial dignity and clarify its privacy-first, guest-ready promise before setup begins.

## 3. Target User
First-time users prior to completing onboarding.

## 4. Entry Points
- `SCR-01` (Splash Screen) when `onboarding_completed = false`.

## 5. Exit Points
- **Primary CTA (`Get Started`):** Navigates to `SCR-03` (Language Selection).
- **Secondary Action (`Explore as Guest / Quick Skip`):** Jumps directly to `SCR-04` (Location Setup) with system default language.
- **Privacy Footer Link:** Opens `SCR-36` (Privacy & About) in a modal/sub-route so users can inspect privacy commitments before setup.

## 6. Information Hierarchy
1. Quiet NIYYAHRA wordmark & subtle geometric accent line.
2. Editorial headline (`"Your faith. Your journey."` / localized greeting).
3. Concise 3-pillar summary (**Practice** · **Knowledge** · **Growth**) presented as clean typographic rows—not noisy icon cards.
4. Primary CTA (`Get Started`) + secondary privacy assurance note (`"No account required. Your worship stays private."`).

## 7. Detailed Layout Description
Asymmetric editorial layout rather than a generic 3-slide carousel:
- **Mobile:** Top third holds the brand mark and generous open canvas; middle third presents the bold editorial headline and three cleanly spaced pillar lines separated by `16px` vertical whitespace rhythm; bottom anchored action zone holds a full-radius pill `Get Started` button and quiet `"Already backed up? Sign in"` link (opens `SCR-35` auth sheet for returning users restoring cloud data!).
- **Desktop Web:** Two-column asymmetric split (`55%` left editorial welcome & pillar list on `bg.canvas`; `45%` right calm `surface.primary` panel with a curated Quranic invitation quote and direct `Get Started` / `Restore Backup` entry).

## 8. Component Placement
- Top left: `BrandWordmark` (`24px`).
- Middle: `DisplayHeadline` (`displayLg`), `PillarRow` x3 (`ListRow` without chevron, `16px` vertical rhythm).
- Bottom: `PrimaryButton` (`Get Started`), `TextButton` (`Restore from Cloud Backup` -> `SCR-35` modal, and `Privacy Promise` -> `SCR-36`).

## 9. Typography Rules
- Headline: `displayLg` (`32px/40px`, SemiBold).
- Pillar titles: `headingMd` (`18px/26px`), paired with `bodyMd` one-line descriptions.

## 10. Color and Surface Usage
- Canvas `bg.canvas` (`#F5F1E8` / `#102E28`); thin `accent.decorative` (`#B69A61` / `#D7BF87`) vertical rule (`2px`) beside the 3-pillar list.

## 11. Light Theme Behavior
`#F5F1E8` background, `#192D25` ink, `#174B3B` primary button with `#FFFCF5` text.

## 12. Dark Theme Behavior
`#102E28` background, `#F3EBDC` ink, `#D7BF87` primary button with `#102E28` text.

## 13. Primary Actions
- **Get Started:** Navigates to `SCR-03`.

## 14. Secondary Actions
- **Restore Backup (Sign In):** Opens `SCR-35` sign-in flow for returning multi-device users.
- **Privacy Promise:** Opens `SCR-36` Privacy Summary modal.

## 15. Interactions and Gestures
Single-screen editorial flow—zero forced multi-page swipe tutorials.

## 16. Navigation Behavior
Back button on Android prompts exit confirmation or minimizes app (cannot pop back to Splash).

## 17. Data Requirements
Reads system locale (`Intl` / Expo Localization) to pre-detect default language before `SCR-03`.

## 18. Loading State
None (pure static localized copy + bundled assets).

## 19. Empty State
Not applicable.

## 20. Error State
If returning user taps `Restore Backup` while offline, displays calm inline toast: `"Connect to the internet to restore a cloud backup, or continue setup offline."`

## 21. Offline State
100% functional offline for new users (`Get Started` -> `SCR-03`).

## 22. Permission-Denied State
Not applicable.

## 23. Android-Specific Behavior
Edge-to-edge safe area insets respected; bottom CTA stays `24dp` above gesture bar.

## 24. Mobile Web Behavior
Single vertical column with sticky bottom CTA on short viewports (`< 680px` height).

## 25. Tablet Behavior
Centered editorial frame (`maxWidth: 560px`) with generous `bg.canvas` margins.

## 26. Desktop Behavior
Two-column asymmetric welcome layout centered in `1040px` container.

## 27. Accessibility Requirements
- Logical heading order (`H1` welcome headline, `H2` pillars).
- `Restore Backup` and `Privacy Promise` have `>= 44x44px` / `48x48dp` hit areas.

## 28. Analytics Events
- `onboarding_started` (no PII).

## 29. Acceptance Criteria
- [ ] User can proceed to `SCR-03` in one tap with zero login wall.
- [ ] Returning user has a clear path to restore existing cloud sync (`SCR-35`).
- [ ] Layout contains no decorative mosque/crescent illustrations or generic swipe dots.

## 30. Dependencies and Open Questions
- Final localized welcome headline copy approval in `bn` and `ar`.
