# NIYYAHRA — Backend Architecture (Modular Monolith)

**Document ID:** `ARCH-006`  
**Stack:** NestJS + TypeScript + Drizzle ORM + PostgreSQL 18 + Zod (`nestjs-zod`)

---

## 1. Module Boundaries (`apps/api/src/modules/`)

```mermaid
flowchart LR
    REQ["HTTP Request (/api/v1/*)"] --> GUARDS["Global Rate Limit + JWT/RBAC Guards + ZodValidationPipe"]
    GUARDS --> AUTH["AuthModule\n(Email OTP, Google OAuth, Refresh Rotation, Account Deletion)"]
    GUARDS --> SYNC["SyncModule\n(Delta Pull/Push, Idempotency, Conflict Merge)"]
    GUARDS --> CONTENT["ContentModule\n(Public Manifests, Tafsir, Search Fallback, Metal Rates Proxy)"]
    GUARDS --> CMS["CmsModule\n(Admin RBAC, Draft->Review->Publish Pipeline, CDN Bundle Builder)"]
    GUARDS --> HEALTH["HealthModule\n(/health/live, /health/ready)"]

    AUTH & SYNC & CONTENT & CMS --> DB[("PostgreSQL 18 (Drizzle)")]
    CMS --> OBJ["Object Storage (S3/R2)"]
```

### Module Responsibilities & Rules
1. **`AuthModule`:** Issues short-lived JWTs (`15m`) + opaque rotating refresh tokens (`30d`, SHA-256 hashed in DB). Handles `DELETE /api/v1/account` soft-delete + immediate token revocation + scheduled hard-purge job.
2. **`SyncModule`:** Accepts batched outbox mutations (`POST /api/v1/sync/push`) and returns incremental server deltas since `cursor` (`GET /api/v1/sync/pull`). Strictly scoped by `req.user.id` from verified JWT—never trusts client-supplied `userId` in payload!
3. **`ContentModule`:** Serves published immutable content manifests (`GET /api/v1/content/manifest`), downloadable content packs/Tafsir endpoints, and cached optional Zakat metal reference rates. **Reads only `status = 'PUBLISHED'` records.**
4. **`CmsModule`:** Internal-only controllers (`/api/v1/admin/*`) guarded by `RolesGuard(['ADMIN', 'SCHOLAR_REVIEWER', 'CONTENT_EDITOR'])`. Enforces workflow transitions (an editor cannot self-approve `SCHOLARLY_REVIEW -> PUBLISHED` unless dual-role explicitly authorized, and every state change writes to `cms_audit_logs`).
5. **`HealthModule`:** Exposes unauthenticated liveness (`/health/live`) and DB-checked readiness (`/health/ready`) endpoints.

## 2. Clean Learning-Friendly Layering Inside Each Module
Each module follows a predictable 3-layer structure:
- `*.controller.ts` — HTTP routing, `@UseGuards()`, Zod DTO validation, clean HTTP status codes.
- `*.service.ts` — Business rules, transactions (`db.transaction(...)`), conflict logic.
- `*.repository.ts` (optional where queries grow complex) — Drizzle SQL queries isolated cleanly from HTTP concerns.
