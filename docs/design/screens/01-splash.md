# SCR-01 — Splash Screen

## 1. Screen ID and Name
- **Screen ID:** `SCR-01`
- **Screen Name:** Splash Screen
- **Group:** A. Onboarding & Setup
- **Web Route:** `/` (instant hydration redirect gate)

## 2. Product Purpose
Provide a calm, dignified cold-start transition while locally initializing SQLite, loading bundled fonts, reading user preferences (`language`, `theme`, `onboarding_complete`), and routing cleanly to either Onboarding (`SCR-02`) or Home (`SCR-06`) without network blocking.

## 3. Target User
All users (first-time installers and returning daily users across Guest and Authenticated states).

## 4. Entry Points
- Android app cold launch or deep-link entry prior to navigation hydration.
- Web root `/` initial visit (redirects server-side or immediately on client hydration based on local onboarding state).

## 5. Exit Points
- **New / Unonboarded User:** Auto-advances to `SCR-02` (Welcome Screen).
- **Onboarded User:** Auto-advances to `SCR-06` (Home Dashboard) or requested deep-link destination (`SCR-09`, `SCR-15`, etc.).

## 6. Information Hierarchy
1. Centered NIYYAHRA brand emblem (refined calligraphic *Nun* geometric mark).
2. Brand wordmark (`NIYYAHRA`) and quiet tagline (`Your faith. Your journey.`).
3. Subtle indeterminate initialization indicator (shown only if hydration exceeds `800ms`).

## 7. Detailed Layout Description
Full-bleed vertical canvas centered horizontally and vertically with generous surrounding space (`>= 65%` open canvas). No header, no bottom navigation, no marketing banners, and no generic mosque/landscape backdrops. On Android, merges seamlessly with native `expo-splash-screen` (`#102E28` dark forest canvas or system-matched theme) to avoid any white flash.

## 8. Component Placement
- **Center Focal Stack:** `BrandEmblem` (`72px`) -> `16px` gap -> `Wordmark` (`displayLg`) -> `8px` gap -> `Tagline` (`bodyMd`).
- **Bottom Safe Area (`48px` from bottom):** Quiet `InlineProgressDot` (only rendered if boot > `800ms`).

## 9. Typography Rules
- Wordmark: `Manrope` SemiBold, `32px`, tracked (`+2px` uppercase editorial tracking).
- Tagline: `Manrope` Regular (or localized `bn`/`ar`), `15px`, `lineHeight: 23px`.

## 10. Color and Surface Usage
- Uses deep botanical canvas (`#102E28` unified launch splash on Android for serene first impression, or themed `bg.canvas`) with warm parchment/gold emblem (`#D7BF87` / `#F3EBDC`).

## 11. Light Theme Behavior
If Web renders `/` briefly before redirect, uses Light `bg.canvas` (`#F5F1E8`) with `brand.primary` (`#174B3B`) mark and `text.secondary` (`#55635C`) tagline; Android OS splash remains dark forest (`#102E28`) or matches system Dark/Light mode via Android 12+ SplashScreen API.

## 12. Dark Theme Behavior
Canvas `#102E28`, emblem `#D7BF87`, wordmark `#F3EBDC`, tagline `#B8C9BC`.

## 13. Primary Actions
None (automatic deterministic transition once local state resolves; target `< 1.2s`).

## 14. Secondary Actions
None.

## 15. Interactions and Gestures
Non-interactive during brief boot window; back press ignored until transition completes.

## 16. Navigation Behavior
Replaces history stack (`router.replace`) so pressing Android hardware Back from `SCR-02` or `SCR-06` never returns to the splash screen.

## 17. Data Requirements
- Local SQLite read: `user_preferences` (`onboarding_completed`, `locale`, `theme_mode`, `location_configured`).
- Local font verification (`Amiri`, `Noto Sans Bengali`, `Manrope`).
- Zero required network calls.

## 18. Loading State
The screen itself is the boot state. If SQLite migration takes `> 800ms` (e.g., first-time local Quran FTS index seeding), displays localized subtle text: `"Preparing your offline library..."`.

## 19. Empty State
Not applicable (if preferences table is empty, routes immediately to `SCR-02`).

## 20. Error State
If SQLite database initialization fails due to corrupted local storage, displays a clean inline recovery prompt (`"Unable to open local storage"`) with two actions: **Retry** and **Reset Local Data** (with warning).

## 21. Offline State
Fully functional offline; never waits on API health checks or remote auth token refresh before routing.

## 22. Permission-Denied State
Not applicable (no runtime permissions requested on Splash).

## 23. Android-Specific Behavior
Uses `expo-splash-screen` (`preventAutoHideAsync()` -> `hideAsync()`) synchronized with root layout ready to prevent double-splash flicker. Honors Android 12+ system splash icon guidelines.

## 24. Mobile Web Behavior
Server-side / edge check or instant client redirect; avoids lingering artificial splash delays (`0ms` artificial timer on Web).

## 25. Tablet Behavior
Same centered focal lockup with enlarged clear-space proportions.

## 26. Desktop Behavior
Web `/` immediately redirects (`307` or client replace) to `/home` if onboarded cookie/localStorage flag exists, or `/welcome` on first visit; never forces a 2-second splash wait on desktop browsers.

## 27. Accessibility Requirements
- Emblem marked `accessibilityLabel="NIYYAHRA"` (`role="img"`).
- Announces transition cleanly via screen reader focus transfer to destination screen heading.

## 28. Analytics Events
- `app_cold_start` (local timing bucket only, no PII, respects privacy opt-out).

## 29. Acceptance Criteria
- [ ] Cold start transitions to `SCR-02` or `SCR-06` in `<= 2.0s` offline on Android.
- [ ] Zero network dependency during boot.
- [ ] Back button from destination screen never returns to `SCR-01`.
- [ ] SQLite migration failure presents recoverable error state rather than crash.

## 30. Dependencies and Open Questions
- Depends on `DEC-003` (final SVG vector mark approval).
