# NIYYAHRA — Offline-First Strategy

**Document ID:** `ARCH-010`  
**Related:** [SYNCHRONIZATION-STRATEGY.md](./SYNCHRONIZATION-STRATEGY.md), [DATABASE-DESIGN.md](./DATABASE-DESIGN.md)

---

## 1. Offline-First Design Principle
Every core daily feature reads from and writes to the **local device database first**. Network requests are strictly asynchronous background enhancements (syncing backups, checking manifest updates, streaming undownloaded audio, or fetching optional Tafsir).

## 2. Offline Availability Matrix

| Feature / Screen | Android (v1.0) | Web (PWA / Browser) | Mechanism |
| :--- | :--- | :--- | :--- |
| Prayer Times & Hijri Calendar (`SCR-09`, `SCR-28`) | **100% Offline** | **100% Offline** | Pure deterministic TS math in `@niyyahra/domain` + bundled city gazetteer |
| Qibla Compass (`SCR-12`) | **100% Offline** | **Static Bearing Offline** | Device magnetometer (Android) / spherical azimuth math (Web) |
| Prayer Tracker, Qaza, Amal, Tasbih (`SCR-10..11`, `20..23`) | **100% Offline** | **100% Offline** | Local SQLite (Android) / IndexedDB (Web) + `sync_outbox` |
| Quran Reader (`SCR-15`) & Core Translation | **100% Offline** | **Offline after first load / pack cache** | Pre-bundled seed SQLite (Android) / IndexedDB + Service Worker (Web) |
| Dua & Hadith Libraries (`SCR-24..27`) | **100% Offline** | **Offline after pack cache** | Bundled starter corpus + versioned JSON packs |
| Quran Audio (`SCR-17`) | **Offline for downloaded Surahs** | **Stream / Cached Surahs** | `expo-file-system` verified MP3 storage (Android) / Cache API (Web) |
| Tafsir (`SCR-16`) | **Offline if pack downloaded** | **Offline if cached** | On-demand fetch + optional offline pack |
| Zakat Calculator (`SCR-31`) | **100% Offline** | **100% Offline** | Local integer math + manual metal rate input |
| Cloud Sync & Account Deletion (`SCR-35`, `SCR-36`) | **Online Required** | **Online Required** | Queued gracefully offline; clear status banner |

## 3. Graceful Degradation Rules
- Never show blocking full-screen `"No Internet Connection"` error walls anywhere in the app!
- Only display concise contextual inline notes where network is genuinely needed (e.g., undownloaded Tafsir, streaming uncached reciter audio, or clicking `Sync Now`).
