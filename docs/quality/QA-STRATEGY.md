# NIYYAHRA — Quality Assurance Strategy

**Document ID:** `QA-001`  
**Related:** [TESTING-STRATEGY.md](./TESTING-STRATEGY.md), [RELEASE-CHECKLIST.md](./RELEASE-CHECKLIST.md)

---

## 1. Quality Philosophy & Release Gates
NIYYAHRA's trust depends on **religious accuracy**, **prayer/alarm reliability**, **calm editorial polish**, and **privacy integrity**. Every PR and release milestone passes four sequential gates:
1. **Automated CI Gate:** Lint, strict TypeScript check, shared domain unit tests, API integration tests, and Zod/schema parity checks.
2. **Design & Accessibility Gate:** Editorial visual fidelity review (`DESIGN-REVIEW-CHECKLIST.md`) and WCAG AA / TalkBack / RTL checks (`ACCESSIBILITY-CHECKLIST.md`).
3. **Physical Device & Offline Gate:** Airplane-mode worship flows, Doze/background Android prayer alarms, magnetometer Qibla calibration, and sync conflict recovery on physical Android hardware.
4. **Scholarly Content & Legal Gate:** Qualified human sign-off on all religious corpora (`CONTENT-VERIFICATION-CHECKLIST.md`) and external legal counsel sign-off (`DEC-001`..`DEC-005`).

---

## 2. Defect Severity & Release Blocker Policy

| Severity | Definition | Examples | Release Policy |
| :--- | :--- | :--- | :--- |
| **P0 — Critical / Blocker** | Religious text inaccuracy, worship-data loss, security/privacy leak, crash on boot, missed prayer alarm regression. | Wrong Ayah/Surah 9 Bismillah bug, Zakat math error, PII/Zakat logged to Sentry, SQLite corruption, sync deleting local guest notes. | **Blocks Release** — Immediate fix required. |
| **P1 — High** | Broken core user journey without crash, RTL overlap clipping Arabic diacritics, inaccessible keyboard modal. | Unresponsive Tasbih tap, Web audio stopping on route switch, Bangla text overflowing button. | **Blocks Release** unless explicit documented waiver + hotfix plan. |
| **P2 — Medium** | Minor visual misalignment, non-critical empty state wording tweak. | Subtle spacing off by 4px on tablet edge case. | Fix before release or schedule in v1.0.1 patch. |
| **P3 — Low** | Cosmetic enhancement or nice-to-have polish. | Minor animation curve refinement. | Backlog. |
