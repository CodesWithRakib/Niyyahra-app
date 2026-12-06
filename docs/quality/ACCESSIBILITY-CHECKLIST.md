# NIYYAHRA — Accessibility Verification Checklist

**Document ID:** `QA-003`  
**Related:** [ACCESSIBILITY.md](../design/ACCESSIBILITY.md), [COLOR-TOKENS.md](../design/COLOR-TOKENS.md)

---

- [ ] **Contrast (Light & Dark):** Verified every text/background and interactive tonal control pair meets WCAG 2.1 AA (`4.5:1` text, `3.0:1` UI controls) using `tokens.css` / `tokens.ts`.
- [ ] **Touch Targets:** Verified all mobile interactive targets `>= 48x48dp` (`hitSlop` applied on compact icons) and mobile web `>= 44x44px`.
- [ ] **Screen Readers (TalkBack & NVDA/VoiceOver Web):**
  - [ ] Every screen has a single logical `H1` heading.
  - [ ] Arabic Quran/Dua blocks expose `lang="ar"` and Bangla blocks expose `lang="bn"`.
  - [ ] Ticking prayer countdown (`SCR-06`, `SCR-09`) and compass degrees (`SCR-12`) do **not** spam `aria-live` every second.
  - [ ] Progress rings (`SCR-07`, `SCR-19`) and charts (`SCR-33`) have clear text/ARIA equivalents.
- [ ] **Keyboard Navigation (Web):**
  - [ ] Full Tab/Shift-Tab traversal across Sidebar, Header, Reader, Modals, and Zakat Calculator.
  - [ ] Visible focus ring (`2px` `brand.primary`) on every focusable element.
  - [ ] Modals trap focus and return focus to trigger on `Escape`.
- [ ] **Dynamic Scaling & Motion:**
  - [ ] Tested `200%` OS font scaling across English, Bangla, and Arabic without clipped diacritics or truncated buttons.
  - [ ] Verified `Reduce Motion` (OS + `SCR-34` toggle) disables slide/pulse animations cleanly.
- [ ] **Safe Confirmations:** Destructive dialogs (`SCR-21` Reset, `SCR-36` Delete Account) default initial focus to `Cancel`.
