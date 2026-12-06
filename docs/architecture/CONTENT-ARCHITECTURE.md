# NIYYAHRA — Content Delivery & Admin CMS Architecture

**Document ID:** `ARCH-013`  
**Related:** [CONTENT-STRATEGY.md](../product/CONTENT-STRATEGY.md), [API-DESIGN.md](./API-DESIGN.md)

---

## 1. Content Publishing Pipeline (Admin CMS -> CDN -> Clients)

```mermaid
flowchart LR
    ED["CONTENT_EDITOR\nImports/Edits Draft"] --> VAL["Automated Integrity Check\n(6236 Ayahs, Citations, UTF-8/NFC)"]
    VAL --> REV["SCHOLAR_REVIEWER\nVerifies Text & Citations"]
    REV --> PUB["ADMIN\nPublishes Immutable Bundle"]
    PUB --> R2["Object Storage / CDN\n(quran-bn-v2.json.gz + manifest.json)"]
    R2 --> CLIENTS["Android & Web Clients\nVerify SHA-256 -> Load into Local DB"]
```

## 2. Immutable Bundle Versioning & Client Caching
- **Pre-Bundled App Seed:** Android ships with baseline verified Quran Arabic + core `en`/`bn` translation + starter Duas/Hadith inside `niyyahra-seed.db`.
- **Delta Pack Updates:** When the Admin CMS publishes a new pack version (e.g., `bn-translation-v1.0.2` fixing a typo, or a new curated Hadith collection), `GET /api/v1/content/manifest` returns updated pack URLs + `sha256` checksums.
- **Checksum Verification:** Clients download new packs in the background, verify `SHA-256` before swapping into local SQLite inside a transaction, and keep previous data intact if download/hash fails.

## 3. Quran Audio Delivery (`SCR-17`)
- Audio files stored per Surah (`001.mp3` .. `114.mp3` per reciter) on Object Storage behind CDN with `Cache-Control: public, max-age=31536000, immutable` and HTTP `Range` request support for instant seeking while streaming.
- Android offline download manager tracks partial/completed downloads in `audio_downloads` table and validates file size + checksum before marking `"Available Offline"`.
