import { LocalDatabaseError, type SqliteExecutor } from "./executor";

export interface SqliteMigration {
  readonly version: number;
  readonly name: string;
  readonly upSql: string;
}

export const MOBILE_MIGRATIONS: readonly SqliteMigration[] = [
  {
    version: 1,
    name: "0001_foundation_and_fts5",
    upSql: `
      CREATE TABLE IF NOT EXISTS user_preferences (
        id TEXT PRIMARY KEY NOT NULL,
        payload_json TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS sync_outbox (
        id TEXT PRIMARY KEY NOT NULL,
        entity_type TEXT NOT NULL,
        entity_id TEXT NOT NULL,
        operation TEXT NOT NULL,
        payload_json TEXT NOT NULL,
        client_updated_at TEXT NOT NULL,
        created_at TEXT NOT NULL,
        retry_count INTEGER NOT NULL DEFAULT 0
      );

      CREATE INDEX IF NOT EXISTS sync_outbox_created_idx ON sync_outbox(created_at);

      CREATE TABLE IF NOT EXISTS sync_state (
        key TEXT PRIMARY KEY NOT NULL,
        value TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS content_search_items (
        item_id TEXT PRIMARY KEY NOT NULL,
        domain TEXT NOT NULL,
        locale TEXT NOT NULL,
        title TEXT NOT NULL,
        body TEXT NOT NULL,
        reference_text TEXT NOT NULL
      );

      CREATE VIRTUAL TABLE IF NOT EXISTS content_search_fts USING fts5(
        item_id UNINDEXED,
        domain UNINDEXED,
        locale UNINDEXED,
        title,
        body,
        reference_text
      );
    `,
  },
];

/**
 * Runs versioned SQLite migrations transactionally and verifies FTS5 support.
 */
export async function runSqliteMigrations(
  executor: SqliteExecutor,
  migrations: readonly SqliteMigration[] = MOBILE_MIGRATIONS
): Promise<{ readonly currentVersion: number; readonly appliedVersions: number[] }> {
  await executor.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      applied_at TEXT NOT NULL
    );
  `);

  const appliedRows = await executor.getAll<{ version: number }>(
    "SELECT version FROM schema_migrations ORDER BY version ASC"
  );
  const appliedSet = new Set(appliedRows.map((r) => r.version));
  const appliedVersions: number[] = [];

  for (const migration of migrations) {
    if (appliedSet.has(migration.version)) {
      continue;
    }

    await executor.withTransaction(async () => {
      await executor.exec(migration.upSql);
      await executor.run(
        "INSERT INTO schema_migrations (version, name, applied_at) VALUES (?, ?, ?)",
        [migration.version, migration.name, new Date().toISOString()]
      );
    });
    appliedVersions.push(migration.version);
  }

  // Verify FTS5 runtime availability explicitly
  try {
    await executor.getAll("SELECT * FROM content_search_fts LIMIT 0");
  } catch (err) {
    throw new LocalDatabaseError("SQLite FTS5 virtual table verification failed.", err);
  }

  const latestVersion =
    migrations.length > 0 ? Math.max(...migrations.map((m) => m.version)) : 0;

  return { currentVersion: latestVersion, appliedVersions };
}
