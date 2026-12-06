# NIYYAHRA — Observability & Diagnostics

**Document ID:** `ARCH-016`  
**Related:** [SECURITY-AND-PRIVACY.md](./SECURITY-AND-PRIVACY.md), [SCR-36 Privacy & About](../design/screens/36-privacy-about.md)

---

## 1. Privacy-Safe Telemetry Contract
- **No Ad Trackers, No Session Replay:** Tools like FullStory, Meta Pixel, or ad-attribution SDKs are permanently forbidden.
- **User Opt-Out (`SCR-36`):** Disabling `"Anonymous Diagnostics"` immediately stops optional client crash/performance reporting while preserving 100% app functionality.

## 2. Backend Observability (`apps/api`)
- **Structured JSON Logging (`pino`):** Every request carries an `x-request-id` correlation ID, route, HTTP status, latency `ms`, and sanitized error code. **Explicit Pino redaction** strips `authorization`, `cookie`, `email`, `otp`, and request `payload` bodies from logs.
- **Metrics & Alerts:**
  - HTTP `5xx` rate (`alert if > 1% over 5m`).
  - `/sync/push` and `/sync/pull` p95 latency (`alert if > 500ms`).
  - PostgreSQL connection saturation & disk threshold (`> 80%`).
  - Auth OTP delivery failure rate.
- **Health Probes:** `/health/live` (process up) and `/health/ready` (PostgreSQL `SELECT 1` + object storage connectivity).

## 3. Client Crash & Error Monitoring
- Lightweight error reporting (e.g., Sentry with `beforeSend` scrubber) strips all user notes, location lat/lon, Zakat fields, and device identifiers beyond OS version + app build + sanitized screen route (`SCR-01`..`SCR-36`).
- Offline-safe crash queue uploads only if diagnostics toggle is enabled and device is online.
