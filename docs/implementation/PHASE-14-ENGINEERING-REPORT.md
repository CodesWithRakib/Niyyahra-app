# NIYYAHRA — Phase 14 Engineering Report (`TASK-11`)

**Document ID:** `IMPL-010`  
**Completed:** 2026-12-06  
**Scope Executed:** `TASK-11` ONLY — Shared-Contract Component Library across `apps/mobile` and `apps/web` (`11.1` through `11.5`)  
**Out-of-Scope Preserved:** `TASK-12`+ (`SCR-01`..`SCR-36`), Admin CMS UI, production religious content/audio, billing/payments, deployment, and preview PNGs (`Niyyahra Complete Islamic App UI Preview-1.png`, `Niyyahra Islamic App UI Showcase-2.png`).

---

## 1. Exact Completed Subtasks

| Subtask | Status | Scope & Verified Gate |
| :--- | :--- | :--- |
| **`11.1` Tooling & Prerequisites** | `COMPLETE` | Installed `@testing-library/*`, `jest-expo`, `react-native-svg`, `lucide-react`, `lucide-react-native`, `@expo-google-fonts/*`; exposed `motion` in `createNativeTheme()`; wrote `ADR-013` & `FONT-ATTRIBUTIONS.md`; verified smoke tests + Android font bundling. |
| **`11.2` Core Interactive Primitives** | `COMPLETE` | Implemented all `12` shared-contract primitives on both Web & Mobile + unit tests (`4` Web + `3` Mobile tests). |
| **`11.3` Navigation, Lists & Overlays** | `COMPLETE` | Implemented all `11` navigation, list, modal, sheet & toast components on both Web & Mobile + interaction/focus-trap/RTL/timer tests (`3` Web + `2` Mobile tests). |
| **`11.4` Domain Editorial & Worship Widgets** | `COMPLETE` | Implemented all `10` domain components (`ArabicScriptureBlock`, `AyahVerseRow`, `PrayerCountdownHero`, `PrayerTimeRow`, `MiniAudioBar`, `AudioTransportControls`, `AudioScrubber`, `TasbihDial`, `ProgressRing`, `MinimalBarChart`) + unit tests (`3` Web + `3` Mobile tests). |
| **`11.5` Component Playground & Final Gates** | `COMPLETE` | Built isolated `/components-preview` routes on Web & Mobile + playground parity tests; ran full uncached monorepo verification + Android Hermes bundle export. |

---

## 2. All Components Implemented (`33` Components Across Each Platform)

- **Primitives (`12`):** `TonalContainer`, `Button`, `TextInput`, `SearchInput`, `SegmentedControl`, `FilterChipRow`, `Badge`, `Switch`, `SkeletonLoader`, `EmptyState`, `ErrorState`, `NotificationBanner`
- **Navigation & Lists (`6`):** `BottomTabBar`, `EditorialSidebar`, `EditorialTabs`, `ListRow`, `NavigationRow`, `SettingsGroup`
- **Overlays & Feedback (`5`):** `BottomSheet`, `ModalDialog`, `ConfirmDialog`, `Toast`, `Snackbar`
- **Domain Editorial & Worship (`10`):** `ArabicScriptureBlock`, `AyahVerseRow`, `PrayerCountdownHero`, `PrayerTimeRow`, `MiniAudioBar`, `AudioTransportControls`, `AudioScrubber`, `TasbihDial`, `ProgressRing`, `MinimalBarChart`

---

## 3. Files Created & Modified

### Tokens & Root Tooling
- Modified: `packages/tokens/src/native.ts` (added `motion: designTokens.motion` to `createNativeTheme`)
- Modified: `pnpm-workspace.yaml` (`allowBuilds['@parcel/watcher']: false`), `pnpm-lock.yaml`

