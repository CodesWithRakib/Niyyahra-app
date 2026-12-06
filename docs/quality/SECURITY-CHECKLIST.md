# NIYYAHRA — Security & Privacy Verification Checklist

**Document ID:** `QA-005`  
**Related:** [SECURITY-AND-PRIVACY.md](../architecture/SECURITY-AND-PRIVACY.md), [AUTHENTICATION-AND-AUTHORIZATION.md](../architecture/AUTHENTICATION-AND-AUTHORIZATION.md)

---

- [ ] **Worship Data Zero-Leak Audit:** Verified analytics events and Sentry `beforeSend` hooks strip prayer statuses, Qaza counts, Ayah notes, Zakat amounts, and raw GPS coordinates.
- [ ] **Token Storage:** Verified Mobile refresh tokens reside exclusively in `expo-secure-store` (not `AsyncStorage`) and Web tokens use `HttpOnly; Secure; SameSite=Lax` cookies.
- [ ] **Session Security:** Verified refresh token rotation revokes token family on replay; OTP verification locks out after 5 failed attempts and expires after 10 minutes.
- [ ] **IDOR & RBAC:** Automated integration tests prove User A cannot pull/push/export User B's sync records, and `CONTENT_EDITOR` cannot self-publish CMS packs.
- [ ] **Android Permissions Minimalism:** Verified `AndroidManifest.xml` contains **zero** `ACCESS_BACKGROUND_LOCATION`, `READ_CONTACTS`, `CAMERA`, or ad-ID (`AD_ID`) permissions.
- [ ] **Transport & Headers:** HTTPS/TLS enforced; Next.js sets strict `CSP`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`.
- [ ] **Account Deletion:** Verified `DELETE /api/v1/account` in `SCR-36` revokes all tokens immediately and schedules complete cloud data purge.
- [ ] **Content Integrity:** Verified client bundle downloader checks `SHA-256` before writing downloaded CMS packs to local DB.
