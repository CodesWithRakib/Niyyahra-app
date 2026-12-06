# NIYYAHRA — Definition of Done (DoD)

**Document ID:** `IMPL-005`  
**Related:** [TASK-BREAKDOWN.md](./TASK-BREAKDOWN.md), [QA-STRATEGY.md](../quality/QA-STRATEGY.md)

---

A task or screen implementation is **Done** only when every applicable criterion below is satisfied:

1. **Functional & Specification Parity:** Behavior matches the corresponding `SCR-*`, `FR-*`, and `API-DESIGN.md` contract, including **Loading**, **Empty**, **Error**, **Offline**, and **Permission-Denied** states.
2. **Design & Token Fidelity:** Uses `@niyyahra/tokens` semantic tokens exclusively; verified in both **Light (Editorial)** and **Dark (Modern Dark)** themes.
3. **Multilingual & RTL Verification:** Verified in **English (`LTR`)**, **Bangla (`LTR`)**, and **Arabic (`RTL`)** with zero overlapping text, broken Arabic ligatures, or clipped diacritics.
4. **Accessibility Compliance:** Meets WCAG 2.1 AA contrast, `48dp`/`44px` touch targets, semantic labels/roles, and keyboard focus order (Web).
5. **Privacy & Telemetry Hygiene:** Zero worship-sensitive fields (`prayer_logs`, `qaza`, `notes`, `zakat`, raw `lat/lon`) appear in logs, crash breadcrumbs, or analytics payloads.
6. **Automated Tests Passing:** Unit tests (`@niyyahra/domain` / components) and relevant integration/E2E assertions added and green in CI (`pnpm turbo test typecheck lint`).
7. **Documentation Updated:** Any intentional schema, API, or screen deviation discovered during build is updated in `docs/` in the same PR.
