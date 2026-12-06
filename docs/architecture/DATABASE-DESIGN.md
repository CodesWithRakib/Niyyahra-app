# NIYYAHRA — Database Design (PostgreSQL & Local SQLite)

**Document ID:** `ARCH-007`  
**ORM:** Drizzle ORM (`postgres` server + `expo-sqlite` local client)

---

## 1. Entity-Relationship Overview (PostgreSQL Cloud Schema)

```mermaid
erDiagram
    users ||--o{ refresh_tokens : owns
    users ||--o{ user_preferences : configures
    users ||--o{ prayer_logs : records
    users ||--o{ qaza_events : appends
    users ||--o{ quran_bookmarks : saves
    users ||--o{ quran_notes : writes
    users ||--o{ quran_surah_progress : tracks
    users ||--o{ routines : builds
    routines ||--o{ routine_items : contains
    users ||--o{ amal_logs : checks
    users ||--o{ khatam_plans : plans
    users ||--o{ ramadan_day_logs : logs
    users ||--o{ zakat_snapshots : saves
    users ||--o{ user_favorites : stars

    content_packs ||--o{ quran_translations : packages
    content_packs ||--o{ dua_items : packages
    content_packs ||--o{ hadith_items : packages
    content_packs ||--o{ dhikr_items : packages
    content_packs ||--o{ tafsir_entries : packages
    reciters ||--o{ audio_tracks : recites
    cms_users ||--o{ cms_audit_logs : records
```

---

## 2. Core User & Sync Tables (PostgreSQL + Local SQLite Parity)

| Table | Primary Key | Key Columns | Sync Rule / Indexes |
| :--- | :--- | :--- | :--- |
| `users` | `uuid` | `email` (unique), `google_sub`, `display_name`, `role` (`USER`), `deleted_at`, `created_at` | Cloud-only identity anchor |
| `refresh_tokens` | `uuid` | `user_id`, `token_hash` (SHA-256), `device_name`, `expires_at`, `revoked_at` | Cloud-only session management |
| `user_preferences` | `user_id` (or `local_default`) | `ui_locale`, `theme_mode`, `city_name`, `lat`, `lon`, `iana_tz`, `calc_method`, `madhhab`, `hijri_offset`, `arabic_font_size`, `updated_at`, `server_seq` | LWW per field/record |
| `prayer_logs` | `uuid` (deterministic or client UUID) | `user_id`, `date_iso` (`YYYY-MM-DD`), `prayer` (`fajr..isha`), `status` (`on_time|late|missed|exempt`), `updated_at`, `deleted_at`, `server_seq` | Unique `(user_id, date_iso, prayer)` |
| `qaza_events` | `uuid` (client idempotency ID!) | `user_id`, `prayer` (`fajr..witr`), `delta` (`+1|-1|+N`), `reason`, `occurred_at`, `server_seq` | **Append-only immutable log** — balances computed via `SUM(delta)` clamped `>= 0`! |
| `quran_bookmarks` | `uuid` | `user_id`, `surah_id`, `ayah_number`, `tag_color`, `created_at`, `updated_at`, `deleted_at`, `server_seq` | Unique active `(user_id, surah_id, ayah_number)` |
| `quran_notes` | `uuid` | `user_id`, `surah_id`, `ayah_number`, `body_text`, `updated_at`, `deleted_at`, `server_seq` | LWW by `updated_at` |
| `quran_surah_progress` | `uuid` | `user_id`, `surah_id`, `read_ranges_json` (`[[1,7]]` intervals), `last_ayah`, `updated_at`, `server_seq` | Interval union merge (`[1,10] U [8,20] = [1,20]`)! |
| `routines` & `routine_items` | `uuid` | `title`, `anchor`, `days_mask`, `is_active`, `item_type`, `ref_id`, `target_count`, `sort_order`, `updated_at`, `deleted_at` | Soft delete tombstones |
| `amal_logs` | `uuid` | `user_id`, `date_iso`, `routine_item_id`, `completed`, `updated_at`, `server_seq` | Unique `(user_id, date_iso, routine_item_id)` |
| `khatam_plans` | `uuid` | `user_id`, `title`, `start_date`, `target_date`, `unit_type`, `start_page`, `status`, `updated_at`, `deleted_at` | LWW |
| `ramadan_day_logs` | `uuid` | `user_id`, `hijri_year`, `day_num`, `fast_status`, `taraweeh`, `charity`, `updated_at` | Unique `(user_id, hijri_year, day_num)` |
| `zakat_snapshots` | `uuid` | `user_id`, `currency`, `nisab_basis`, `metal_rate`, `assets_json`, `liabilities_minor`, `zakat_due_minor`, `hijri_year`, `created_at`, `deleted_at` | Stored as minor integer units (`* 100`) to avoid float drift |
| `user_favorites` | `uuid` | `user_id`, `target_type` (`dua|hadith`), `target_id`, `updated_at`, `deleted_at` | Unique `(user_id, target_type, target_id)` |

---

## 3. Local-Only Client Tables (SQLite Only)
- `sync_outbox`: `id`, `entity_type`, `entity_id`, `operation` (`UPSERT|DELETE|APPEND`), `payload_json`, `created_at`, `retry_count`.
- `sync_state`: `key` (`last_pull_seq`, `last_synced_at`, `content_pack_version`).
- `quran_ayahs`, `surahs`, `quran_ayahs_fts` (FTS5 virtual table), `duas_fts`, `hadith_fts`, `cities_gazetteer`, `audio_downloads`, `tasbih_sessions`, `in_app_notifications`.

---

## 4. Religious Content & CMS Tables + Migrations (PostgreSQL Only)
- **Migrations:** Managed in `apps/api/drizzle/` via `drizzle-kit generate` & `drizzle-kit migrate` (initial baseline `0000_silent_taskmaster.sql` creating `sync_server_seq` + 20 relational tables).
- **Auth Support Tables:** `email_otp_challenges` (scrypt-salted OTP hashes, 5-attempt lock), `oauth_pkce_states` (single-use SHA-256 state + S256 challenge), `sync_applied_mutations` (per-user `mutation_id` idempotency table).
- `content_packs`: `id`, `slug`, `domain` (`quran|tafsir|dua|dhikr|hadith|reflection`), `locale`, `version`, `source_name`, `license_type`, `license_cleared`, `status` (`DRAFT|SCHOLAR_REVIEW|APPROVED|PUBLISHED`), `reviewed_by_cms_user_id`, `published_by_cms_user_id`, `scheduled_publish_at`, `published_at`, `bundle_sha256`, `bundle_size_bytes`.
- `cms_users` & `cms_audit_logs`: Strict separation from end-user `users` table!
