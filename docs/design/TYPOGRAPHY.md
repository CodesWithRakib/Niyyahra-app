# NIYYAHRA — Typography Specification

**Document ID:** `DES-005`  
**Related:** [RTL-AND-MULTILINGUAL.md](./RTL-AND-MULTILINGUAL.md), [design-tokens.json](./design-tokens.json)

---

## 1. Script Families & Bundling Policy

| Script | Primary Font | Fallback Stack | Usage |
| :--- | :--- | :--- | :--- |
| **Arabic (Quran & Dua)** | **Amiri** (Uthmani/Naskh editorial clarity) | `Noto Naskh Arabic`, system Arabic serif | Quran Ayahs, Dua & Hadith Arabic *matn*, Surah calligraphy titles |
| **Arabic (UI Chrome)** | **Noto Naskh Arabic** | `Amiri`, system Arabic sans | Navigation labels, buttons, settings when UI language = `ar` |
| **Bangla (`bn`)** | **Noto Sans Bengali** | `Hind Siliguri`, system Bengali | All Bangla UI, Quran/Hadith/Dua Bangla translations |
| **English (`en`)** | **Manrope** (primary) or **Inter** | `system-ui`, `-apple-system`, `sans-serif` | All English UI, headings, translations, editorial captions |
| **Numeric Tabular** | `Manrope` (`font-variant-numeric: tabular-nums`) | `JetBrains Mono` (optional debug/timers) | Prayer countdowns (`01:24:36`), Tasbih counters, Zakat figures |

**Bundling:** Fonts (`Amiri Regular/Bold`, `Noto Naskh Arabic Regular/Medium`, `Noto Sans Bengali Regular/Medium/SemiBold`, `Manrope Regular/Medium/SemiBold/Bold`) are **bundled offline** inside Android (`expo-font`) and served locally via `next/font` on Web so diacritics never fall back to broken system fonts offline.

---

## 2. Type Scale (Base `16px` / `16sp`)

| Token | Size | Line Height | Weight | Tracking | Primary Use |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `displayLg` | `32px` | `40px` (`1.25`) | `600` | `-0.4px` | Countdown hero, Tasbih large count, Welcome headline |
| `displayMd` | `26px` | `34px` (`1.31`) | `600` | `-0.25px` | Screen editorial titles (`SCR-06`, `SCR-09`, `SCR-14`) |
| `headingLg` | `22px` | `30px` (`1.36`) | `600` | `-0.15px` | Section headings, Surah headers |
| `headingMd` | `18px` | `26px` (`1.44`) | `600` | `0` | Sheet titles, subsection headers, list group titles |
| `bodyLg` | `16px` | `26px` (`1.625`) | `400` | `0` | Translations (English/Bangla), Tafsir prose, Hadith text |
| `bodyMd` | `15px` | `23px` (`1.53`) | `400` | `0` | Standard UI rows, settings descriptions, notes |
| `bodySm` | `13px` | `19px` (`1.46`) | `400` | `+0.1px` | Citations, timestamps, secondary metadata |
| `label` | `12px` | `16px` (`1.33`) | `600` | `+0.5px` | Tab labels, status pills, uppercase section eyebrows |

---

## 3. Script-Specific Typographic Rules

### 3.1 Arabic Quran & Sacred Text Rules
- **Minimum Line Height:** `>= 2.0x` font size (e.g., `28px` text -> `56px` line height) so stacked *harakat* (fatha, kasra, damma, shadda, maddah, superscript alif) never collide across lines or clip at container edges.
- **Zero Letter-Spacing (`letter-spacing: 0`):** Never apply positive or negative `letter-spacing` to Arabic script—Arabic letters are cursive/ligated and letter-spacing breaks glyph connections.
- **Dynamic Reader Presets:** Users can scale Quran Arabic independently across 5 presets (`22px`, `26px`, `28px` default, `34px`, `40px`) in `SCR-15` and `SCR-34`, always maintaining `lineHeight = size * 2.0`.
- **Ayah End Markers:** Rendered inline at verse end (`﴿١﴾` or styled subtle gold medallion) aligned on baseline without wrapping awkwardly alone onto a blank line (`\u00A0` non-breaking space before Ayah marker).

### 3.2 Bangla Script Rules (`bn`)
- **Generous Line Height:** Bangla conjuncts (*juktakkhor*) and vertical vowel signs (*ikar*, *ukar*, *reph*) require at least `1.6x` line height for `bodyLg` translations (`16px / 26px`) and `1.45x` for headings—never tighter than `1.4x`.
- **Zero Uppercase Transforms:** Never apply `text-transform: uppercase` globally (it has no meaning in Bangla/Arabic and can cause layout assumptions to break).

### 3.3 Mixed-Script Coexistence
When an English or Bangla sentence references an Arabic term or Ayah citation, wrap Arabic spans with `dir="rtl" lang="ar"` (`unicode-bidi: isolate`) so punctuation does not jump across the line.
