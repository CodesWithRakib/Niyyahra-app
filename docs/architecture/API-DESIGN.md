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
| `POST /api/v1/auth/google` | Public | Exchanges Google ID token / PKCE code for session. |
| `POST /api/v1/auth/refresh` | Refresh Token | Rotates refresh token and issues fresh 15m Access JWT. |
| `POST /api/v1/auth/logout` | Bearer JWT | Revokes current refresh token family. |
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
| `GET /api/v1/content/manifest` | Public (Cacheable) | Returns latest published pack versions, CDN URLs, and SHA-256 checksums. |
| `GET /api/v1/content/tafsir/:surahId/:ayahNumber?edition=ibn-kathir-en` | Public | On-demand Tafsir fetch for `SCR-16` when not downloaded offline. |
| `GET /api/v1/utilities/metal-rates?currency=BDT` | Public (Cached) | Optional cached gold/silver per-gram reference rates (`DEC-006`) for `SCR-31`. |

### Internal Admin CMS (`/api/v1/admin/*`)
| Method & Path | Role Required | Purpose |
| :--- | :--- | :--- |
| `POST /api/v1/admin/packs` | `CONTENT_EDITOR` | Create/import draft translation, Dua, or Hadith pack. |
| `POST /api/v1/admin/packs/:id/submit-review` | `CONTENT_EDITOR` | Runs technical validation (6,236 Ayahs / citations) -> moves to `SCHOLAR_REVIEW`. |
| `POST /api/v1/admin/packs/:id/approve` | `SCHOLAR_REVIEWER` | Records scholarly sign-off in `cms_audit_logs`. |
| `POST /api/v1/admin/packs/:id/publish` | `ADMIN` | Generates signed JSON/SQLite bundle on CDN and updates live manifest. |
