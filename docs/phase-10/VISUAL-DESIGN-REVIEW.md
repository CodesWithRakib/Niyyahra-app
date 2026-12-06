# NIYYAHRA — Phase 10 Visual Design Review

**Document ID:** `P10-002`  
**Review Date:** 2026-12-06  
**Scope:** Evaluation of `docs/design/` (including `design-tokens.json`), all 36 screen specs, and preview PNGs against Phase 10 Editorial Principles

---

## 1. Visual Evaluation Against Phase 10 Design Principles

| Principle | Pre-Review Finding | Action Taken in Phase 10 | Post-Review Status |
| :--- | :--- | :--- | :--- |
| **Premium editorial UI** | Strong typography & whitespace foundation, but several components & screens leaned on `1px` boxy container outlines. | Shifted all grouping & separation to **borderless tonal surface hierarchy** (`bg.canvas` -> `surface.subtle` -> `surface.primary` -> `surface.elevated`) and spacing rhythm. | **ALIGNED** |
| **No visible borders** | `design-tokens.json` (`border.subtle`, `border.strong`), `COLOR-TOKENS.md`, `COMPONENT-LIBRARY.md`, and 24 screen specs prescribed `1px`/`1.5px` visible borders on inputs, secondary buttons, tabs, reading sheets, and rows. | Removed `border.*` tokens completely from `design-tokens.json`; converted secondary buttons to tonal `surface.muted` pills; converted inputs/rows/sheets to borderless tonal fills; restricted focus outlines strictly to Web keyboard `:focus-visible` (`focus.ring`). | **RESOLVED** |
| **No shadows** | `SPACING-AND-LAYOUT.md` (line 42) and `DESIGN-SYSTEM.md` allowed `shadow-xs`/`shadow-sm` and `0 2px 8px` on floating bars/sheets. | Set `elevation.shadow = "none"` and `androidElevation = 0` in `design-tokens.json`; updated `SPACING-AND-LAYOUT.md`, `COMPONENT-LIBRARY.md`, and `DESIGN-REVIEW-CHECKLIST.md` to prohibit all drop shadows. | **RESOLVED** |
| **Full-radius / pill shapes where appropriate** | `design-tokens.json`, `SPACING-AND-LAYOUT.md`, and `COMPONENT-LIBRARY.md` used `4px` (`xs`) for badges, `8px` (`sm`) for inputs, and `12px` (`md`) for buttons. | Updated `design-tokens.json` (`componentRadii`) and `COMPONENT-LIBRARY.md` so **buttons, badges, status pills, single-line inputs/search bars, filter chips, and segmented controls** use **`pill (9999px)`**; kept `16px–24px` soft corners only on multiline note editors, sheets, and large tonal containers. | **RESOLVED** |
| **Strong typography & editorial hierarchy** | `Amiri` (`lineHeight >= 2.0x`), `Noto Sans Bengali` (`>= 1.6x`), `Manrope` (`tabular-nums`) verified cleanly. | Retained verbatim; added explicit `surface.muted` (`#E5DEC9` Light) contrast verification (`10.72:1`) for tonal pill controls. | **ALIGNED** |
| **Avoid generic card-grid layouts** | Preview PNGs (`Preview-1`, `Preview-2`) contained repetitive boxed grids, mosque silhouettes, 3D rosary overlay, and gold coin clip-art. | Explicitly classified Preview PNGs as superseded exploratory artifacts; all 36 screen specs enforce asymmetric/editorial layouts without clip-art or repetitive grids. | **ALIGNED** |
| **Consistent Light & Dark themes** | Light `surface.primary` and `surface.elevated` were both `#FFFCF5`—invisible when layered without borders/shadows! | Updated Light `surface.elevated` to `#FFFFFF` and added `surface.muted` (`#E5DEC9` Light / `#1E463D` Dark) so floating docks, modals, and secondary pill controls separate cleanly in both themes without borders or shadows. | **RESOLVED** |

---

## 2. Preview PNG Discrepancies Formally Recorded
Inspecting `Niyyahra Complete Islamic App UI Preview-1.png` and `Niyyahra Islamic App UI Showcase-2.png` revealed the following elements that **must NOT be copied literally into implementation**:
1. Mosque/dome landscape illustrations (`Welcome`, `Home`, `Prayer Times`, `Audio Player`, `Ramadan Planner`) and cartoon gold coins (`Zakat`) — replaced by clean typography and minimal geometric accents.
2. 3D rosary overlay (`Tasbih`) — replaced by precision SVG `TasbihDial` (`SCR-21`).
3. Boxed multi-card grids on `Home` and `Library` screens — replaced by borderless tonal sections and whitespace hierarchy.
4. Placeholder `"245°"` Qibla angle for Dhaka — already corrected to mathematically verified `277.6° W` in Phase 9.
5. `Preview-1` vs. `Preview-2` logo divergence (pointed arch vs. Arabic *Nun* `ن`) — remains open for founder sign-off (`DEC-003`).

---

## 3. Remaining Visual Ambiguities Requiring Human Sign-Off
1. **`DEC-003` (Final Brand Mark Vector):** Choose and supply final approved SVG monogram/wordmark (recommended: minimal geometric *Nun* `ن` monogram without mosque/crescent tropes).
2. **Dark Mode `SCR-15` Quran Reader Paper Preference:** Confirm whether Light Mode `#FFFCF5` + Dark Mode `#102E28` are sufficient for v1.0, or if an optional high-contrast OLED `#081915` reading preset is desired later.
