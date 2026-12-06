# NIYYAHRA — Performance & Scalability Strategy

**Document ID:** `ARCH-015`  
**Related:** [NON-FUNCTIONAL-REQUIREMENTS.md](../product/NON-FUNCTIONAL-REQUIREMENTS.md)

---

## 1. Client Performance Budgets
- **Android Cold Start (`SCR-01` -> `SCR-06`):** `<= 2.0s` on mid-range Snapdragon 6-series devices. Achieved via pre-built SQLite seed DB copy, minimal initial JS bundle, and zero blocking network calls on boot.
- **Quran Reader (`SCR-15`) Scroll:** `>= 55 FPS` across 286-Ayah Surahs via `@shopify/flash-list` (Mobile) and windowed/chunked virtual rendering (Web).
- **Local Search (`SCR-14`, `SCR-24`, `SCR-26`):** `<= 150ms` via SQLite FTS5 prefix indexes (`Mobile`) and normalized IndexedDB token index (`Web`).
- **Web Bundle & Vitals:** LCP `<= 2.0s`, CLS `<= 0.05`, Admin CMS routes completely excluded from user JS chunks.

## 2. Backend & CDN Scalability Path
1. **CDN Offloading:** 95%+ of heavy read traffic (audio streams, Quran/Dua/Hadith packs, Next.js static assets) hits CDN Edge—never touching NestJS or PostgreSQL!
2. **Stateless API Scaling:** NestJS instances are stateless (`JWT` + PostgreSQL); horizontal scaling behind a load balancer requires zero sticky sessions.
3. **Sync Pagination & Batching:** `GET /sync/pull` paginates at `500` rows per cursor step; `POST /sync/push` caps batches at `100` mutations per request with composite indexes `(user_id, server_seq)` on all synced tables.
4. **Connection Pooling:** PostgreSQL runs behind `PgBouncer` (transaction pooling) or managed pool when concurrent sync users grow.
