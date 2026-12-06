# SCR-36 — Privacy & About

## 1. Screen ID and Name
- **Screen ID:** `SCR-36`
- **Screen Name:** Privacy & About
- **Group:** H. Profile & Settings
- **Web Route:** `/settings/about` (with sub-sections or expandable drawers for Privacy Policy, Terms, Sources, Delete Account)

## 2. Product Purpose
Provide complete transparency on user privacy, data controls (including permanent cloud account deletion and analytics opt-out), religious content source attributions & licenses, and NIYYAHRA version information.

## 3. Target User
Privacy-conscious users, reviewers verifying religious sources, and authenticated users exercising data deletion rights.

## 4. Entry Points
- `SCR-32` (Profile) -> `Privacy & About`.
- `SCR-34` (Settings) -> `Privacy & About`.
- `SCR-02` (Welcome) -> `Privacy Promise`.
- `SCR-35` (Backup & Sync) -> `Delete Cloud Account`.

## 5. Exit Points
- Back -> `SCR-32` / `SCR-34` / `SCR-02`.

## 6. Information Hierarchy
1. **Top Bar:** `Privacy & About`.
2. **Brand Identity Header:** Minimal NIYYAHRA mark, `"Your faith. Your journey."`, App Version (`1.0.0`) + Content Bundle Version (`v2026.1`).
3. **Privacy Controls (Interactive):**
   - `Anonymous Diagnostics / Crash Reports` toggle (default opt-in or strict minimal—zero worship data ever included!).
   - `Delete Cloud Account & Data` (visible when authenticated, requires re-authentication / typed confirmation!).
   - `Clear All Local App Data` (guarded confirmation for resetting device completely).
4. **Content Sources & Attributions (Crucial Trust Section):** Expandable list showing exact Quran text edition, Bangla & English translation credits, Hadith sources, Tafsir sources, Reciter credits, GeoNames `cities15000` city directory attribution (`www.geonames.org`, CC BY 4.0), and Open-Source Software Licenses.
5. **Legal & Support:** `Privacy Policy`, `Terms of Service`, `Report a Content / Text Issue` (opens structured email/feedback link to report typos in translations/citations!).

## 7. Detailed Layout Description
Quiet, trustworthy editorial reference screen on `bg.canvas` with `surface.primary` grouped rows. Sources & Attributions expand cleanly inline or open readable modal sheets offline (bundled so users can inspect sources even without internet!).

## 8. Component Placement
- Header: `StackHeader` (`Privacy & About`).
- Brand Block: `CompactBrandLockup` (Emblem + Version + Content Pack Version).
- Privacy Group: `ToggleRow(Diagnostics)`, `DestructiveRow(Delete Cloud Account)`, `DestructiveRow(Reset Local Data)`.
- Attribution Group: `NavigationRow(Content Sources & Scholarly Credits)`, `NavigationRow(Open-Source Licenses)`.
- Legal & Support Group: `NavigationRow(Privacy Policy)`, `NavigationRow(Terms of Service)`, `NavigationRow(Report a Text Issue)`.

## 9. Typography Rules
- Version & Hash metadata: `bodySm` (`text.secondary`, `tabular-nums`).

## 10. Color and Surface Usage
- Destructive controls (`Delete Cloud Account`, `Reset Local Data`) sit cleanly separated in `status.errorText` (`#99352E` Light / `#F29B92` Dark) and trigger explicit confirmation dialogs.

## 11. Light Theme Behavior
`#F5F1E8` canvas, `#FFFCF5` grouped containers, `#192D25` text, `#99352E` destructive link.

## 12. Dark Theme Behavior
`#102E28` canvas, `#193B33` grouped containers, `#F3EBDC` text, `#F29B92` destructive link.

## 13. Primary Actions
- Inspect Privacy Policy, Content Attributions, and License credits offline.
- Toggle telemetry/diagnostics opt-out.
- Execute **Delete Cloud Account** (`DELETE /api/v1/account` -> requires typing `"DELETE"` or fresh OTP/re-auth -> revokes tokens, clears cloud link, explains 30-day hard purge guarantee).

## 14. Secondary Actions
- `Report a Content / Text Issue` (pre-fills App Version, Content Pack Version, and device locale in a calm feedback form or `mailto:` so scholars/editors can fix any reported typo fast!).

## 15. Interactions and Gestures
- Destructive actions always require a two-step modal confirmation preventing accidental taps.

## 16. Navigation Behavior
Accessible even before onboarding completes (`SCR-02` Privacy link opens cleanly without requiring onboarding state).

## 17. Data Requirements
- Bundled local `attributions.json`, `privacy_summary.md`, `terms_summary.md`, and active `content_manifest_version` from SQLite.
- Authenticated account deletion calls `DELETE /api/v1/account`.

## 18. Loading State
Account deletion shows modal progress (`"Deleting cloud account..."`) until server confirms revocation.

## 19. Empty State
Not applicable.

## 20. Error State
If account deletion fails because device is offline: `"Deleting your cloud account requires an internet connection. Please connect and retry."`

## 21. Offline State
Privacy summary, content sources, licenses, and local data reset work 100% offline. Cloud account deletion requires connectivity.

## 22. Permission-Denied State
Not applicable.

## 23. Android-Specific Behavior
Complies strictly with Google Play Data Safety & In-App Account Deletion Policy (authenticated users can delete their account directly inside the app via `SCR-36`, plus web fallback URL `/settings/about`!).

## 24. Mobile Web Behavior
Direct URL `/settings/about` also serves as the publicly reachable Play Store "Account Deletion Request" & Privacy Policy host!

## 25. Tablet Behavior
Centered `640px` editorial page.

## 26. Desktop Behavior
`760px` structured documentation & privacy hub.

## 27. Accessibility Requirements
- Confirmation modals trap focus properly and default initial focus to `Cancel` (safe default) rather than `Delete`.

## 28. Analytics Events
- `account_deletion_requested` (aggregate counter only, zero PII retained).

## 29. Acceptance Criteria
- [ ] Google Play In-App Account Deletion policy fully satisfied inside `SCR-36` and on Web.
- [ ] All religious content sources, translators, and licenses are inspectable offline.
- [ ] Telemetry opt-out persists locally and disables optional diagnostic SDKs immediately.

## 30. Dependencies and Open Questions
- Pending `DEC-005` (Legal Counsel review of final Privacy Policy & Terms of Service text and operating entity details) and `DEC-001` (finalized attribution credits).
