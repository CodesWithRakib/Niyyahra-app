# NIYYAHRA — Component Library Specification

**Document ID:** `DES-008`  
**Related:** [DESIGN-SYSTEM.md](./DESIGN-SYSTEM.md), [INTERACTION-GUIDELINES.md](./INTERACTION-GUIDELINES.md), [ACCESSIBILITY.md](./ACCESSIBILITY.md)

---

## 1. Component Architecture Policy
- **Shared Behavioral Contract, Platform-Native Primitives:** Web (`apps/web`, React DOM + CSS Modules) and Mobile (`apps/mobile`, React Native `StyleSheet`) implement identical component names, props, variants, and accessibility contracts while using platform-appropriate primitives (HTML `<button>` / `<dialog>` on Web vs. `Pressable` / `@gorhom/bottom-sheet` on Android).
- **Visual Rules:** **Zero visible borders**, **zero shadows**, and **full-radius `pill (9999px)`** styling for buttons, badges, single-line inputs, and selectors.
- **Zero Redundant Wrappers:** Do not create separate card components for each domain if a borderless `TonalContainer` (`surface.primary`) + domain content slot suffices.

---

## 2. Core UI Controls

### 2.1 `Button` (Full-Radius Pill)
- **Purpose:** Trigger primary, secondary, subtle, or destructive actions.
- **Shape:** Always `pill (9999px)` radius (`borderRadius: 9999`) with zero borders and zero shadows.
- **Variants:**
  - `primary`: Solid `brand.primary` fill, `brand.onPrimary` text (`#174B3B`/`#FFFCF5` Light; `#D7BF87`/`#102E28` Dark).
  - `secondary`: Tonal `surface.muted` fill (`#E5DEC9` Light / `#1E463D` Dark), `text.primary` text—no outline border.
  - `ghost`: Transparent fill (transitions to `surface.subtle` pill on hover/press), `brand.primary` or `accent.text` label (for `Skip`, `Cancel`, `Edit`).
  - `destructive`: `status.errorBg` pill fill with `status.errorText` text (used exclusively for `Reset`, `Delete`, `Clear`—never for missed worship).
- **Sizes:** `md` (`height: 44px` Web / `48dp` Android, `paddingHorizontal: 24px`), `sm` (`height: 36px` visual with `44px` hitSlop for compact inline actions).
- **States:** `default`, `hover` (`primaryHover` or subtle tonal darken/lighten), `pressed` (`opacity: 0.9` + `scale: 0.985`), `focused` (`:focus-visible` keyboard-only `2px` `focus.ring` offset `2px`), `disabled` (`opacity: 0.45`), `loading` (inline spinner preserving button width).
- **Accessibility:** `role="button"`, `aria-busy={loading}`, `aria-disabled={disabled}`.

### 2.2 `TextInput` & `SearchInput` (Pill Single-Line / Soft Multiline)
- **Purpose:** Capture city searches (`SCR-04`), Quran/Dua/Hadith queries (`SCR-14`, `SCR-24`, `SCR-26`), notes (`SCR-16`), and Zakat currency amounts (`SCR-31`).
- **Shape & Surface:** Zero visible borders.
  - `standard`, `search`, `currency` (single-line): Full-radius **`pill (9999px)`** (`height: 48px`, `paddingHorizontal: 20px`), `surface.subtle` fill on `bg.canvas` (or `surface.muted` when placed inside `surface.primary`).
  - `multiline` (auto-growing note editor `SCR-16`): Soft `md (16px)` radius (`padding: 16px`) on `surface.subtle` so multi-line text never clips at pill corners.
- **States:** `default`, `focused` (smooth tonal shift to `surface.elevated` + Web `:focus-visible` ring), `error` (`status.errorBg` tonal fill + explicit `status.errorText` helper text below), `disabled` (`opacity: 0.5`).
- **Platform Differences:** Android sets `keyboardType` (`decimal-pad` for Zakat, `default` for search); Web binds `Escape` to clear `SearchInput`.

### 2.3 `Selector` (`SegmentedControl`, `FilterChipRow`, `Badge`, `Switch`)
- **SegmentedControl:** `2–4` mutually exclusive choices (`Surah | Juz | Page`, `7D | 30D | 1Y`, `System | Light | Dark`). Full-radius **`pill (9999px)`** `surface.subtle` track (`4px` padding) with borderless shadowless `surface.elevated` active pill thumb.
- **FilterChipRow & Badges:** Full-radius **`pill (9999px)`** (`surface.subtle` inactive, `brand.primary` active; status badges use `status.*Bg` + `status.*Text`).
- **Switch / Toggle:** `48x28px` `pill` track (`brand.primary` when On, `surface.muted` when Off) with `22px` circular thumb (`#FFFCF5` / `#F3EBDC`). `role="switch"`.

---

## 3. Navigation, Lists & Overlays

### 3.1 `BottomTabBar` (Android & Mobile Web) & `EditorialSidebar` (Desktop Web)
- **BottomTabBar:** 5 equal tabs (`Home`, `Quran`, `Prayer`, `Amal`, `Profile`), height `64dp` + bottom safe inset, `surface.primary` tonal fill (zero top border, zero shadow). Active icon uses `brand.primary` inside a `pill` `accent.tint` indicator (`64x32px`).
- **EditorialSidebar:** Fixed `260px` on Desktop Web (`>= 1024px`), `surface.subtle` tonal canvas separating cleanly from `bg.canvas` without a vertical divider border, grouped under **Practice**, **Knowledge**, **Growth**, **Account**. Nav items highlight with `pill` active pills.

