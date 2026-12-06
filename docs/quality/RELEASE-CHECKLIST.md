# NIYYAHRA — v1.0 Release Checklist (Go / No-Go Gate)

**Document ID:** `QA-007`  
**Related:** [QA-STRATEGY.md](./QA-STRATEGY.md), [EXECUTION-STATUS.md](../EXECUTION-STATUS.md)

---

## 1. Engineering & Verification Gates
- [ ] All `v1.0` tasks in [TASK-BREAKDOWN.md](../implementation/TASK-BREAKDOWN.md) meet [DEFINITION-OF-DONE.md](../implementation/DEFINITION-OF-DONE.md).
- [ ] CI pipeline green (`lint`, `typecheck`, `Vitest` domain/API suites, `Playwright` web E2E, `Maestro` Android flows).
- [ ] Physical Android device testing completed across 3+ devices (Doze prayer alarms, magnetometer Qibla, 60 FPS Quran scroll, offline mode).
- [ ] Web Core Web Vitals verified (`LCP <= 2.0s`, `CLS <= 0.05`) + `/settings/about` publicly reachable.

## 2. Quality & Security Checklists Signed
- [ ] [ACCESSIBILITY-CHECKLIST.md](./ACCESSIBILITY-CHECKLIST.md) signed off.
- [ ] [DESIGN-REVIEW-CHECKLIST.md](./DESIGN-REVIEW-CHECKLIST.md) signed off.
- [ ] [SECURITY-CHECKLIST.md](./SECURITY-CHECKLIST.md) signed off.

## 3. External & Human Blockers Resolved (`PROJECT-OVERVIEW.md`)
- [ ] `DEC-001`: Quran, Translation, Tafsir, Dua & Hadith corpora licensed and signed off via [CONTENT-VERIFICATION-CHECKLIST.md](./CONTENT-VERIFICATION-CHECKLIST.md).
- [ ] `DEC-002`: Reciter audio CDN licensing verified.
- [ ] `DEC-003`: Final vector logo mark approved and bundled.
- [ ] `DEC-004`: Monetization mode confirmed (Free launch vs. Plus enabled).
- [ ] `DEC-005`: Privacy Policy & Terms of Service finalized by legal counsel; Google Play Data Safety & Account Deletion declarations submitted.
- [ ] `DEC-006`: Zakat Nisab spot-price API configured (or intentionally launching with manual-entry v1.0 mode).

## 4. Production Rollout Readiness
- [ ] Staging database migration & rollback drill verified.
- [ ] Production PostgreSQL automated backups & PITR enabled; health alerts active (`/health/ready`).
- [ ] Android Play Store staged rollout configured (`10%` initial release track).
