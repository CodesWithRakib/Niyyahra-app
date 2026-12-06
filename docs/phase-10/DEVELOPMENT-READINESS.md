# NIYYAHRA — Phase 10 Development Readiness Assessment

**Document ID:** `P10-004`  
**Review Date:** 2026-12-06  
**Scope:** Verification of `TASK-01`..`TASK-05`, Technical Prerequisites, and Engineering Kickoff Readiness

---

## 1. Audit of `TASK-01` through `TASK-05` ([TASK-BREAKDOWN.md](../implementation/TASK-BREAKDOWN.md))

| Task ID | Original Assessment | Gaps / Ambiguities Found | Resolution Applied | Status |
| :--- | :--- | :--- | :--- | :--- |
| **`TASK-01`** (Monorepo & CI) | Dependencies (`None`) and CI goal clear. | Missing pinned Node/pnpm versions (`v26.8.1` / `12.4.2` detected on host), missing `.env.example`, and missing local Docker PostgreSQL 18 compose spec for backend dev. | Updated `TASK-01` deliverable & acceptance criteria in `TASK-BREAKDOWN.md` to include `docker-compose.yml` (Postgres 18), `.env.example`, and pinned workspace engine specs. | **READY** |
| **`TASK-02`** (`@niyyahra/tokens`) | Correctly depends on `TASK-01` and `design-tokens.json`. | `design-tokens.json` still held `border.*` tokens, identical Light `primary/elevated` colors, and `sm/md` button/input radii contradicting Phase 10 visual rules. | Rebuilt `design-tokens.json` (`v1.1.0`) with zero borders, `elevation: 0` / `shadow: none`, Light `surface.elevated: "#FFFFFF"`, `surface.muted`, and `pill (9999px)` component radii. | **READY** |
| **`TASK-03`** (`@niyyahra/validation`) | Dependencies & Zod focus clear. | Did not explicitly list CMS content-pack validation (`TASK-08`) or local JSON backup export/import schemas (`SCR-35`). | Added CMS pack schemas, auth DTOs, and JSON export/import validation explicitly to `TASK-03` acceptance criteria. | **READY** |
| **`TASK-04`** (`@niyyahra/domain`) | Dependencies & math scope clear. | Missing explicit deliverables for offline 10k-city reverse-geocoding (`SCR-04`), magnetic declination helper (`SCR-12`), and Islamic Foundation Bangladesh prayer preset (`SCR-05`). | Added all three explicitly to `TASK-04` plus verified Qibla test vectors (`Dhaka 277.6°`, `London 119.0°`). | **READY** |
| **`TASK-05`** (`@niyyahra/i18n`) | Dependencies & 3-locale goal clear. | Missing explicit pluralization standard—Arabic requires 6 CLDR plural forms (`zero, one, two, few, many, other`), which naive template strings break. | Specified ICU/Intl 6-form pluralization support and `<bdi>` isolate helpers in `TASK-05`. | **READY** |

---

## 2. Missing Prerequisites Checklist for Safe Engineering Kickoff

| Prerequisite | Owner | Required Before | Current State |
| :--- | :--- | :--- | :--- |
| **1. Provisional Approval of Stack (`DEC-007`)** | User / Technical Lead | `TASK-01` | Documented & recommended in [DECISION-REGISTER.md](./DECISION-REGISTER.md). |
| **2. Local Environment Alignment** | Dev Machine | `TASK-01` / `TASK-06` | Host verified: Node `v26.8.1`, pnpm `12.4.2`, Python `3.13.17`. Docker Desktop needed locally when `TASK-06` (PostgreSQL 18) begins. |
| **3. Prayer Calculation Library Choice (`TASK-04`)** | Engineering | `TASK-04` | Recommend **`adhan` (`adhan-js`)** MIT-licensed library wrapped inside `@niyyahra/domain` (with custom Islamic Foundation Bangladesh preset) rather than writing raw astronomical Julian-day equations from scratch. |
| **4. Offline City Gazetteer Source (`TASK-04` / `TASK-12`)** | Engineering | `TASK-12` | Use GeoNames `cities15000` (CC-BY 4.0) or equivalent open-licensed city dataset trimmed to `(name, country_code, lat, lon, iana_tz)` (`<= 1.5 MB` compressed). |
| **5. Auth Provider Keys (`TASK-07`)** | User / DevOps | `TASK-07` | Can use local console/Mailpit SMTP mock during `TASK-07` dev; requires real transactional email API (Resend/Postmark/SES) + Google Cloud OAuth Client IDs before staging (`M2`). |
| **6. Non-Blocking Placeholder Fixtures (`TASK-08`, `TASK-14`, `TASK-15`)** | Engineering | `TASK-08` | Synthetic/open-test JSON fixtures only for dev scaffolding; real production texts/audio remain strictly gated by `DEC-001` & `DEC-002`. |

---

## 3. Overall Development Readiness Verdict
- **Phase 11 (`TASK-01` through `TASK-05`) Engineering Readiness:** **GREEN (Ready to Scaffold)** once you confirm `DEC-007` and instruct Phase 11 start.
- **Critical Guardrail:** Do not copy placeholder visual tropes from the two preview PNGs (`Preview-1`, `Preview-2`), and follow the updated borderless, shadowless, pill-shaped `design-tokens.json` (`v1.1.0`) exclusively.
