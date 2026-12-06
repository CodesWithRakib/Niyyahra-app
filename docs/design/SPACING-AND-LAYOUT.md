# NIYYAHRA — Spacing, Grid & Tonal Surface System

**Document ID:** `DES-006`  
**Related:** [DESIGN-SYSTEM.md](./DESIGN-SYSTEM.md), [RESPONSIVE-GUIDELINES.md](./RESPONSIVE-GUIDELINES.md)

---

## 1. 4px Spatial Scale
All margins, paddings, and gaps adhere to a `4px` base unit (`design-tokens.json -> spacing`):
- `4px` (`1`): Icon-to-label micro gap, compact badge padding.
- `8px` (`2`): Tight related items (title to subtitle).
- `12px` (`3`): List row vertical padding, compact form spacing.
- `16px` (`4`): Standard mobile horizontal gutter, component internal padding.
- `24px` (`6`): Section separation within a screen, editorial container padding.
- `32px` (`8`): Major editorial rhythm break between distinct content blocks.
- `48px` (`12`) / `64px` (`16`): Desktop vertical breathing room and hero top margins.

---

## 2. Layout Grids & Reading Measures
- **Mobile (`< 600px`):** Single-column flow with `16px` horizontal screen padding (`20px` on wide phones `>= 412px`).
- **Tablet (`600px – 1023px`):** Max centered content width `680px` (or 2-column asymmetric split on Prayer/Planner views).
- **Desktop Web (`>= 1024px`):**
  - Left Sidebar: `260px` fixed using `surface.subtle` tonal canvas (`#EDE7DA` Light / `#14352E` Dark) against `bg.canvas`—zero vertical border line needed.
  - Main Editorial Canvas: Fluid with `32px–48px` horizontal padding; prose/scripture reading column strictly capped at **`720px`** (`~60–70` characters per line for comfortable Quran translation & Hadith reading); wide dashboards/tables capped at **`960px`**.
  - Optional Contextual Right Panel (`>= 1280px`): `340px` using `surface.primary` tonal fill and generous spacing gap (`24px`–`32px`), zero divider borders.

---

## 3. Tonal Surfaces, Zero Borders, Zero Shadows & Pill Radii
- **Borderless Editorial Principle:** Default to **flat layout on `bg.canvas` separated by generous vertical whitespace (`16px–32px`) and subtle tonal blocks (`surface.primary` / `surface.subtle`)** rather than drawing `1px` border lines or boxed outlines around rows and cards.
- **Tonal Layering Hierarchy:**
  1. **Base (`bg.canvas`):** `#F5F1E8` (Light) / `#102E28` (Dark).
  2. **Navigation & Subtle Controls (`surface.subtle`):** `#EDE7DA` (Light) / `#14352E` (Dark) — Sidebar, segmented tracks, pill search/inputs on canvas.
  3. **Reading Sheets & Grouped Sections (`surface.primary`):** `#FFFCF5` (Light) / `#193B33` (Dark) — Quran reading canvas, grouped settings panels, prayer hero (or `brand.primary`).
  4. **Secondary Interactive Controls (`surface.muted`):** `#E5DEC9` (Light) / `#1E463D` (Dark) — Secondary pill buttons and pill inputs sitting inside `surface.primary`.
  5. **Floating Docks & Modals (`surface.elevated`):** `#FFFFFF` (Light) / `#224F45` (Dark) — Bottom sheets, modal dialogs, floating Mini Audio Bar.
- **Border Radius Discipline (`design-tokens.json -> componentRadii`):**
  - `pill (9999px)`: All primary, secondary, and compact buttons; badges & status pills; filter chips; segmented control tracks & active thumbs; toggle tracks; single-line text inputs & search bars.
  - `md (16px)`: Multi-line note editors (`SCR-16`), compact calendar day tiles where pill isn't circular.
  - `lg (20px)`: Editorial reading sheets and grouped section containers.
  - `xl (24px)`: Bottom sheets (top corners) and centered modal dialogs.
- **Shadow Policy:** **Zero shadows (`shadow: none`, `elevation: 0`)** across all platforms, themes, and components—including floating bars and bottom sheets (which rely cleanly on `surface.elevated` contrast and `bg.scrim`).
