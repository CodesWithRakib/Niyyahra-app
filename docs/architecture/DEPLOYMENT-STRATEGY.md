# NIYYAHRA — Deployment & Release Strategy

**Document ID:** `ARCH-017`  
**Related:** [MONOREPO-STRUCTURE.md](./MONOREPO-STRUCTURE.md), [RELEASE-CHECKLIST.md](../quality/RELEASE-CHECKLIST.md)

---

## 1. Environments

| Environment | Purpose | Web URL Pattern | API / DB Isolation |
| :--- | :--- | :--- | :--- |
| **Local Dev** | Developer machine (`pnpm dev`) | `localhost:3000` / Expo Dev Client | Local Docker PostgreSQL 18 + local MinIO/mock storage |
| **Staging** | Pre-release QA, Scholar CMS preview, E2E | `staging.niyyahra.app` | Isolated staging Postgres + staging R2 bucket |
| **Production** | Live Android, Web & Admin CMS | `niyyahra.app` (+ `admin.niyyahra.app` or protected `/admin`) | Managed PostgreSQL 18 (automated daily backups + PITR), Multi-region CDN |

## 2. Platform Deployment Pipelines (GitHub Actions + Turborepo)
1. **CI Verification (Every PR):** `pnpm turbo lint typecheck test build` + Zod schema & Drizzle migration check.
2. **Backend API (`apps/api`):** Containerized Docker image deployed to managed container platform (Fly.io / Cloud Run / AWS ECS / Railway) with zero-downtime rolling health-checked rollout (`/health/ready`).
3. **Database Migrations (`drizzle-kit`):** Forward-only backward-compatible schema migrations executed automatically before new API containers receive traffic (expand-then-contract pattern so older mobile clients during gradual rollout never break!).
4. **Web & Admin CMS (`apps/web`):** Deployed via Vercel or containerized Next.js Node server behind Cloudflare CDN.
5. **Android App (`apps/mobile`):** Built via **Expo EAS Build** (`Android App Bundle .aab`), tested on internal & closed Play Console tracks -> staged production rollout (`10% -> 25% -> 50% -> 100%`), with Play Store Data Safety & In-App Account Deletion (`SCR-36`) verified.
6. **Future iOS (`v2.0`):** Uses exact same EAS Build pipeline (`eas build --platform ios`) once Apple Developer account & iOS QA pass are scheduled.
