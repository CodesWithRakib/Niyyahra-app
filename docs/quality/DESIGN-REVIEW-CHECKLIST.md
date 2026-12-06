# NIYYAHRA — Editorial Design Review Checklist

**Document ID:** `QA-004`  
**Related:** [BRAND-GUIDELINES.md](../design/BRAND-GUIDELINES.md), [DESIGN-SYSTEM.md](../design/DESIGN-SYSTEM.md)

---

- [ ] **Token Fidelity:** Zero hardcoded hex colors, magic spacing numbers, or arbitrary font sizes outside `design-tokens.json`.
- [ ] **Editorial Restraint (Borderless & Shadowless):** Verified zero visible perimeter borders, zero drop shadows (`elevation: 0`, `box-shadow: none`), zero repetitive rounded card grids, and full-radius `pill (9999px)` buttons, badges, single-line inputs, and selectors.
- [ ] **Visual Guardrails:** Confirmed zero generic crescent/mosque/Kaaba clip-art banners or cartoon coins (`SCR-01`, `SCR-02`, `SCR-31`).
- [ ] **Non-Judgmental UX:** Confirmed zero red guilt banners, streak-loss alarms, or competitive leaderboards (`SCR-10`, `SCR-11`, `SCR-29`, `SCR-30`, `SCR-33`).
- [ ] **Typography Precision:**
  - [ ] Arabic text uses `Amiri` / `Noto Naskh Arabic` with `lineHeight >= 2.0x` and `letterSpacing: 0` (zero broken ligatures or clipped *harakat*).
  - [ ] Bangla text uses `Noto Sans Bengali` with `>= 1.6x` body line height and zero unintended uppercase transforms.
  - [ ] Timers, prayer times, Tasbih counters, and Zakat numbers use `tabular-nums`.
- [ ] **RTL & Bidi Mirroring (`ar` mode):**
  - [ ] Sidebar, chevrons, and directional icons mirror cleanly.
  - [ ] Qibla compass rose (`SCR-12`), audio scrubber (`SCR-17`), and `HH:MM:SS` timers remain un-mirrored.
  - [ ] Mixed Arabic + numeric citations (`Al-Baqarah 2:255`) preserve punctuation order via `<bdi>` / isolates.
- [ ] **Responsive Adaptation:** Desktop Web utilizes Sidebar + `720px` reading measure + optional right contextual panel rather than stretched phone layouts.
