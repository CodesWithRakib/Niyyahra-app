# NIYYAHRA — Synchronization & Conflict Resolution Strategy

**Document ID:** `ARCH-011`  
**Related:** [DATABASE-DESIGN.md](./DATABASE-DESIGN.md), [API-DESIGN.md](./API-DESIGN.md)

---

## 1. Sync Lifecycle

```mermaid
sequenceDiagram
    participant UI as Client UI
    participant DB as Local DB + Outbox
    participant API as NestJS SyncModule
    participant PG as PostgreSQL

    UI->>DB: Mutate bookmark / prayer log / Qaza (-1)
    DB-->>UI: Commit immediately (< 15ms)
    Note over DB: Row appended to sync_outbox
    DB->>API: POST /sync/push (batched mutations)
    API->>PG: Idempotent transaction + assign monotonic server_seq
    PG-->>API: Applied results + latestServerSeq
    API-->>DB: Clear applied outbox items
    DB->>API: GET /sync/pull?cursor=last_pull_seq
    API->>PG: Fetch deltas where server_seq > cursor
    PG-->>API: Delta rows + nextCursor
    API-->>DB: Merge deltas locally + update last_pull_seq
```

---

## 2. Deterministic Conflict Resolution Matrix (Per Entity Type)

| Entity | Conflict Scenario | Resolution Strategy | Rationale |
| :--- | :--- | :--- | :--- |
| **Qaza Ledger (`qaza_events`)** | Phone completes `-1 Fajr` offline; Web completes `-1 Fajr` offline. | **Append-Only Event Log (Additive Commutative)** | Never uses LWW count! Both `-1` events carry unique UUIDs and apply additively (`total - 2`). |
| **Quran Reading Progress (`quran_surah_progress`)** | Phone reads Ayahs `1–15`; Web reads Ayahs `16–30`. | **Interval Set Union Merge** | Merges Ayah read intervals (`[1,15] U [16,30] = [1,30]`)—reading progress is never lost! |
| **Prayer Logs (`prayer_logs`) & Amal Logs (`amal_logs`)** | Same prayer/date edited on two devices. | **Last-Write-Wins (LWW) by `updated_at`** (server-clamped timestamp tolerance) | Single discrete daily state (`On Time` vs `Late`). |
| **Bookmarks & Favorites** | Bookmarked on Phone, deleted on Web. | **LWW with Soft-Delete Tombstone (`deleted_at`)** | Tombstones propagate deletes cleanly across devices (purged after 90 days). |
| **Quran Personal Notes (`quran_notes`)** | Same Ayah note edited offline on both devices (`updated_at` differs). | **LWW by `updated_at` + Conflict Copy Preservation** | If server detects two distinct non-empty edits on the same Ayah within a divergent offline window, appends a cleanly marked `"Conflicting offline revision (Dec 6)"` separator inside the note body rather than silently erasing a user's handwritten spiritual reflection! |
| **Guest -> First Sign-In Merge** | User used Guest mode for 3 months on Phone, then signs into an account that also had Web bookmarks. | **Non-Destructive Initial Merge** | Pushes all local Guest rows with new UUIDs (`qaza_events`, `bookmarks`, `notes`, `routines`), merges `quran_surah_progress` intervals, then pulls remote state. |

---

## 3. Concurrency, Idempotency & Sync Triggers
- **Atomic Per-User Serialization:** `POST /api/v1/sync/push` executes inside a single PostgreSQL transaction holding `pg_advisory_xact_lock(hashtext(userId))` so concurrent multi-device syncs from the same user never race on first-insert merges (`quran_surah_progress` / `quran_notes`), while maintaining zero cross-user blocking.
- **Note Conflict Trigger:** Conflict-copy preservation triggers when an active note exists for `(userId, surahId, ayahNumber)` with distinct text and either a divergent `entityId` or an older `incoming.updatedAt < existing.updatedAt`. Sequential edits to the canonical pulled `entityId` update cleanly without duplicating text.
- **Triggers & Backoff:** App foreground resume (debounced `>= 60s`), `5s` after local mutation, manual `Sync Now` (`SCR-35`), exponential backoff (`5s -> 15s -> 45s -> 2m -> 5m` cap) with jitter.
