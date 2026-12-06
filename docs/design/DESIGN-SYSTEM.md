# NIYYAHRA — Design System Architecture

**Document ID:** `DES-003`  
**Single Source of Truth:** [design-tokens.json](./design-tokens.json)

---

## 1. Philosophy: Token-First, Borderless Editorial, Cross-Platform
NIYYAHRA's design system treats **design tokens** ([design-tokens.json](./design-tokens.json)) as the sole canonical source of colors, typography scales, spacing, radii, and motion durations. Neither Web nor Mobile invents ad-hoc hex values, borders, shadows, or magic spacing numbers.

```mermaid
flowchart LR
    JSON["docs/design/design-tokens.json (Canonical Tokens)"] --> PKG["packages/tokens (Generated TS + CSS Vars)"]
    PKG --> WEB["apps/web (Next.js + CSS Modules)"]
    PKG --> MOB["apps/mobile (React Native StyleSheet)"]
```

---

## 2. Styling Technology Evaluation (Web & Mobile)

| Platform | Evaluated Options | Selected Approach | Justification |
| :--- | :--- | :--- | :--- |
| **Web (`apps/web`)** | Tailwind CSS vs. **CSS Modules + CSS Custom Properties** vs. CSS-in-JS runtime | **CSS Modules + Typed CSS Custom Properties** | Zero runtime overhead, native RTL logical properties (`margin-inline-start`, `padding-inline-end`), clean editorial cascade without utility-class clutter in complex multilingual/Quran layouts, and direct 1:1 mapping from `design-tokens.json`. |
| **Mobile (`apps/mobile`)** | NativeWind vs. Restyle vs. **React Native `StyleSheet` + Theme Context** | **RN `StyleSheet.create` + Typed `useTheme()` Hook** | Predictable performance on Android (`FlashList` Quran scrolling), zero Babel/Tailwind compiler friction across Expo upgrades, full TypeScript autocomplete against `@niyyahra/tokens`, and native RTL (`I18nManager` / `writingDirection`). |

---

## 3. Editorial Visual Guardrails (Updated Phase 10)
1. **No Visible Borders:** Screens, containers, inputs, buttons, and tabs never rely on visible perimeter borders or `1px` boxy strokes. Separation comes from **tonal surface shifts** (`bg.canvas` vs. `surface.subtle` vs. `surface.primary` vs. `surface.elevated`) and **whitespace rhythm**. (Accessible `:focus-visible` outline appears *only* during keyboard navigation on Web.)
2. **No Shadows:** Drop shadows (`box-shadow`, Android `elevation`) are prohibited everywhere (`elevation.shadow = "none"`, `androidElevation = 0`). Floating bars and sheets distinguish themselves via `surface.elevated` tonal contrast and `bg.scrim` overlays.
3. **Full-Radius Pill Ergonomics:** Buttons, badges, status pills, single-line inputs/search bars, and selectors use full-radius `pill (9999px)` geometry for calm, tactile precision.
4. **No Uniform Card Grids:** Never wrap every list item or metric in identical boxed grids. Use typographic scale contrast, generous vertical spacing, and restrained tonal groupings.
5. **No Hardcoded Theme Assumptions:** Every component references semantic tokens (`text.primary`, `surface.primary`, `surface.subtle`, `brand.primary`)—never raw hex literals.
6. **No Duplicated Token Definitions:** A build script in `packages/tokens` generates `tokens.css` (Web) and `tokens.ts` (Mobile) directly from `design-tokens.json`.
