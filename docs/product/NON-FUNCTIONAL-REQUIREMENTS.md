# NIYYAHRA — Non-Functional Requirements

**Document ID:** `PROD-007`  
**Related:** [PERFORMANCE-AND-SCALABILITY.md](../architecture/PERFORMANCE-AND-SCALABILITY.md), [SECURITY-AND-PRIVACY.md](../architecture/SECURITY-AND-PRIVACY.md)

---

## 1. Performance & Responsiveness
- **NFR-PERF-01 (Cold Start):** Android cold launch (`SCR-01` -> `SCR-06`) shall render interactive Home Dashboard within `<= 2.0s` on mid-range devices (e.g., Snapdragon 6-series / 4GB RAM) using local SQLite hydration.
- **NFR-PERF-02 (Web Core Web Vitals):** Next.js Web app shall target LCP `<= 2.0s`, INP `<= 150ms`, and CLS `<= 0.05` across desktop and mobile viewports.
- **NFR-PERF-03 (Quran Reader Scroll):** Scrolling long Surahs (e.g., Al-Baqarah, 286 Ayahs) on Android and Web shall maintain `>= 55 FPS` via virtualized lists (`FlashList` on RN, virtualized/paginated Ayah chunks on Web).
- **NFR-PERF-04 (Search Latency):** Offline local search across Surahs, Duas, and cached Hadith shall return initial results in `<= 150ms` via SQLite FTS5 indexing.

## 2. Offline-First & Reliability
- **NFR-OFF-01:** 100% of core daily worship workflows (Prayer Times, Prayer Tracker, Qaza Tracker, Qibla Compass on Android, Tasbih, Daily Amal, downloaded Quran/Dua/Hadith) shall work with zero network access for at least 90 consecutive days once initialized.
- **NFR-OFF-02:** Local mutations shall be durably committed to SQLite before UI confirmation, ensuring zero data loss on sudden app termination or network drop.
- **NFR-OFF-03:** Sync failures shall never block UI interactions and shall retry with exponential backoff + jitter.

## 3. Security & Worship-Data Privacy
- **NFR-SEC-01:** All network traffic shall enforce HTTPS/TLS 1.2+ with strict HSTS on Web.
- **NFR-SEC-02:** Access tokens on mobile shall be stored in OS-backed secure storage (`expo-secure-store` / Android Keystore), never plain `AsyncStorage`; Web auth sessions shall use `HttpOnly`, `Secure`, `SameSite=Lax` cookies.
- **NFR-SEC-03:** Sensitive personal logs (Prayer Logs, Qaza Ledger, Personal Notes, Zakat Snapshots) shall never appear in analytics events, crash logs, or third-party SDKs.
- **NFR-SEC-04:** User account deletion (`SCR-36`) shall purge cloud user records within 30 days (immediate soft-delete + access revocation, hard purge in scheduled job) and immediately wipe local cloud tokens.

## 4. Accessibility & Multilingual Integrity
- **NFR-A11Y-01:** All interactive color pairings in Light and Dark themes shall satisfy WCAG 2.1 Level AA (`>= 4.5:1` for normal text, `>= 3.0:1` for large text and UI controls).
- **NFR-A11Y-02:** Minimum touch targets shall be `48x48dp` on Android and `44x44px` on mobile web.
- **NFR-A11Y-03:** Arabic Quran text shall render with proper diacritic (*tashkeel*) positioning without clipping (`line-height >= 1.9` for Arabic display/reader fonts) across all dynamic font scale presets.

## 5. Maintainability & Future iOS Portability
- **NFR-PORT-01:** At least 80% of domain logic (prayer math, Hijri calendar, Zakat math, Khatam pacing, validation schemas, sync engine types) shall reside in platform-agnostic TypeScript packages (`@niyyahra/domain`, `@niyyahra/validation`).
- **NFR-PORT-02:** Mobile UI and hardware bridges (sensors, notifications, audio, SQLite) shall use Expo SDK / clean adapter interfaces so iOS support can be enabled without rewriting screens or domain services.
