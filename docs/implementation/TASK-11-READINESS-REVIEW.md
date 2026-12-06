# NIYYAHRA — TASK-11 Readiness Review & Execution Proposal

**Document ID:** `IMPL-009`  
**Review Date:** 2026-12-06  
**Scope Reviewed:** `TASK-11` ONLY (Shared-Contract Component Library Implementation across `apps/mobile` and `apps/web`)  
**Repository Baseline:** `TASK-01` through `TASK-10` complete (`54/54` Vitest tests, uncached monorepo build/typecheck/lint, `next build`, Hermes Android `expo export --platform android`)

---

## 1. Exact `TASK-11` Definition

From [TASK-BREAKDOWN.md](./TASK-BREAKDOWN.md) (`IMPL-004`), [FEATURE-DEPENDENCIES.md](./FEATURE-DEPENDENCIES.md) (`IMPL-003`), and [DEFINITION-OF-DONE.md](./DEFINITION-OF-DONE.md) (`IMPL-005`):

- **Task Title / Description:** Build shared-contract Component Library across Mobile & Web (`Button`, `Inputs`, `BottomTabBar`, `EditorialSidebar`, `BottomSheet`/`ModalDialog`, `ArabicScriptureBlock`, `Toast`, `Charts`) matching [COMPONENT-LIBRARY.md](../design/COMPONENT-LIBRARY.md). *(Also spans domain reusable primitives explicitly specified in `COMPONENT-LIBRARY.md`: `Selector`/`SegmentedControl`/`FilterChipRow`/`Badge`/`Switch`, `EditorialTabs`, `ListRow`/`NavigationRow`/`SettingsGroup`, `NotificationBanner`, `MiniAudioBar`/`AudioTransportControls`/`AudioScrubber`, `AyahVerseRow`, `PrayerCountdownHero`/`PrayerTimeRow`, `TasbihDial`, `ProgressRing`/`MinimalBarChart`, and `EmptyState`/`SkeletonLoader`/`ErrorState`.)*
- **Canonical Dependencies:** `TASK-02` (`@niyyahra/tokens`), `TASK-05` (`@niyyahra/i18n`), plus completed `TASK-10` platform styling/routing/test foundations (`apps/mobile`, `apps/web`).
- **Priority:** `P0`
- **Deliverables:** `apps/mobile/src/components` + `apps/web/src/components`
- **Acceptance Criteria:** Matches `COMPONENT-LIBRARY.md` variants, `48dp`/`44px` touch/hit areas, Light (`#F5F1E8`/`#FFFCF5`) & Dark (`#102E28`/`#193B33`) tokens, WCAG 2.1 AA contrast, English/Bangla/Arabic RTL/bidi parity, zero visible borders, zero drop shadows (`elevation: 0` / `box-shadow: none`), and full-radius pill geometry where specified.
- **Verification Method:** Component unit tests + Storybook/visual/accessibility verification (`TESTING-STRATEGY.md` expects `@testing-library/react` + Vitest on Web and React Native Testing Library / Vitest component testing on Mobile).

> **Scope Clarification:** `TASK-11` builds reusable UI components and interactive component showcase/verification harnesses only. Full screen wiring (`SCR-01`..`SCR-36`) starts in `TASK-12` and runs through `TASK-20`.

---

## 2. Readiness Verdict

**Verdict: READY FOR AUTHORIZATION (CONDITIONAL ON SUBTASK 11.1 PREREQUISITE SETUP — ZERO ARCHITECTURAL BLOCKERS)**

All structural foundations from `TASK-01`..`TASK-10` (`tokens`, `validation`, `domain`, `i18n`, `api-client`, `api`, `mobile`, `web`) are complete and verified. No external business approvals (`DEC-001`..`DEC-006`) block `TASK-11`. However, our repository inspection identified **4 concrete engineering prerequisites** (component test dependencies, SVG/icon/sheet libraries, bundled mobile `.ttf` fonts, and 1 minor `@niyyahra/tokens` property mapping) that **must be executed as Subtask 11.1 inside `TASK-11`** before building the SVG/Sheet/Test suites cleanly.

---

## 3. Dependency Audit

### 3.1 Foundation Inspection Matrix