### Web App (`apps/web/`)
- Modified Config & Probe: `apps/web/package.json`, `apps/web/tsconfig.json`, `apps/web/vitest.config.ts`, `apps/web/src/app/probe/page.tsx`
- Created Setup & Shared Helpers: `apps/web/test/vitest-setup.ts`, `apps/web/src/components/shared/classNames.ts`, `apps/web/src/components/shared/useReducedMotion.ts`, `apps/web/src/components/index.ts`
- Created Primitives (`src/components/primitives/`): `primitives.module.css`, `TonalContainer.tsx`, `Button.tsx`, `TextInput.tsx`, `SearchInput.tsx`, `SegmentedControl.tsx`, `FilterChipRow.tsx`, `Badge.tsx`, `Switch.tsx`, `SkeletonLoader.tsx`, `EmptyState.tsx`, `ErrorState.tsx`, `NotificationBanner.tsx`, `index.ts`
- Created Navigation & Overlays (`src/components/navigation/`, `src/components/overlays/`): `navigation.module.css`, `BottomTabBar.tsx`, `EditorialSidebar.tsx`, `EditorialTabs.tsx`, `ListRow.tsx`, `NavigationRow.tsx`, `SettingsGroup.tsx`, `navigation/index.ts`, `overlays.module.css`, `ModalDialog.tsx`, `ConfirmDialog.tsx`, `BottomSheet.tsx`, `Toast.tsx`, `Snackbar.tsx`, `overlays/index.ts`
- Created Domain & Playground (`src/components/domain/`, `src/app/components-preview/`): `domain.module.css`, `ArabicScriptureBlock.tsx`, `AyahVerseRow.tsx`, `PrayerCountdownHero.tsx`, `PrayerTimeRow.tsx`, `AudioScrubber.tsx`, `AudioTransportControls.tsx`, `MiniAudioBar.tsx`, `ProgressRing.tsx`, `TasbihDial.tsx`, `MinimalBarChart.tsx`, `domain/index.ts`, `src/app/components-preview/page.tsx`, `src/app/components-preview/page.module.css`
- Created Tests (`test/`): `test/smoke.test.tsx`, `test/components/primitives.test.tsx`, `test/components/navigation-overlays.test.tsx`, `test/components/domain.test.tsx`, `test/components/playground.test.tsx`

### Mobile App (`apps/mobile/`)
- Modified Config, Boot & Theme: `apps/mobile/package.json`, `apps/mobile/app.json`, `apps/mobile/tsconfig.json`, `apps/mobile/app/_layout.tsx` (`Font.loadAsync(NIYYAHRA_MOBILE_FONTS)`), `apps/mobile/app/foundation-probe.tsx`, `apps/mobile/src/theme/ThemeProvider.tsx` (`reduceMotion`, `uiFont`, `quranFont`, `useMobileOptionalTheme`)
- Created Config, Fonts & Barrels: `apps/mobile/jest.config.cjs`, `apps/mobile/test/jest-setup.ts`, `apps/mobile/src/theme/fonts.ts`, `apps/mobile/src/components/index.ts`
- Created Components (`src/components/primitives/`, `navigation/`, `overlays/`, `domain/`) & Playground: all `33` matching React Native `StyleSheet` + SVG + Lucide components and `apps/mobile/app/components-preview.tsx`
- Created Tests (`test/components/`): `smoke.test.tsx`, `primitives.test.tsx`, `navigation-overlays.test.tsx`, `domain.test.tsx`, `playground.test.tsx`

### Documentation
- Created: `docs/design/FONT-ATTRIBUTIONS.md`, `docs/implementation/PHASE-14-ENGINEERING-REPORT.md`
- Updated: `docs/architecture/ARCHITECTURE-DECISIONS.md` (`ADR-013`), `docs/implementation/ENGINEERING-STATUS.md`, `docs/EXECUTION-STATUS.md`

---

## 4. Component API Design
- All components expose explicit strict-TypeScript props (`exactOptionalPropertyTypes` & `strictTypeChecked` clean), semantic slots/callbacks, and zero database/API/auth coupling.
- Platform UI differences (`className`/`style`, HTML `<dialog>` semantics vs RN `Modal` + `PanResponder`, Web `Escape`-to-clear vs RN `SearchInput` clear button, Desktop `260px` sidebar vs Mobile safe-area `BottomTabBar`) live strictly inside platform components behind aligned public prop contracts.

---

