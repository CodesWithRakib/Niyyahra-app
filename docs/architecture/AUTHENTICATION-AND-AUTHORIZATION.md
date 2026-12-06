# NIYYAHRA — Authentication & Authorization Architecture

**Document ID:** `ARCH-009`  
**Related:** [SECURITY-AND-PRIVACY.md](./SECURITY-AND-PRIVACY.md), [SCR-35 Backup & Sync](../design/screens/35-backup-sync.md)

---

## 1. End-User Authentication Flows (Opt-In Only)
1. **Passwordless Email OTP:** User enters email -> API sends 6-digit random OTP (`crypto.randomInt(100_000, 1_000_000)`, hashed with per-challenge random 16-byte salt + `scryptSync`, verified with `timingSafeEqual`, max 5 verification attempts, 10-minute expiry, per-email rate limit). In local development/test, `MailerService` delivers via local Mailpit SMTP (`SMTP_HOST=localhost`, `SMTP_PORT=1025`, UI on `http://localhost:8025`).
2. **Google OAuth 2.0 (PKCE):** `POST /api/v1/auth/google/start` validates `redirectUri` allowlist and stores single-use S256 `codeChallenge` + SHA-256 `stateHash` in `oauth_pkce_states`. `POST /api/v1/auth/google` verifies PKCE verifier, exchanges authorization code (or accepts mobile ID token), verifies JWKS signature + `iss`/`aud`/`email_verified` via `jose`, and links verified emails safely. Requires `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_REDIRECT_URI` in `.env` (returns `503 GOOGLE_OAUTH_NOT_CONFIGURED` if unset).

## 2. Token Lifecycle & Platform Storage

| Artifact | Lifetime | Mobile Storage | Web Storage |
| :--- | :--- | :--- | :--- |
| Access JWT (`RS256` / `HS256`) | `15 minutes` | In-memory Zustand/React state (refreshed transparently) | In-memory or short-lived `HttpOnly` cookie |
| Refresh Token (Opaque `32-byte` random) | `30 days` (rolling on rotation) | `expo-secure-store` (Android Keystore encrypted) | `HttpOnly; Secure; SameSite=Lax` cookie (`Path=/api/v1/auth`) |

### Refresh Token Reuse Detection
Every refresh rotates the token and marks the previous token `used`. If a stolen/replayed refresh token is ever presented twice, the backend immediately **revokes the entire token family** for that device session and returns `401 SESSION_REVOKED`, prompting clean re-authentication in `SCR-35` without locking local offline features.

## 3. Authorization & Multi-Tenant Isolation
- **End Users (`ROLE_USER`):** Every `/sync/*` and `/account/*` query includes `WHERE user_id = req.user.sub` derived strictly from the verified JWT—zero IDOR exposure.
- **Admin CMS Staff (`cms_users` isolated table):** Completely separate authentication realm, separate JWT audience (`aud: "niyyahra-admin"`), mandatory MFA (TOTP) for `ADMIN` and `SCHOLAR_REVIEWER` roles, and enforced separation of duties (`CONTENT_EDITOR` cannot approve their own submission to `PUBLISHED`).
