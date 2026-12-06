# NIYYAHRA — Color Tokens & Accessibility Verification

**Document ID:** `DES-004`  
**Canonical Token File:** [design-tokens.json](./design-tokens.json)

---

## 1. Light Theme ("Premium Editorial") & Dark Theme ("Modern Dark")

NIYYAHRA uses **borderless, shadowless tonal layering**. Rather than drawing `1px` borders or drop shadows around containers, visual hierarchy comes from clean contrast between `bg.canvas`, `surface.subtle`, `surface.primary`, and `surface.elevated`.

### 1.1 Base & Brand Palette
| Role | Light Token | Light Hex | Dark Token | Dark Hex | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Canvas Background | `bg.canvas` | `#F5F1E8` | `bg.canvas` | `#102E28` | Primary page/screen background |
| Elevated Surface | `surface.primary` | `#FFFCF5` | `surface.primary` | `#193B33` | Reading sheets, grouped editorial sections |
| Subtle Surface | `surface.subtle` | `#EDE7DA` | `surface.subtle` | `#14352E` | Sidebar tint, pill inputs on canvas, segmented tracks |
| Muted Control Surface | `surface.muted` | `#E5DEC9` | `surface.muted` | `#1E463D` | Secondary tonal pill buttons, pill inputs on `surface.primary` |
| Modal / Popover Surface | `surface.elevated` | `#FFFFFF` | `surface.elevated` | `#224F45` | Bottom sheets, modals, floating mini audio dock |
| Brand Primary | `brand.primary` | `#174B3B` | `brand.primary` | `#D7BF87` | Primary pill buttons, active navigation, progress fills |
| Text on Primary | `brand.onPrimary` | `#FFFCF5` | `brand.onPrimary` | `#102E28` | Label text inside solid primary pill buttons |
| Primary Text | `text.primary` | `#192D25` | `text.primary` | `#F3EBDC` | Headings, Quran/Hadith body, primary UI labels |
| Secondary Text (Accessible) | `text.secondary` | `#55635C` | `text.secondary` | `#B8C9BC` | Subtitles, metadata, timestamps, helper labels |
| Muted Decorative / Icon | `icon.muted` | `#718078` | `icon.muted` | `#8FA696` | Non-text icons, inactive nav icons (never small body text) |
| Accent Decorative | `accent.decorative` | `#B69A61` | `accent.decorative` | `#D7BF87` | Ayah medallions, active-prayer accent bars, calendar dots |
| Accent Text (Accessible) | `accent.text` | `#8B713D` | `accent.text` | `#D7BF87` | Inline text links, gold numeric callouts |
| Keyboard Focus Ring | `focus.ring` | `#174B3B` | `focus.ring` | `#D7BF87` | Shown **only** on `:focus-visible` keyboard navigation (zero resting borders) |

### 1.2 Semantic Status Tokens
| Status | Light Text / Icon | Light Tint Surface | Dark Text / Icon | Dark Tint Surface | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Success** (Completed Prayer/Amal) | `#174B3B` | `#E4EFEA` | `#8FD4B4` | `#1C473C` | Prayer On-Time, completed routine, sync healthy |
| **Warning** (Late / Calibration / Pending) | `#8A5A12` | `#F7EEDB` | `#E8C476` | `#3B321D` | Prayer Late, compass calibration needed, pending sync |
| **Critical / Destructive** (Error / Delete) | `#99352E` | `#F7E5E3` | `#F29B92` | `#442422` | Sync/network failure, destructive reset/account deletion (never used to shame missed prayers) |
| **Info** | `#2C5266` | `#E5EEF2` | `#9EC5D8` | `#1C3947` | Educational notes, Zakat disclaimer, offline cache info |

---

## 2. WCAG 2.1 Contrast Audit & Token Refinement Rationale

All primary text and interactive pairs were computationally verified using relative luminance (`L`) formula `CR = (L1 + 0.05) / (L2 + 0.05)`:

| Foreground / Background Pair | Measured Contrast | WCAG AA Target | Result & Design Action |
| :--- | :--- | :--- | :--- |
| Light `text.primary` (`#192D25`) on `bg.canvas` (`#F5F1E8`) | **12.91:1** | `4.5:1` | **PASS (AAA)** |
| Light `text.primary` (`#192D25`) on `surface.primary` (`#FFFCF5`) | **14.20:1** | `4.5:1` | **PASS (AAA)** |
| Light `text.primary` (`#192D25`) on `surface.muted` (`#E5DEC9`) | **10.82:1** | `4.5:1` | **PASS (AAA)** (Verified for secondary tonal pill buttons & inputs) |
| Light `brand.primary` (`#174B3B`) on `bg.canvas` (`#F5F1E8`) | **8.85:1** | `4.5:1` | **PASS (AAA)** |
| Light `brand.onPrimary` (`#FFFCF5`) on `brand.primary` (`#174B3B`) | **9.73:1** | `4.5:1` | **PASS (AAA)** |
| Initial Light Secondary (`#718078`) on `bg.canvas` (`#F5F1E8`) | **3.68:1** | `4.5:1` | **REFINED:** Darkened `text.secondary` to `#55635C` (**5.60:1**, PASS AA); retained `#718078` strictly for `icon.muted`. |
| Initial Light Gold (`#B69A61`) on `surface.primary` (`#FFFCF5`) | **2.63:1** | `4.5:1` | **REFINED:** Restricted `#B69A61` to `accent.decorative`. Added `accent.text` (`#8B713D`, **4.53:1**, PASS AA) for readable gold text. |
| Dark `text.primary` (`#F3EBDC`) on `bg.canvas` (`#102E28`) | **12.28:1** | `4.5:1` | **PASS (AAA)** |
| Dark `text.secondary` (`#B8C9BC`) on `bg.canvas` (`#102E28`) | **8.40:1** | `4.5:1` | **PASS (AAA)** |
| Dark `accent.text` (`#D7BF87`) on `surface.primary` (`#193B33`) | **6.82:1** | `4.5:1` | **PASS (AA/AAA Large)** |
| Dark `brand.onPrimary` (`#102E28`) on `brand.primary` (`#D7BF87`) | **8.10:1** | `4.5:1` | **PASS (AAA)** |