## 5. Dependency Versions & `ADR-013`
- **Web Testing & Icons:** `lucide-react@^1.88.0`, `@testing-library/react@^16.3.3`, `@testing-library/dom@^10.4.0`, `@testing-library/jest-dom@^8.0.0` (`Vitest 5` peer-matched), `@testing-library/user-event@^14.6.14`.
- **Mobile UI, Fonts, Icons & Dual Testing (`ADR-013`):** `react-native-svg@15.16.0` (Expo 58 bundled catalog), `lucide-react-native@^1.88.0`, `@expo-google-fonts/amiri@^0.4.1`, `@expo-google-fonts/manrope@^0.4.3`, `@expo-google-fonts/noto-naskh-arabic@^0.4.5`, `@expo-google-fonts/noto-sans-bengali@^0.4.4`, `jest@^30.5.2`, `jest-expo@^58.0.16`, `@testing-library/react-native@^14.1.1`, `@jest/globals@^30.5.2`, `test-renderer@^1.3.2`, `react-server-dom-webpack@~19.3.0`.
- **Dual-Runner Strategy (`ADR-013`):** Node `vitest` (`test:db`) runs fast `node:sqlite` + FTS5 DB tests (`4/4`); `jest-expo` + RNTL 14 (`test:ui`) runs async React Native `render`/`fireEvent`/SVG component tests (`10/10`).

---

## 6. Font Licensing & Attribution
- All four font families (**Manrope**, **Noto Sans Bengali**, **Noto Naskh Arabic**, **Amiri**) are open-source under **SIL OFL 1.1** (`MIT AND OFL-1.1` package metadata via `@expo-google-fonts/*` on Mobile and `@fontsource/*` on Web).
- Font software copyright and license requirements are preserved verbatim in [FONT-ATTRIBUTIONS.md](../design/FONT-ATTRIBUTIONS.md).
- Mobile startup in `apps/mobile/app/_layout.tsx` loads `NIYYAHRA_MOBILE_FONTS` in parallel with SQLite initialization via `Font.loadAsync`, bundling `.ttf` assets into the Android Hermes export cleanly (`50` assets verified).

---

## 7. `BottomSheet` Implementation Decision (`ADR-013`)
- Implemented Mobile `BottomSheet` using built-in React Native `Modal` + `Animated` (`useNativeDriver: true`, collapses to instant snap under `Reduce Motion`) + `PanResponder` swipe-down drag handle (`dy > 60` dismiss) + `KeyboardAvoidingView` + `SafeAreaInsetsContext` + `accessibilityViewIsModal` + hardware `onRequestClose`.
- Deferred `@gorhom/bottom-sheet` + `react-native-reanimated` (`4.7.1`) + `react-native-gesture-handler` because zero complex nested scroll-sheet screens exist in `TASK-11`; the component preserves the stable `BottomSheetProps` contract for trivial drop-in upgrade later if needed.

---

## 8. Test Strategy & Actual Test Counts

- **Full Uncached Test Suite (`pnpm turbo test --force`): `76 / 76` tests passed (`0` cached, `0` skipped):**
  - `@niyyahra/tokens`: `5/5` (`tokens.test.ts`)
  - `@niyyahra/validation`: `6/6` (`validation.test.ts`)
  - `@niyyahra/i18n`: `4/4` (`i18n.test.ts`)
  - `@niyyahra/domain`: `7/7` (`domain.test.ts`)
  - `@niyyahra/api-client`: `6/6` (`api-client.test.ts`)
  - `@niyyahra/api`: `19/19` (`foundation.test.ts` `4`, `sync.test.ts` `6`, `cms-content.test.ts` `4`, `auth.test.ts` `5` against live Postgres 18 & Mailpit)
  - `@niyyahra/web`: `15/15` (`web-foundation.test.ts` `3`, `smoke.test.tsx` `1`, `primitives.test.tsx` `4`, `navigation-overlays.test.tsx` `3`, `domain.test.tsx` `3`, `playground.test.tsx` `1`)
  - `@niyyahra/mobile`: `14/14` (`mobile-foundation.test.ts` `4` Vitest `node:sqlite`/FTS5 + `smoke.test.tsx` `1`, `primitives.test.tsx` `3`, `navigation-overlays.test.tsx` `2`, `domain.test.tsx` `3`, `playground.test.tsx` `1` Jest RNTL)

---

## 9. Build, Typecheck & Lint Verification Results

| Command | Exit Code | Observed Scope & Output |
| :--- | :--- | :--- |
| `pnpm turbo build --force` | **`0`** | `8/8` tasks compiled uncached; `next build` statically built `/`, `/_not-found`, `/components-preview`, `/probe`. |
| `pnpm turbo typecheck --force` | **`0`** | `13/13` tasks passed (`tsc --noEmit` with strict TypeScript). |
| `pnpm turbo lint --force` | **`0`** | `13/13` tasks passed (`strictTypeChecked` ESLint + boundary rules). |
| `pnpm turbo test --force` | **`0`** | `13/13` tasks passed (**`76/76` tests**, `0` cached). |
| `pnpm --filter @niyyahra/mobile exec expo export --platform android --output-dir .expo-export-check` | **`0`** | Bundled `3717` Metro modules + `50` assets (all `@expo-google-fonts/*` `.ttf` files) into Hermes bytecode `_expo/static/js/android/entry-*.hbc` (`6.3MB`). Temp directory cleaned afterward. |