### 3.2 `EditorialTabs` (Underline or Pill Tabs)
- **Usage:** `SCR-16` (`Translation | Tafsir | Notes`), `SCR-18` (`Bookmarks | Notes | Favorites`).
- **Styling:** Either clean borderless `SegmentedControl` pills or typography-driven tabs with a soft `2px` `brand.primary` active indicator bar (`pill` ends) sliding smoothly (`160ms`) beneath the active tab.

### 3.3 `ListRow` / `NavigationRow` / `SettingsGroup`
- **Usage:** `SCR-14`, `SCR-24`, `SCR-26`, `SCR-32`, `SCR-34`, `SCR-36`.
- **Layout:** Clean horizontal row (`minHeight: 52px`), generous vertical spacing (`12px–16px` padding), leading icon/index (optional), primary label (`bodyMd`) + optional subtitle (`bodySm` `text.secondary`), trailing value pill or chevron. Grouped sections sit inside a borderless `surface.primary` container (`lg: 20px` radius) separated by whitespace and subtle hover/press `surface.subtle` tint—zero boxed row borders.

### 3.4 `BottomSheet` (Mobile) / `ModalDialog` (Web & Confirmation)
- **BottomSheet:** `xl (24px)` top-corner radius, `surface.elevated` fill, zero border, zero shadow, `36x4px` centered `pill` drag handle (`icon.muted` at 40% opacity), backdrop `bg.scrim`.
- **Desktop Adaptation:** Centered `ModalDialog` (`xl: 24px` radius, `maxWidth: 480px`, `surface.elevated`, zero border/shadow, `Escape` to close, focus-trapped).
- **Confirmation Dialog:** Always used for destructive actions (Tasbih Reset, Delete Note, Delete Account). Initial focus defaults to `Cancel` (`secondary` pill button).

### 3.5 `Toast` / `Snackbar`
- **Shape & Surface:** Full-radius **`pill (9999px)`** floating dock using `surface.elevated` (or `brand.primary` high-contrast inverse pill), zero shadow, zero border. Docks above BottomTabBar/MiniAudioBar on Mobile; bottom-right on Desktop Web. Auto-dismisses after `3.5s` (`5s` with `Undo`).

### 3.6 `NotificationBanner` (Inline Callout)
- **Variants:** `info`, `warning`, `error`, `success` using borderless `md (16px)` tonal fills (`status.*Bg` & `status.*Text`).

---

## 4. Domain-Specific Reusable Components

### 4.1 `MiniAudioBar` & `AudioTransportControls` (`SCR-15`, `SCR-17`, Global Shell)
- **MiniAudioBar:** `60px` height `surface.elevated` bar (or `pill` floating dock on Desktop), subtle `2px` top progress track (`brand.primary`), zero shadow, zero border, `Play/Pause` (`44px` circular pill), and `Close` (`44px`).
- **AudioScrubber:** Custom accessible slider with `tabular-nums` elapsed/total timestamps (`01:24 / 12:40`) and `±10s` step controls.

### 4.2 `ArabicScriptureBlock` & `AyahVerseRow` (`SCR-15`, `SCR-16`, `SCR-25`, `SCR-27`)
- **Guarantees:** Borderless open paper reading measure, `Amiri` font, `lineHeight >= 2.0 * fontSize`, `letterSpacing: 0`, `writingDirection: 'rtl'`, non-breaking space before `﴿N﴾` marker, `lang="ar"`. Active/selected Ayah shifts cleanly to `accent.tint` tonal background.

### 4.3 `PrayerCountdownHero` & `PrayerTimeRow` (`SCR-06`, `SCR-09`)
- **PrayerCountdownHero:** Deep botanical container (`#174B3B` Light / `#193B33` Dark, `lg: 20px` radius, zero border, zero shadow), displays Next Prayer name, tabular `HH:MM:SS` countdown, and compact 5-prayer horizontal strip.
- **PrayerTimeRow:** Active/next prayer row shifts tonally to `surface.primary` (or `accent.tint` `lg: 20px` container) with a subtle `3px` pill-ended leading accent bar (`accent.decorative`).

### 4.4 `TasbihDial` (`SCR-21`)
- **Anatomy:** Circular SVG progress arc (`220px–240px`), centered `56px` `tabular-nums` counter, `/ target` caption, and large borderless tonal tap zone (`lg: 20px` or circular pill) below.

### 4.5 `ProgressRing` & `MinimalBarChart` (`SCR-07`, `SCR-19`, `SCR-33`)
- **ProgressRing:** Clean SVG arc (`2px–6px` stroke, `strokeLinecap="round"`), `role="progressbar"`.
- **MinimalBarChart:** SVG vertical bar chart with `surface.subtle` background tracks, `brand.primary` full-cap pill-top bars, and interactive focus/hover tooltip.

### 4.6 `EmptyState`, `SkeletonLoader` & `ErrorState`
- **EmptyState:** Centered `32px` icon inside a `56px` `surface.subtle` circle, concise `headingMd` title, calm `bodyMd` explanation, and at most 1 `primary` pill CTA.
- **SkeletonLoader:** Gentle `surface.subtle` pill/rounded pulse (`opacity 0.5 <-> 0.85`; static if `Reduce Motion` enabled).
- **ErrorState:** Calm icon + recovery message + `primary` or `secondary` pill `Retry` button.