| Area | Current State in Repo | Readiness for `TASK-11` | Notes / Exact Evidence |
| :--- | :--- | :--- | :--- |
| **Design Tokens (`@niyyahra/tokens`)** | `packages/tokens/generated/tokens.css` (`140` lines) & `generated/tokens.ts` (`223` lines); compiled from `design-tokens.json` `v1.1.0`. | **Ready** | Provides Light/Dark semantic palettes (`bg.canvas`, `bg.scrim`, `surface.{primary,subtle,muted,elevated}`, `brand.*`, `text.*`, `icon.*`, `accent.*`, `focus.ring`, `status.*`), `elevation: { shadow: "none", androidElevation: 0 }`, `componentRadii` (`button: 9999`, `badge: 9999`, `inputSingleLine: 9999`, `selector: 9999`, `inputMultiline: 16`, `editorialSurface: 20`, `sheet: 24`), `motion` durations/easings, and `typography.scale`. |
| **Multilingual & RTL (`@niyyahra/i18n`)** | `packages/i18n` passes `4/4` tests; `en`, `bn`, `ar` full key parity, 6-form Arabic CLDR plurals, numeral/date formatters, Unicode isolates (`isolateRtl`, `isolateLtr`). | **Ready** | `apps/mobile` has `applyLocaleDirection(locale)` + `MobileThemeProvider` (`src/theme/ThemeProvider.tsx`); `apps/web` syncs `<html lang dir data-theme>` (`AppFoundationContext.tsx`). |
| **Shared Schemas & Domain** | `@niyyahra/validation` (`6/6` tests) & `@niyyahra/domain` (`7/7` tests) complete. | **Ready** | Component props for `PrayerCountdownHero`, `PrayerTimeRow`, `ArabicScriptureBlock`, `MinimalBarChart`, `TasbihDial`, and status badges align directly with `@niyyahra/validation` enums (`ObligatoryPrayer`, `Locale`, `ThemeMode`). |
| **API Client vs Backend (`@niyyahra/api-client` vs `apps/api`)** | `client.ts` (`517` lines) matches `health/live`, `health/ready`, `auth/*`, `account/*`, `content/manifest`, `content/items`, `content/tafsir/:s/:a`, `sync/*`. | **Ready for `TASK-11`** *(1 future gap noted)* | `apps/api/src/modules/content/content.controller.ts` also exposes `GET /content/bundles/:slug/:version`, which is not yet exposed on `NiyyahraApiClient.content`. **Non-blocking for `TASK-11`** (needed in `TASK-14`/`TASK-17`). |
| **Auth Adapters** | `GuestAuthAdapter`, `WebCookieAuthAdapter`, `MobileTokenAuthAdapter` (`ExpoSecureTokenStore`) verified (`6/6` api-client + `mobile`/`web` unit tests). | **Ready** | Pure UI components in `TASK-11` remain decoupled from auth state; toast/modal/banner feedback primitives support offline/unauthenticated error states. |
| **Mobile & Web Shells (`apps/mobile`, `apps/web`)** | Only `apps/mobile/src/components/ErrorBoundary.tsx` exists; `apps/web/src/components` does not exist yet. Root ESLint boundary rules actively isolate `mobile`, `web`, and core packages. | **Ready** | Strict TypeScript (`noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`) + ESLint `strictTypeChecked` active across both apps. |
| **Existing Test Infrastructure** | `vitest@5.1.2` configured in `apps/mobile` (`environment: "node"`) and `apps/web` (`environment: "jsdom"`). | **Needs UI test setup (Subtask 11.1)** | Neither `@testing-library/react` (`apps/web`) nor a React Native component test setup (`apps/mobile`) is installed yet. |

---

## 4. Missing Prerequisites & External Compatibility Findings

### 4.1 Engineering Prerequisites (Execute in Subtask 11.1 — Not External Blockers)

1. **Web Component Testing Packages (`apps/web`):**
   - Missing: `@testing-library/react`, `@testing-library/dom`, `@testing-library/user-event` (optional), `@testing-library/jest-dom`.
   - Verified compatibility: `@testing-library/react@16.3.3` specifies peer dependencies `react: "^18.0.0 || ^19.0.0"` and `react-dom: "^18.0.0 || ^19.0.0"`, compatible with installed `react@19.3.1`.