---

## 10. Accessibility Verification
- Verified programmatically via automated tests: `aria-busy` & fixed width preservation when loading (`Button`), `aria-invalid` + `role="alert"` (`TextInput`), `Escape`-to-clear (`SearchInput`), arrow-key navigation (`SegmentedControl`), `role="switch"` + `aria-checked` (`Switch`), `Reduce Motion` static skeleton & indicator (`SkeletonLoader`, `EditorialTabs`), Tab/`Shift+Tab` focus trap + `Escape` dismiss + focus restoration (`ModalDialog`), initial focus on `Cancel` (`ConfirmDialog`), focus-pause + `Undo` (`Toast`), `aria-live="off"` / `accessibilityLiveRegion="none"` on 1s prayer timer (`PrayerCountdownHero`), `role="progressbar"` / `accessibilityValue` (`TasbihDial`, `ProgressRing`), and non-color-only text/icon redundancy (`Badge`, `NotificationBanner`, `MinimalBarChart`).
- Web touch targets enforce `min-height: 44px`; Mobile touch targets enforce `48dp` (`minHeight: 48` or `hitSlop` around `sm` / inline clear/dismiss buttons).

---

## 11. Light/Dark & RTL Verification
- Tested Web Light/Dark `[data-theme]` switching + `<html lang="ar" dir="rtl">` inside `playground.test.tsx`, `navigation-overlays.test.tsx` RTL chevron mirroring (`ChevronLeft` vs `ChevronRight`), and `AudioScrubber`/`AudioTransportControls` staying `dir="ltr"` inside RTL containers.
- Tested Mobile Light/Dark `MobileThemeProvider` (`shadowColor: "transparent"`, `elevation: 0`), `Amiri_400Regular` (`lineHeight: 56`, `letterSpacing: 0`, `\u00A0` Ayah marker, `writingDirection: "rtl"`), Arabic RTL chevron mirroring, and LTR audio controls inside `locale="ar"`.

---

## 12. Known Limitations
1. Vitest on `apps/mobile` emits a non-blocking ESM-in-CJS config loader notice for `vitest.config.ts` (tests still run cleanly; converting to `vitest.config.mts` can tidy it anytime).
2. `GET /content/bundles/:slug/:version` on `apps/api` remains unwired in `@niyyahra/api-client` until `TASK-14`/`TASK-17` content bundle downloads require it.
3. No real audio streaming or production Quran/Dua/Hadith payloads exist yet (`STRUCTURAL_TEST_FIXTURE` only).

---

## 13. Deferred Physical Device & Real Browser Checks
- **Not Executed in This Host Environment:**
  - Live interactive Android emulator/device launch testing real `expo-font` native `.ttf` glyph shaping, swipe-down `PanResponder` feel, TalkBack screen-reader announcements, `expo-sqlite` FTS5 native binary queries, and physical hardware `48dp` thumb ergonomics.
  - Real Chromium browser Playwright visual inspection of `/components-preview` across `360px`..`1440px` viewports, live font metrics, and `:focus-visible` ring visual contrast.
- **Distinction Preserved:** All `TASK-11` checks verified here are automated JSDOM/Jest-RNTL component unit/integration tests, static production builds (`next build`), and Hermes Android Metro bundle compilation (`expo export --platform android`).

---

## 14. Remaining `TASK-11` Acceptance Criteria
- Visual/manual inspection of the `/components-preview` playground in a live browser (`pnpm --filter @niyyahra/web dev`) and Android dev build (`expo run:android`) can be run optionally by a human reviewer or folded into `TASK-12` visual/Playwright E2E gates (`TASK-21` physical device matrix). No code gaps block `TASK-11` sign-off.

---

## 15. Recommended Next Task
- **Authorize `TASK-12`** (Onboarding `SCR-01`..`SCR-05` with offline 10k GeoNames city gazetteer & Home/Daily Overview/Notifications `SCR-06`..`SCR-08`).
