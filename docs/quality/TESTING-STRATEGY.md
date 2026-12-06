# NIYYAHRA — Testing Strategy

**Document ID:** `QA-002`  
**Related:** [QA-STRATEGY.md](./QA-STRATEGY.md), [TASK-BREAKDOWN.md](../implementation/TASK-BREAKDOWN.md)

---

## 1. Testing Pyramid & Tooling

| Layer | Target Packages / Apps | Tooling | Mandatory Coverage Focus |
| :--- | :--- | :--- | :--- |
| **Unit Tests** | `@niyyahra/domain`, `@niyyahra/validation`, `@niyyahra/i18n` | **Vitest** | Prayer times across global latitudes & Madhhabs, Qibla great-circle azimuths, Hijri date conversions (`±2` offsets), Khatam pace math, Zakat integer math (gold/silver Nisab), sync interval merge & Qaza delta summation. |
| **Backend Integration Tests** | `apps/api` (NestJS modules) | **Vitest / Supertest + Testcontainers PostgreSQL** | OTP rate limits, refresh token rotation reuse detection, `/sync/push` idempotency, `/sync/pull` cursor pagination, IDOR protection across users, CMS workflow transitions (`Editor != Reviewer`). |
| **Web Component & E2E Tests** | `apps/web` | **Testing Library + Playwright** | Onboarding -> Home (`SCR-01`..`06`), Quran Reader (`SCR-15` Surah 9 check, `Aa` scaling), Zakat Calculator (`SCR-31`), RTL Arabic mode (`SCR-03`), keyboard navigation, offline IndexedDB persistence. |
| **Mobile Component & E2E Tests** | `apps/mobile` | **React Native Testing Library + Maestro** | Cold launch offline, Tasbih rapid tapping & guarded reset (`SCR-21`), Prayer Tracker & Qaza `-1` flow (`SCR-10..11`), Quran FlashList scroll, Guest -> Sync merge (`SCR-35`). |

---

## 2. Specialized Test Suites (Non-Negotiable for NIYYAHRA)

### 2.1 Physical Android Device Matrix Testing
Before v1.0 release, execute manual + Maestro verification on at least **3 physical Android devices** spanning:
- Mid-range Android 11/12 device (e.g., Samsung OneUI / Xiaomi MIUI aggressive battery management) — verify Doze prayer alarms (`AlarmManager`) fire within tolerance and `SCR-13` Battery Health link works.
- Modern Android 14/15 device — verify `POST_NOTIFICATIONS`, `SCHEDULE_EXACT_ALARM`, edge-to-edge status bar contrast, and magnetometer Qibla calibration.
- Low-RAM / compact screen (`360dp` width) — verify `200%` dynamic font scaling and Quran Reader `FlashList` scroll FPS.

### 2.2 Offline & Sync Chaos Testing
1. Disconnect network -> complete onboarding -> log 3 prayers -> decrement Qaza `-1` -> write an Ayah note -> restart app -> verify 100% persistence.
2. Edit same Ayah note offline on Device A and Web B -> reconnect both -> verify conflict preservation (`SYNCHRONIZATION-STRATEGY.md`) without silent data loss!
3. Kill network mid-`/sync/push` -> retry -> verify zero duplicate Qaza events (`idempotency`).
