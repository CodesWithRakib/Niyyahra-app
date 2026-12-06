# NIYYAHRA — Accessibility Specification (WCAG 2.1 AA)

**Document ID:** `DES-011`  
**Related:** [COLOR-TOKENS.md](./COLOR-TOKENS.md), [ACCESSIBILITY-CHECKLIST.md](../quality/ACCESSIBILITY-CHECKLIST.md)

---

## 1. Visual & Contrast Standards
- **WCAG 2.1 Level AA Minimum:** All normal text (`< 18px` bold / `< 24px` regular) maintains `>= 4.5:1` contrast; large text and interactive UI controls/graphics maintain `>= 3.0:1` via tonal surface shifts (`surface.subtle` / `surface.muted` / `brand.primary`) and clear labels (verified computationally in [COLOR-TOKENS.md](./COLOR-TOKENS.md)).
- **Color Never Sole Meaning:** Prayer status (`On Time`, `Late`, `Missed`, `Exempt` in `SCR-10`), Ramadan fasting status (`SCR-29`), and unread notifications (`SCR-08`) always pair color with explicit text labels, icons, or patterns.

## 2. Touch Targets & Pointer Ergonomics
- **Android Minimum Target:** `48x48dp` for all buttons, switches, checkboxes, calendar cells, and tab items (using `hitSlop` where visual icon is `20–24dp`).
- **Web Minimum Target:** `44x44px` on mobile web (`>= 36px` with generous spacing on desktop pointer targets).
- **Spacing Between Destructive & Safe Actions:** `Reset` (`SCR-21`) and `Delete` (`SCR-18`, `SCR-36`) are physically separated from primary tap zones and confirmed via modal dialog.

## 3. Screen Readers (Android TalkBack & Web ARIA)
- **Logical Heading Hierarchy:** Every screen exposes a single `H1` screen title (`accessibilityRole="header"` on RN) followed by semantic `H2` sections.
- **Language Tagging (`lang`):** Mixed-script blocks explicitly tag Arabic scripture (`lang="ar"`), Bangla translations (`lang="bn"`), and English UI/text (`lang="en"`) so screen readers switch TTS voices accurately.
- **Live Regions (`aria-live`):**
  - **Use `polite`:** City search count (`SCR-04`), Qaza decrement (`SCR-11`), Zakat result total (`SCR-31`), sync completion (`SCR-35`).
  - **Use `off`:** Continuous `1s` prayer countdown clock (`SCR-06`, `SCR-09`) and continuous compass needle degrees (`SCR-12`) so TalkBack never drowns out user navigation!

## 4. Keyboard Navigation (Web & Hardware Keyboards)
- Visible `2px` `focus.ring` (`brand.primary`) focus halo (`:focus-visible`) on every interactive element during keyboard navigation across Light and Dark themes (resting states remain completely borderless).
- Full focus trapping inside `ModalDialog` / confirmation sheets (`Escape` closes, focus restores to trigger button on close).
- Skip-to-main-content link (`"Skip to main content"`) first in Desktop Web tab order.

## 5. Dynamic Text Scaling & Font Overflow
- Supports Android OS Font Scale up to `200%` (`allowFontScaling={true}` with `maxFontSizeMultiplier={1.6}` only on fixed-height chrome like Bottom Tab Bar labels where OS icons/tooltips clarify meaning, while all reading content scales freely!).
- Buttons and list rows expand vertically (`minHeight` rather than fixed `height`) so enlarged Bangla or English labels wrap gracefully without truncation or overlap.
- Respects `Reduce Motion` (`prefers-reduced-motion` + in-app `SCR-34` override).
