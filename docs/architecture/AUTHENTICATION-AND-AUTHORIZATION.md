# NIYYAHRA — Authentication & Authorization Architecture

**Document ID:** `ARCH-009`  
**Related:** [SECURITY-AND-PRIVACY.md](./SECURITY-AND-PRIVACY.md), [SCR-35 Backup & Sync](../design/screens/35-backup-sync.md)

---

## 1. End-User Authentication Flows (Opt-In Only)
1. **Passwordless Email OTP:** User enters email -> API sends 6-digit random OTP (`crypto.randomInt`, hashed with Argon2id/SHA-256 + salt in DB, max 5 verification attempts, 10-minute expiry). Eliminates weak password reuse!
2. **Google OAuth 2.0 (PKCE):** Native Google Sign-In / Expo AuthSession on Mobile; OAuth PKCE redirect on Web. Verified server-side via Google JWKS token verification.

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
