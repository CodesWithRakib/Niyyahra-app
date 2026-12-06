import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { MobileTokenAuthAdapter, type SecureTokenStore } from "@niyyahra/api-client";
import { getDirectionForLocale } from "@niyyahra/i18n";
import { createNativeTheme } from "@niyyahra/tokens/native";
import { describe, expect, it } from "vitest";
import { LocalDatabaseError, type SqliteExecutor, type SqliteParam } from "../src/db/executor";
import { MOBILE_MIGRATIONS, runSqliteMigrations } from "../src/db/migrations";
import {
  MobileFtsSearchRepository,
  MobilePreferencesRepository,
  MobileSyncRepository,
} from "../src/db/repositories";

class NodeSqliteExecutor implements SqliteExecutor {
  readonly db: DatabaseSync;

  constructor(path = ":memory:") {
    this.db = new DatabaseSync(path);
  }

  exec(sql: string): Promise<void> {
    try {
      this.db.exec(sql);
      return Promise.resolve();
    } catch (err) {
      return Promise.reject(new LocalDatabaseError("Node SQLite exec failed.", err));
    }
  }

  run(sql: string, params: readonly SqliteParam[] = []): Promise<void> {
    try {
      const stmt = this.db.prepare(sql);
      stmt.run(...(params as SQLInputValue[]));
      return Promise.resolve();
    } catch (err) {
      return Promise.reject(new LocalDatabaseError("Node SQLite run failed.", err));
    }
  }

  getFirst<T>(sql: string, params: readonly SqliteParam[] = []): Promise<T | null> {
    try {
      const stmt = this.db.prepare(sql);
      const row = stmt.get(...(params as SQLInputValue[])) as T | undefined;
      return Promise.resolve(row ?? null);
    } catch (err) {
      return Promise.reject(new LocalDatabaseError("Node SQLite query failed.", err));
    }
  }

  getAll<T>(sql: string, params: readonly SqliteParam[] = []): Promise<T[]> {
    try {
      const stmt = this.db.prepare(sql);
      return Promise.resolve(stmt.all(...(params as SQLInputValue[])) as T[]);
    } catch (err) {
      return Promise.reject(new LocalDatabaseError("Node SQLite query failed.", err));
    }
  }

  async withTransaction<T>(fn: () => Promise<T>): Promise<T> {
    this.db.exec("BEGIN IMMEDIATE");
    try {
      const result = await fn();
      this.db.exec("COMMIT");
      return result;
    } catch (err) {
      this.db.exec("ROLLBACK");
      throw err;
    }
  }
}

class MemorySecureTokenStore implements SecureTokenStore {
  token: string | null = null;

  getRefreshToken(): Promise<string | null> {
    return Promise.resolve(this.token);
  }

  setRefreshToken(token: string): Promise<void> {
    this.token = token;
    return Promise.resolve();
  }

  clearRefreshToken(): Promise<void> {
    this.token = null;
    return Promise.resolve();
  }
}

