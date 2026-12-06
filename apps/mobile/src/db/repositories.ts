import {
  type LocalBackupExport,
  LocalBackupExportSchema,
  type SyncMutation,
  SyncMutationSchema,
  type UserPreferences,
  UserPreferencesSchema,
} from "@niyyahra/validation";
import type { SqliteExecutor } from "./executor";

const DEFAULT_PREFS_ID = "local_default";

export interface OutboxRecord {
  readonly id: string;
  readonly entityType: SyncMutation["entityType"];
  readonly entityId: string;
  readonly operation: SyncMutation["operation"];
  readonly payload: Record<string, unknown>;
  readonly clientUpdatedAt: string;
  readonly retryCount: number;
}

export interface SearchFixtureItem {
  readonly itemId: string;
  readonly domain: string;
  readonly locale: string;
  readonly title: string;
  readonly body: string;
  readonly referenceText: string;
}

export class MobilePreferencesRepository {
  constructor(private readonly db: SqliteExecutor) {}

  async getPreferences(): Promise<UserPreferences> {
    const row = await this.db.getFirst<{ payload_json: string }>(
      "SELECT payload_json FROM user_preferences WHERE id = ?",
      [DEFAULT_PREFS_ID]
    );

    if (!row) {
      return UserPreferencesSchema.parse({
        updatedAt: new Date().toISOString(),
      });
    }

    return UserPreferencesSchema.parse(JSON.parse(row.payload_json) as unknown);
  }

  async savePreferences(
    patch: Partial<Omit<UserPreferences, "updatedAt">>
  ): Promise<UserPreferences> {
    const current = await this.getPreferences();
    const next = UserPreferencesSchema.parse({
      ...current,
      ...patch,
      updatedAt: new Date().toISOString(),
    });

    await this.db.run(
      `INSERT INTO user_preferences (id, payload_json, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         payload_json = excluded.payload_json,
         updated_at = excluded.updated_at`,
      [DEFAULT_PREFS_ID, JSON.stringify(next), next.updatedAt]
    );

    return next;
  }
}

export class MobileSyncRepository {
  constructor(private readonly db: SqliteExecutor) {}

  async enqueueMutation(mutation: SyncMutation): Promise<void> {
    const valid = SyncMutationSchema.parse(mutation);
    await this.db.run(
      `INSERT OR REPLACE INTO sync_outbox
       (id, entity_type, entity_id, operation, payload_json, client_updated_at, created_at, retry_count)
       VALUES (?, ?, ?, ?, ?, ?, ?, 0)`,
      [
        valid.mutationId,
        valid.entityType,
        valid.entityId,
        valid.operation,
        JSON.stringify(valid.payload),
        valid.clientUpdatedAt,
        new Date().toISOString(),
      ]
    );
  }

  async listPendingMutations(limit = 100): Promise<OutboxRecord[]> {
    const rows = await this.db.getAll<{
      id: string;
      entity_type: string;
      entity_id: string;
      operation: string;
      payload_json: string;
      client_updated_at: string;
      retry_count: number;
    }>("SELECT * FROM sync_outbox ORDER BY created_at ASC LIMIT ?", [limit]);

    return rows.map((r) => ({
      id: r.id,
      entityType: r.entity_type as SyncMutation["entityType"],
      entityId: r.entity_id,
      operation: r.operation as SyncMutation["operation"],
      payload: JSON.parse(r.payload_json) as Record<string, unknown>,
      clientUpdatedAt: r.client_updated_at,
      retryCount: r.retry_count,
    }));
  }

  async markSynced(mutationIds: readonly string[], latestCursor: number): Promise<void> {
    await this.db.withTransaction(async () => {
      for (const id of mutationIds) {
        await this.db.run("DELETE FROM sync_outbox WHERE id = ?", [id]);
      }
      await this.db.run(
        `INSERT INTO sync_state (key, value, updated_at)
         VALUES ('last_pull_seq', ?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
        [String(latestCursor), new Date().toISOString()]
      );
    });
  }

  async getCursor(): Promise<number> {
    const row = await this.db.getFirst<{ value: string }>(
      "SELECT value FROM sync_state WHERE key = 'last_pull_seq'"
    );
    return row ? Number(row.value) : 0;
  }

  async exportLocalBackup(prefsRepo: MobilePreferencesRepository): Promise<LocalBackupExport> {
    const preferences = await prefsRepo.getPreferences();
    return LocalBackupExportSchema.parse({
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      preferences,
      prayerLogs: [],
      qazaEvents: [],
      bookmarks: [],
      notes: [],
      surahProgress: [],
      routines: [],
      amalLogs: [],
      khatamPlans: [],
      ramadanDayLogs: [],
      zakatSnapshots: [],
      favorites: [],
    });
  }
}

export class MobileFtsSearchRepository {
  constructor(private readonly db: SqliteExecutor) {}

  async indexFixtures(items: readonly SearchFixtureItem[]): Promise<void> {
    await this.db.withTransaction(async () => {
      for (const item of items) {
        await this.db.run(
          `INSERT OR REPLACE INTO content_search_items
           (item_id, domain, locale, title, body, reference_text)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [item.itemId, item.domain, item.locale, item.title, item.body, item.referenceText]
        );
        await this.db.run("DELETE FROM content_search_fts WHERE item_id = ?", [item.itemId]);
        await this.db.run(
          `INSERT INTO content_search_fts
           (item_id, domain, locale, title, body, reference_text)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [item.itemId, item.domain, item.locale, item.title, item.body, item.referenceText]
        );
      }
    });
  }

  async searchFts(query: string, limit = 20): Promise<SearchFixtureItem[]> {
    const tokens = query
      .trim()
      .split(/\s+/)
      .map((t) => t.replace(/["'*^()-]/g, ""))
      .filter((t) => t.length > 0);

    if (tokens.length === 0) {
      return [];
    }

    const matchExpr = tokens.map((t) => `${t}*`).join(" ");
    const rows = await this.db.getAll<{
      item_id: string;
      domain: string;
      locale: string;
      title: string;
      body: string;
      reference_text: string;
    }>(
      `SELECT item_id, domain, locale, title, body, reference_text
       FROM content_search_fts
       WHERE content_search_fts MATCH ?
       ORDER BY bm25(content_search_fts)
       LIMIT ?`,
      [matchExpr, limit]
    );

    return rows.map((r) => ({
      itemId: r.item_id,
      domain: r.domain,
      locale: r.locale,
      title: r.title,
      body: r.body,
      referenceText: r.reference_text,
    }));
  }
}
