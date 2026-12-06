# NIYYAHRA — REST API Design

**Document ID:** `ARCH-008`  
**Base URL:** `/api/v1` | **Format:** JSON (`application/json`) | **Validation:** `@niyyahra/validation` (Zod)

---

## 1. Conventions & Error Envelope
- **Versioning:** URI prefix `/api/v1`.
- **Standard Error Contract:**
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid sync payload.",
    "details": [{ "path": "mutations[0].dateIso", "message": "Expected YYYY-MM-DD" }],
    "requestId": "req_01J..."
  }
}
```
- **Idempotency:** `POST /api/v1/sync/push` requires client-generated UUIDs (`entityId` / `eventId`) so retrying a timed-out batch is 100% idempotent.

---

## 2. Core Endpoints Inventory

### Auth & Account (`AuthModule`)
| Method & Path | Auth | Purpose |
| :--- | :--- | :--- |
| `POST /api/v1/auth/email/request-otp` | Public (Rate-limited) | Sends 6-digit OTP to email (`10m` TTL). |
| `POST /api/v1/auth/email/verify` | Public | Verifies OTP; returns Access JWT + Refresh token (cookie on Web, body on Mobile). |
| `POST /api/v1/auth/google/start` | Public | Issues single-use PKCE state & Google authorization URL (requires `GOOGLE_CLIENT_ID`). |
| `POST /api/v1/auth/google` | Public | Exchanges Google PKCE authorization code or ID token for session. |
| `POST /api/v1/auth/refresh` | Refresh Token | Rotates refresh token and issues fresh 15m Access JWT. |
| `POST /api/v1/auth/logout` | Bearer JWT | Revokes current refresh token family. |
| `GET /api/v1/auth/me` | Bearer JWT | Returns authenticated user profile & active device sessions. |
| `DELETE /api/v1/account` | Bearer JWT (Recent auth) | Initiates user account soft-delete + immediate token revocation (`SCR-36`). |

### Synchronization (`SyncModule`)
| Method & Path | Auth | Purpose |
| :--- | :--- | :--- |
| `GET /api/v1/sync/pull?cursor=0&limit=500` | Bearer JWT | Returns paginated deltas with `server_seq > cursor` and `nextCursor`. |
| `POST /api/v1/sync/push` | Bearer JWT | Applies batched client outbox mutations atomically/per-item and returns `server_seq` + resolved conflicts. |
| `GET /api/v1/account/export` | Bearer JWT | Returns complete portable JSON export matching local export format (`SCR-35`). |

### Example `POST /api/v1/sync/push` Request & Response
```json
// Request
{
  "deviceId": "dev_android_9f2a",
  "mutations": [
    {
      "mutationId": "mut_7712",
      "entityType": "qaza_event",
      "entityId": "evt_1192",
      "operation": "APPEND",
      "payload": { "prayer": "fajr", "delta": -1, "occurredAt": "2026-12-06T05:45:00Z" },
      "clientUpdatedAt": "2026-12-06T05:45:00Z"
    }
  ]
}

// Response (200 OK)
{
  "applied": [{ "mutationId": "mut_7712", "serverSeq": 4821, "status": "APPLIED" }],
  "rejected": [],
  "latestServerSeq": 4821
}
```

### Public Content & Utilities (`ContentModule`)
| Method & Path | Auth | Purpose |
| :--- | :--- | :--- |
| `GET /api/v1/content/manifest` | Public (Cacheable) | Returns latest published & licensed pack versions, bundle URLs, and SHA-256 checksums. |
| `GET /api/v1/content/bundles/:slug/:version` | Public (Immutable) | Serves published content pack bundle (`Cache-Control: immutable`). |
| `GET /api/v1/content/items?domain=&locale=&page=1&limit=20` | Public | Paginated & filtered items from published, licensed packs. |
| `GET /api/v1/content/tafsir/:surahId/:ayahNumber?edition=` | Public | On-demand attributed Tafsir lookup from published Tafsir packs. |
| `GET /api/v1/utilities/metal-rates?currency=BDT` | Public (Deferred `DEC-006`) | Deferred until live metal-price provider API key is selected (`SCR-31` uses manual entry in v1.0). |

### Internal Admin CMS (`/api/v1/admin/*`)
| Method & Path | Role Required | Purpose |
| :--- | :--- | :--- |
| `POST /api/v1/admin/auth/login` | Public (CMS Staff) | Authenticates isolated `cms_users` staff and issues `aud: niyyahra-admin` JWT. |
| `GET /api/v1/admin/packs` | `CONTENT_EDITOR`, `SCHOLAR_REVIEWER`, `ADMIN` | Lists CMS packs filtered by `status`, `domain`, `locale`. |
| `POST /api/v1/admin/packs` | `CONTENT_EDITOR`, `ADMIN` | Create/import draft translation, Dua, Hadith, Tafsir, or Dhikr pack. |
| `PATCH /api/v1/admin/packs/:id` | `CONTENT_EDITOR`, `ADMIN` | Update `DRAFT` pack prior to review submission. |
| `POST /api/v1/admin/packs/:id/submit-review` | `CONTENT_EDITOR`, `ADMIN` | Runs Zod/citation/license validation -> moves to `SCHOLAR_REVIEW`. |
| `POST /api/v1/admin/packs/:id/approve` | `SCHOLAR_REVIEWER` | Approves or requests changes (enforces `creator != reviewer`), writes `cms_audit_logs`. |
| `POST /api/v1/admin/packs/:id/publish` | `ADMIN` | Computes SHA-256 bundle metadata and publishes (with optional `scheduledPublishAt`). |
| `GET /api/v1/admin/packs/:id/audit` | `CONTENT_EDITOR`, `SCHOLAR_REVIEWER`, `ADMIN` | Inspect immutable workflow audit trail for a pack. |