describe("apps/mobile foundation", () => {
  it("runs versioned SQLite migrations idempotently and initializes FTS5", async () => {
    const executor = new NodeSqliteExecutor();
    const first = await runSqliteMigrations(executor, MOBILE_MIGRATIONS);
    const second = await runSqliteMigrations(executor, MOBILE_MIGRATIONS);

    expect(first.currentVersion).toBe(1);
    expect(second.currentVersion).toBe(1);
    expect(second.appliedVersions).toEqual([]);

    const applied = await executor.getAll<{ version: number; name: string }>(
      "SELECT version, name FROM schema_migrations ORDER BY version ASC"
    );
    expect(applied).toHaveLength(1);
    expect(applied[0]?.name).toBe("0001_foundation_and_fts5");
    executor.db.close();
  });

  it("rolls back failed migrations atomically without advancing schema_migrations", async () => {
    const executor = new NodeSqliteExecutor();
    await runSqliteMigrations(executor, MOBILE_MIGRATIONS);

    const badMigrations = [
      ...MOBILE_MIGRATIONS,
      {
        version: 2,
        name: "0002_broken_step",
        upSql: `
          CREATE TABLE partial_table (id TEXT PRIMARY KEY);
          SELECT * FROM definitely_missing_table;
        `,
      },
    ];

    await expect(runSqliteMigrations(executor, badMigrations)).rejects.toBeInstanceOf(
      LocalDatabaseError
    );

    const partialTable = await executor.getFirst<{ name: string }>(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'partial_table'"
    );
    expect(partialTable).toBeNull();

    const maxVersion = await executor.getFirst<{ version: number }>(
      "SELECT MAX(version) AS version FROM schema_migrations"
    );
    expect(maxVersion?.version).toBe(1);
    executor.db.close();
  });

  it("persists preferences, sync outbox cursor, JSON backup, and real FTS5 search fixtures", async () => {
    const executor = new NodeSqliteExecutor();
    await runSqliteMigrations(executor);

    const prefsRepo = new MobilePreferencesRepository(executor);
    const initial = await prefsRepo.getPreferences();
    expect(initial.uiLocale).toBe("en");
    expect(initial.themeMode).toBe("system");

    const updated = await prefsRepo.savePreferences({
      uiLocale: "ar",
      themeMode: "dark",
    });
    expect(updated.uiLocale).toBe("ar");
    expect(updated.themeMode).toBe("dark");

    const syncRepo = new MobileSyncRepository(executor);
    await syncRepo.enqueueMutation({
      mutationId: "11111111-1111-4111-8111-000000000001",
      entityType: "user_preferences",
      entityId: "00000000-0000-4000-8000-000000000001",
      operation: "UPSERT",
      payload: { themeMode: "dark" },
      clientUpdatedAt: new Date().toISOString(),
    });
    expect(await syncRepo.listPendingMutations()).toHaveLength(1);

    await syncRepo.markSynced(["11111111-1111-4111-8111-000000000001"], 14);
    expect(await syncRepo.listPendingMutations()).toHaveLength(0);
    expect(await syncRepo.getCursor()).toBe(14);

    const backup = await syncRepo.exportLocalBackup(prefsRepo);
    expect(backup.schemaVersion).toBe(1);
    expect(backup.preferences?.uiLocale).toBe("ar");

    const ftsRepo = new MobileFtsSearchRepository(executor);
    await ftsRepo.indexFixtures([
      {
        itemId: "fix-1",
        domain: "quran",
        locale: "en",
        title: "STRUCTURAL_TEST_FIXTURE Alpha",
        body: "Editorial typography verification specimen.",
        referenceText: "FIXTURE-1",
      },
      {
        itemId: "fix-2",
        domain: "dhikr",
        locale: "bn",
        title: "STRUCTURAL_TEST_FIXTURE বাংলা",
        body: "অফলাইন অনুসন্ধান পরীক্ষা নমুনা।",
        referenceText: "FIXTURE-2",
      },
    ]);

    const enHits = await ftsRepo.searchFts("verification");
    expect(enHits).toHaveLength(1);
    expect(enHits[0]?.itemId).toBe("fix-1");

    const bnHits = await ftsRepo.searchFts("অনুসন্ধান");
    expect(bnHits).toHaveLength(1);
    expect(bnHits[0]?.itemId).toBe("fix-2");

    executor.db.close();
  });

  it("enforces MobileTokenAuthAdapter SecureStore boundary, zero-shadow tokens, and RTL layout policy", async () => {
    const store = new MemorySecureTokenStore();
    const adapter = new MobileTokenAuthAdapter(store);

    await adapter.onSessionEstablished({
      accessToken: "mem-access-jwt",
      expiresInSeconds: 900,
      refreshToken: "os-keystore-refresh-token",
      user: {
        id: "22222222-2222-4222-8222-000000000002",
        email: "mobile@niyyahra.test",
        displayName: "Mobile User",
      },
    });

    expect(adapter.getAccessToken()).toBe("mem-access-jwt");
    expect(await store.getRefreshToken()).toBe("os-keystore-refresh-token");
    expect(await adapter.buildRefreshBody()).toEqual({
      refreshToken: "os-keystore-refresh-token",
    });

    await adapter.onSessionCleared();
    expect(adapter.getAccessToken()).toBeNull();
    expect(await store.getRefreshToken()).toBeNull();

    const light = createNativeTheme("light");
    const dark = createNativeTheme("dark");
    expect(light.elevation).toEqual({ shadowColor: "transparent", elevation: 0 });
    expect(dark.elevation).toEqual({ shadowColor: "transparent", elevation: 0 });
    expect(light.radii.button).toBe(9999);
    expect(light.palette.bg.canvas).not.toBe(dark.palette.bg.canvas);

    expect(getDirectionForLocale("en")).toBe("ltr");
    expect(getDirectionForLocale("bn")).toBe("ltr");
    expect(getDirectionForLocale("ar")).toBe("rtl");
  });
});
