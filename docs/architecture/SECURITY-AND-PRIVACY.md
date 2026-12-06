# NIYYAHRA — Security & Privacy Architecture

**Document ID:** `ARCH-014`  
**Related:** [AUTHENTICATION-AND-AUTHORIZATION.md](./AUTHENTICATION-AND-AUTHORIZATION.md), [SECURITY-CHECKLIST.md](../quality/SECURITY-CHECKLIST.md)

---

## 1. Worship-Data Privacy Threat Model
NIYYAHRA handles deeply personal spiritual and lifestyle data (prayer consistency, missed prayers/Qaza, exempt periods, personal Quran reflections, Zakat asset figures, and city/location).

| Threat / Risk | Mitigation Control |
| :--- | :--- |
| **Sensitive Worship Data Leakage in Logs/Analytics** | Strict allowlist telemetry schema (`OBSERVABILITY.md`); personal notes, Zakat amounts, Qaza counts, prayer statuses (`Exempt`/`Missed`), and raw GPS coordinates are **never** emitted to analytics, Sentry crash breadcrumbs, or server access logs. |
| **Location Tracking / Surveillance** | Coordinates used purely on-device for astronomical prayer math and Qibla bearing; manual city selection requires zero OS permissions; never requests Android `ACCESS_BACKGROUND_LOCATION`. |
| **Token Theft on Device** | Refresh tokens stored exclusively in hardware-backed `expo-secure-store` (Android Keystore) on mobile and `HttpOnly; Secure; SameSite=Lax` cookies on Web; 15m JWT access lifetime + refresh rotation reuse detection. |
| **API Abuse / OTP Brute Force** | Per-IP + per-email rate limiting on `/auth/email/request-otp` and `/auth/email/verify` (max 5 attempts per OTP); strict Zod payload size limits on `/sync/push`. |
| **CMS Content Tampering** | Isolated `cms_users` table, mandatory MFA for reviewers/admins, immutable audit logs (`cms_audit_logs`), and client-side SHA-256 verification on downloaded content bundles. |
| **Account Deletion Compliance** | `DELETE /api/v1/account` in `SCR-36` immediately revokes all refresh tokens, soft-deletes user record, and purges all synced personal rows within 30 days. |

## 2. Transport & Storage Security
- **In Transit:** TLS 1.2+ enforced everywhere; HSTS (`max-age=31536000; includeSubDomains`), strict CSP headers on Next.js Web (`script-src 'self'`, `object-src 'none'`).
- **At Rest:** PostgreSQL managed encryption-at-rest + parameterized Drizzle queries (zero raw SQL string interpolation); optional future E2EE note-locking architecture compatible with `quran_notes` / `zakat_snapshots` schemas without schema breaks.