2. **Mobile Component Testing Strategy (`apps/mobile`):**
   - Verified finding: `@testing-library/react-native@14.1.1` requires **`jest >= 29.0.0`** and `test-renderer: ^1.0.0`, whereas `apps/mobile` runs **Vitest `5.1.2`**. Importing `react-native` directly in Vitest Node/JSDOM environments fails without a React Native preset or lightweight primitive shim (e.g., `jest-expo` Jest runner OR Vitest `react-native` web/mock alias with `@testing-library/react` / `react-test-renderer`).
   - **Recommended ADR-013 Decision in 11.1:** Evaluate and pin a clean `apps/mobile` component testing path (either isolated `jest` + `jest-expo` + `@testing-library/react-native` alongside Node Vitest for SQLite/FTS5, or clean Vitest React Native shim) before building 20+ RN components. *(Side benefit: renaming `apps/mobile/vitest.config.ts` -> `.mts` removes Vite's CommonJS config warning noted in Phase 13.)*
3. **Mobile Vector / SVG & Icon Packages (`apps/mobile` & `apps/web`):**
   - `TasbihDial`, `ProgressRing`, and `MinimalBarChart` (`COMPONENT-LIBRARY.md` §4.4–4.5) require SVG drawing primitives, and `NavigationRow` / `BottomTabBar` / `MiniAudioBar` / `EmptyState` / `EditorialSidebar` require crisp `20px–24px` line icons (`32-profile.md` explicitly notes `Lucide` icons).
   - Missing in workspace:
     - Mobile: `react-native-svg` (`15.16.0` is pinned in installed `expo/bundledNativeModules.json` for Expo SDK 58!), `lucide-react-native` (`1.88.0`, supports `react@^19.0.0` + `react-native-svg@^15.0.0`).
     - Web: `lucide-react` (`1.88.0`, supports `react@^19.0.0`).
4. **Bottom Sheet Gesture/Reanimated Choice (`apps/mobile`):**
   - `COMPONENT-LIBRARY.md` §3.4 mentions `@gorhom/bottom-sheet` (`5.2.14`), which requires **`react-native-gesture-handler >= 2.16.1`** and **`react-native-reanimated >= 3.16.0 || >= 4.0.0-`** (Expo 58 bundled catalog specifies `react-native-reanimated@4.7.1` & `react-native-gesture-handler@~3.3.0`). Neither is installed yet, and `reanimated` adds Babel plugin configuration + native rebuild weight.
   - **Recommendation:** Either install Expo 58's exact bundled `react-native-reanimated@4.7.1`, `react-native-gesture-handler@~3.3.0`, and `@gorhom/bottom-sheet@^5.2.14` **now** in Subtask 11.1 with Metro export verified, **or** implement an accessible animated RN `Modal` / `PanResponder` `BottomSheet` behind the exact `BottomSheetProps` contract (`useNativeDriver: true`) so `Reanimated` can remain optional until `TASK-12`/`TASK-17`. Document the choice concisely in an ADR.
5. **Mobile Offline Font Files (`apps/mobile/assets/fonts/`):**
   - Finding: `apps/mobile/assets/` does **not exist yet** (`mobileAssetsExists: false`), while `expo-font@~58.0.12` is installed and Web already bundles `@fontsource/*` (`manrope`, `noto-sans-bengali`, `noto-naskh-arabic`, `amiri`).
   - `ArabicScriptureBlock` (`Amiri`), `PrayerCountdownHero` (`Manrope` tabular numerals), and Bangla labels (`Noto Sans Bengali`) depend on actual `.ttf` fonts loaded cleanly with `expo-font` (or clean `useFonts` hook returning font-family keys with OS fallbacks in tests). Adding the open-source OFL `.ttf` assets under `apps/mobile/assets/fonts/` (or reusing `@fontsource` TTFs where available) keeps Mobile & Web typographic fidelity aligned.
6. **Non-Blocking Token Ergonomics Gap (`packages/tokens`):**
   - Check in `apps/web/globals.css`: `@niyyahra/tokens/css` exports all scale CSS variables (`--ny-type-*`, `--ny-space-*`, `--ny-component-radius-*`, `--ny-motion-*`), while `packages/tokens/generated/tokens.ts` exports `designTokens.motion`, `designTokens.typography`, `designTokens.spacing` **indirectly**, whereas `createNativeTheme(mode)` (`packages/tokens/src/native.ts`) exposes `{ mode, palette, elevation, radii, spacing, typography }` (omitting `.motion`). Exposing `motion` inside `createNativeTheme` (2-line additive change, zero breaking impact) lets `apps/mobile` consume `theme.motion.duration.*` cleanly without magic numbers.

### 4.2 External Human / Licensing Tracks (`DEC-001`..`DEC-006`) — Non-Blocking for `TASK-11`
- `DEC-001` (Religious corpora & scholarly review), `DEC-002` (Reciter audio), `DEC-003` (Final vector logo mark), and `DEC-005` (Legal policies) do **not** block `TASK-11`. Domain components (`ArabicScriptureBlock`, `AyahVerseRow`, `MiniAudioBar`, `PrayerCountdownHero`) accept clean props and test strictly with `STRUCTURAL_TEST_FIXTURE` strings/sample timings.

---

## 5. Design Readiness Review (Specifications vs. `TASK-11`)

Evaluated [DESIGN-SYSTEM.md](../design/DESIGN-SYSTEM.md), [COLOR-TOKENS.md](../design/COLOR-TOKENS.md), [TYPOGRAPHY.md](../design/TYPOGRAPHY.md), [COMPONENT-LIBRARY.md](../design/COMPONENT-LIBRARY.md), [INTERACTION-GUIDELINES.md](../design/INTERACTION-GUIDELINES.md), [RESPONSIVE-GUIDELINES.md](../design/RESPONSIVE-GUIDELINES.md), [ACCESSIBILITY.md](../design/ACCESSIBILITY.md), [RTL-AND-MULTILINGUAL.md](../design/RTL-AND-MULTILINGUAL.md), [DESIGN-REVIEW-CHECKLIST.md](../quality/DESIGN-REVIEW-CHECKLIST.md), and Phase 10 [VISUAL-DESIGN-REVIEW.md](../phase-10/VISUAL-DESIGN-REVIEW.md), cross-checked against representative screen specs (`SCR-06`, `SCR-15`, `SCR-21`, `SCR-32`):

| Principle / Guideline | Design System Specification | Implementation Requirement for `TASK-11` |
| :--- | :--- | :--- |
| **Borderless Surfaces** | Zero perimeter strokes (`borderWidth: 0`, `border: none`). Hierarchy relies on tonal layering (`bg.canvas` -> `surface.subtle` -> `surface.primary` -> `surface.elevated`) and whitespace. | Every component (`Button`, `TextInput`, `SegmentedControl`, `BottomSheet`, `ModalDialog`, `ListRow`, `TonalContainer`) must have zero visible resting borders; secondary buttons use `surface.muted`. |
| **Zero Drop Shadows** | `elevation.shadow = "none"`, `androidElevation = 0`. Backdrop scrim (`bg.scrim`) + `surface.elevated` differentiate overlays. | Enforce `elevation: 0` / `shadowColor: "transparent"` on Mobile and `box-shadow: var(--ny-shadow)` (`none`) on Web (including floating `Toast` and `MiniAudioBar`). |
| **Full-Radius Pill Controls** | `pill (9999px)` on `Button`, `Badge`, `FilterChip`, `SegmentedControl` tracks & thumbs, `Switch`, `SearchInput`, single-line `TextInput`, `Toast`. | Only multiline editors (`16px`), tonal sections (`20px`), and modal sheets (`24px`) use non-pill soft corners. |
| **Editorial Typography & Whitespace** | `Amiri` (`>= 2.0x` line height, `letterSpacing: 0`, non-breaking space `\u00A0` before `﴿N﴾`), `Noto Sans Bengali` (`>= 1.6x` line height, no `uppercase`), `Manrope` (`tabular-nums` on timers, Tasbih, Zakat). | Enforce in `ArabicScriptureBlock`, `AyahVerseRow`, `PrayerCountdownHero`, `TasbihDial`, and `AudioScrubber`. |
| **No Generic Card Grids** | Preview PNGs (`Preview-1`, `Preview-2`) explicitly excluded (`VISUAL-DESIGN-REVIEW.md` §2). No boxed 8-card dashboards, mosque silhouettes, 3D rosary art, or cartoon coin graphics. | `ListRow` / `SettingsGroup` / `EditorialSidebar` use clean whitespace and tonal sections (`TonalContainer`) rather than boxed cards. |
| **Light & Dark Themes** | Light `#F5F1E8`/`#FFFCF5`/`#E5DEC9`/`#174B3B`; Dark `#102E28`/`#193B33`/`#1E463D`/`#D7BF87`, all `>= 4.5:1` AA (primary pairs AAA). | Every Web component consumes `--ny-*` vars cleanly across `[data-theme="light"]`/`[data-theme="dark"]`; every Mobile component reads `useMobileFoundationTheme().theme`. |
| **RTL & Bidi Rules** | Mirror chrome (`Sidebar`, chevrons, accent bars) via logical CSS (`margin-inline`, `padding-inline`) & RN logical styles (`marginStart`, `paddingEnd`, `start`). **Do NOT mirror** audio scrubbers, Qibla compass, or `HH:MM:SS` clocks. | `AudioScrubber` forces `dir="ltr"`; mixed Arabic/Latin citations wrap `<bdi>` / `@niyyahra/i18n` `isolateRtl`/`isolateLtr`. |
| **Accessibility (`WCAG AA`)** | `48dp` Android / `44px` Web hit targets (`hitSlop` on compact `36px` actions), `:focus-visible` keyboard-only `2px` `focus.ring`, `aria-live="off"` on 1s timers & compass angles, `aria-live="polite"` on discrete updates, `Cancel` focused first in destructive confirms, OS `Reduce Motion` honored. | Bake ARIA roles, keyboard `Escape` / focus trap on `ModalDialog`, `minHeight`, and `ReduceMotion` handling directly into the library components. |

---

## 6. Recommended `TASK-11` Execution Sequence

Execute `TASK-11` incrementally across 5 tightly scoped subtasks so build/lint/test stay green at every stage:

### Subtask 11.1 — Tooling, Font Assets, Icons & Test Harness Setup
- **Scope:** Resolve missing package prerequisites cleanly; no production screens.
- **Files / Packages Affected:**
  - `packages/tokens/src/native.ts` (expose `motion` in `createNativeTheme` — optional additive refinement)
  - `apps/web/package.json` (`lucide-react`, `@testing-library/react`, `@testing-library/dom`, `@testing-library/jest-dom`) + `apps/web/vitest.config.ts` / setup file
  - `apps/mobile/package.json` (`react-native-svg@15.16.0`, `lucide-react-native`, RN component test harness dependencies, `expo-font` offline `.ttf` fonts under `apps/mobile/assets/fonts/` + `app.json` font plugin) + `apps/mobile/vitest.config.ts` (or `.mts`) + optional Jest RNTL config if isolated Jest runner is chosen (`ADR-013`)
- **Dependencies:** `TASK-10` complete.
- **Acceptance Criteria:** Web component test renders a sample React 19 component with `@niyyahra/tokens/css`; Mobile component test renders a `StyleSheet` component using `createNativeTheme`; `expo export --platform android` still succeeds cleanly.
- **Tests:** Smoke component render test in both `apps/web` and `apps/mobile`.
- **Risks:** React 19 + Vitest vs Jest RNTL resolution conflicts on `react-native` Flow syntax. Mitigate cleanly via smoke verification before writing all component tests.

### Subtask 11.2 — Core Interactive Primitives (`Button`, Inputs, Selectors & States)
- **Scope:** Implement matching Web CSS-Module and Mobile `StyleSheet` contracts for:
  - `TonalContainer` (shared borderless `surface.primary`/`surface.subtle`/`surface.elevated` wrapper)
  - `Button` (`primary`, `secondary`, `ghost`, `destructive`; `md`/`sm`; pill `9999px`; `loading` width lock; `48dp`/`44px` hit target)
  - `TextInput` & `SearchInput` (pill single-line; `16px` multiline; `standard`/`search`/`currency`; Web `Escape` clear; Android `decimal-pad` support; error tonal fill)
  - `SegmentedControl`, `FilterChipRow`, `Badge`, `Switch` (`48x28px` pill toggle)
  - `EmptyState`, `SkeletonLoader` (`ReduceMotion`-aware), `ErrorState`, `NotificationBanner`
- **Dependencies:** Subtask `11.1`.
- **Acceptance Criteria:** 100% token-driven Light/Dark parity, zero visible borders, zero shadows, pill controls, `>= 44px`/`48dp` targets, Web `:focus-visible` ring.
- **Tests:** Variant rendering, disabled/loading lock, `SearchInput` `Escape` clear (Web), `Switch` `role="switch"`, `ReduceMotion` static skeleton assertion.

### Subtask 11.3 — Navigation Chrome, Lists & Overlays
- **Scope:** Implement:
  - `BottomTabBar` (5 tabs: Home, Quran, Prayer, Amal, Profile; `64dp` + bottom safe inset; pill `accent.tint` indicator)
  - `EditorialSidebar` (Web `>= 1024px`, `260px` width, `Practice / Knowledge / Growth / Account` groups, RTL logical positioning)
  - `EditorialTabs` (borderless tabs + sliding `2px` pill-ended indicator)
  - `ListRow` / `NavigationRow` / `SettingsGroup` (`minHeight: 52px`, chevron logical flip, trailing badge/value)
  - `BottomSheet` (Mobile) / `ModalDialog` (Web focus trap, `Escape` close, focus restoration) & `ConfirmDialog` (default focus on `Cancel`)
  - `Toast` / `Snackbar` (floating pill dock, `3.5s`/`5s` timer + `Undo` action)
- **Dependencies:** Subtask `11.2`.
- **Acceptance Criteria:** Keyboard trapping & focus restoration verified on Web `ModalDialog`; logical margins/chevrons mirror in `ar` RTL mode; zero box shadows/borders on sheets & toasts.
- **Tests:** Focus trap/`Escape` restoration tests, `ConfirmDialog` initial focus on `Cancel`, Toast auto-dismiss & Undo callback, RTL chevron/group layout test.

### Subtask 11.4 — Domain-Specific Editorial & Worship Primitives
- **Scope:** Implement matching Web & Mobile components strictly backed by structural fixtures / props (`COMPONENT-LIBRARY.md` §4):
  - `ArabicScriptureBlock` & `AyahVerseRow` (`Amiri`, `lineHeight >= 2.0x`, `letterSpacing: 0`, `dir="rtl" lang="ar"`, `\u00A0﴿N﴾` non-breaking space, `accent.tint` active highlight)
  - `PrayerCountdownHero` & `PrayerTimeRow` (`tabular-nums`, deep botanical surface, `aria-live="off"` countdown, `3px` pill active accent bar)
  - `MiniAudioBar`, `AudioTransportControls`, `AudioScrubber` (`dir="ltr"` chronological lock even in `ar` RTL UI, `±10s` buttons)
  - `TasbihDial` (SVG circular arc `220–240px`, `56px` `tabular-nums`, generous separate tap zone)
  - `ProgressRing` (`role="progressbar"`) & `MinimalBarChart` (SVG vertical bars with pill caps + accessible labels)
- **Dependencies:** Subtasks `11.1`, `11.2`.
- **Acceptance Criteria:** `AudioScrubber` retains LTR under `ar`; Arabic text has zero `letter-spacing` and `>= 2.0x` line height; numeric timers use `tabular-nums` and `aria-live="off"`.
- **Tests:** Quran Ayah non-breaking marker & RTL tests, AudioScrubber `dir="ltr"` under Arabic locale, Tasbih SVG progress percentage & accessible readout, Chart/Ring ARIA value tests.

### Subtask 11.5 — Component Playground / Verification Routes & Full Monorepo Gate
- **Scope:** Wire an interactive component gallery / parity verification route inside existing foundation probe shells (e.g., `/probe` component tab or `/components-preview` route excluded from user nav — without building `SCR-*` product flows) to visually inspect Light/Dark, `en`/`bn`/`ar` RTL, and mobile/desktop layouts, update `ENGINEERING-STATUS.md` & `PHASE-14-ENGINEERING-REPORT.md`.
- **Dependencies:** Subtasks `11.2`–`11.4`.
- **Verification Commands:**
  - `pnpm turbo build --force`
  - `pnpm turbo typecheck --force`
  - `pnpm turbo lint --force`
  - `pnpm turbo test --force`
  - `pnpm --filter @niyyahra/mobile exec expo export --platform android --output-dir .expo-export-check`

---

## 7. Remaining Platform Verification (Deferred from Phase 13)

Four runtime checks were deferred during `TASK-10` because no Android emulator/physical handset or interactive browser harness ran in Phase 13:

| Deferred Check | Prerequisite for `TASK-11`? | Recommended Timing & Gate |
| :--- | :--- | :--- |
| **1. Expo Android runtime `expo-sqlite` FTS5 verification** | **No** *(Non-blocking for UI components; Node `node:sqlite` already verified exact `MOBILE_MIGRATIONS` SQL & FTS5 queries, and `expo export` compiled Hermes `.hbc` bundle.)* | Run in **early `TASK-12` / Android Dev Client milestone** (first `expo run:android` prebuild confirming native Android `enableFTS: true` builds & runs `SELECT ... MATCH`). |
| **2. Physical Android APK install, TalkBack, & touch ergonomics** | **No** *(Automated component unit tests & accessibility prop assertions cover `TASK-11`.)* | Start during **`TASK-12`–`TASK-15`** screen testing (bundled fonts, `AlarmManager`, Quran `FlashList` scroll, Haptics) and formalize on 3-device matrix in **`TASK-21`**. |
| **3. Interactive browser UI interaction (Next.js App Router, `:focus-visible`, contrast)** | **Optional Showcase Check at end of `TASK-11` / Mandatory in `TASK-12`** | Can verify `apps/web` dev server (`port 5000`) cleanly using `chrome-devtools-mcp` Playwright/DevTools once `TASK-11` gallery or `TASK-12` routes exist; mandatory E2E Playwright coverage in `TASK-12`+. |
| **4. Real browser IndexedDB persistence across page reloads** | **No** *(`fake-indexeddb` + `jsdom` verified schema upgrades, transaction rollback, and reload persistence in `TASK-10`.)* | Verify manually/Playwright in real Chromium IndexedDB during **`TASK-12`** Onboarding persistence check (`SCR-03`..`SCR-06`). |

---

## 8. Key Risks & Mitigations for `TASK-11`

1. **React 19 + React Native Testing Library Runner Friction:** RNTL `14.1.1` targets Jest (`jest-expo`), whereas `apps/mobile` currently uses Vitest. **Mitigation:** Solve cleanly in Subtask 11.1 (`ADR-013`) before writing the full suite—keep `vitest` for fast DB/FTS5/domain logic and validate either Vitest RN alias or isolated `jest-expo` cleanly for RN components.
2. **Expo 58 Android `Reanimated` Worklet Overhead on `BottomSheet`:** Installing `@gorhom/bottom-sheet` + `react-native-reanimated` early requires Babel plugin alignment and Hermes testing. **Mitigation:** Explicitly test `expo export --platform android` right after Subtask 11.1 dependency installation.
3. **Font Rendering Divergence (`Amiri` / Bangla Harakat Clipping):** System fallback fonts render differently than bundled `@fontsource` / `.ttf` files. **Mitigation:** Load open-source `.ttf` fonts cleanly via `expo-font` in Subtask 11.1 alongside Web `@fontsource/*` so `TASK-11` visual spacing matches final typography from day one.
4. **Scope Creep into `SCR-01`..`SCR-36`:** `TASK-11` must stay strictly at reusable component primitives + domain UI widgets—do **not** implement onboarding wizards, Quran reader SQLite queries, or Tasbih persistence hooks until `TASK-12`–`TASK-16`.

---

## 9. Recommendation

**Authorize `TASK-11` (`apps/mobile/src/components` + `apps/web/src/components`) starting with Subtask 11.1 (dependency/font/testing harness setup) while keeping `SCR-*` product screen wiring scoped strictly to `TASK-12`+.**
