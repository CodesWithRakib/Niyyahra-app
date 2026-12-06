# NIYYAHRA — RTL & Multilingual Specification

**Document ID:** `DES-012`  
**Related:** [TYPOGRAPHY.md](./TYPOGRAPHY.md), [SCR-03 Language Selection](./screens/03-language-selection.md)

---

## 1. Supported Languages & Script Directions

| Locale Code | Language | Script | UI Direction | Primary UI Font |
| :--- | :--- | :--- | :--- | :--- |
| `en` | English | Latin | `LTR` | `Manrope` (or `Inter`) |
| `bn` | Bangla (বাংলা) | Bengali | `LTR` | `Noto Sans Bengali` |
| `ar` | Arabic (العربية) | Arabic | `RTL` | `Noto Naskh Arabic` / `Amiri` |

> **Important Distinction:** Even when UI language is `en` or `bn` (`LTR`), all Quran verses, Arabic Duas, Arabic Dhikr, and Hadith *matn* render strictly in **RTL** (`dir="rtl"`, right-aligned or centered editorial Arabic block)!

---

## 2. Logical Layout & CSS/RN Mirroring Rules
1. **Use Logical Properties Everywhere:**
   - **Web CSS Modules:** Exclusively use `margin-inline-start`, `padding-inline-end`, `inset-inline-start`, `border-inline-start`, `text-align: start`—never hardcoded `left` / `right`!
   - **React Native (`StyleSheet`):** Exclusively use `marginStart`, `marginEnd`, `paddingStart`, `paddingEnd`, `start`, `end`—which flip automatically when `I18nManager.isRTL === true`!
2. **What Mirrors in `ar` RTL UI Mode vs. What Does NOT Mirror:**
   - **Mirrors:** Back/Forward navigation chevrons (`<-` flips to `->`), Sidebar moves to the right edge on Desktop Web, list row leading icons -> trailing chevrons, `3px` active prayer row accent bar flips to inline-start (right edge), Arabic UI text aligns right.
   - **Does NOT Mirror:**
     - **Audio Player Timeline & Media Controls (`SCR-17`):** Scrubbers, Play/Pause triangles, and `+10s / -10s` follow universal chronological left-to-right media convention (or keep Play triangle pointing right).
     - **Qibla Compass Rose (`SCR-12`):** Geographic North/East/South/West and `0°–360°` azimuth clockwise bearing NEVER mirror!
     - **Clock / Countdown Numerals (`01:24:36`):** Time formatting stays left-to-right (`dir="ltr"` isolated) inside RTL sentences.

---

## 3. Bidirectional (Bidi) Mixed-Content Rules
When mixing RTL Arabic inside an LTR English/Bangla sentence (e.g., `"Read Surah الفاتحة (1:1–7)"`) or LTR digits inside an RTL Arabic sentence:
- Wrap embedded opposite-direction spans with `<bdi>` / `unicode-bidi: isolate` on Web and explicit `writingDirection` + Unicode directional isolates (`\u2068...\u2069`) on React Native so parentheses and colons (`1:1–7`) never invert into `7–1:1`!

---

## 4. Locale-Aware Dates, Numerals & Overflow Handling
- **Numerals:**
  - Bangla (`bn`): Format UI dates, counts, and prayer times using localized Bengali numerals (`০১২৩৪৫৬৭৮৯`) via `Intl.NumberFormat('bn-BD')` (with option/consistent display for `tabular-nums` alignment), while keeping Quran Ayah citation keys (`2:255`) recognizable or cleanly localized.
  - Arabic (`ar`): Use standard Western Arabic (`0-9`) or Eastern Arabic (`٠-٩`) consistently via `Intl.NumberFormat('ar-EG' / 'ar')` — **recommended:** Eastern Arabic numerals (`٠١٢٣٤٥٦٧٨٩`) in Quran Ayah markers (`﴿١﴾`) across all languages, and locale-standard digits for UI timers (`Intl.NumberFormat` per locale).
- **Date Formatting:** Use `Intl.DateTimeFormat` with localized month/weekday names (`শুক্রবার`, `الجمعة`, `Friday`) and localized Hijri month names (`রমজান`, `رمضان`, `Ramadan`).
- **Text Expansion & Overflow Buffer:** Bangla and Arabic UI strings can run `15–30%` longer or taller vertically than English equivalents. Never use fixed pixel widths on buttons, tab labels, or chips; wrap cleanly or allow `1.3x` horizontal breathing room.
