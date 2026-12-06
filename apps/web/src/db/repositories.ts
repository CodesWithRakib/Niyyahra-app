import {
  type LocalBackupExport,
  LocalBackupExportSchema,
  type SyncMutation,
  SyncMutationSchema,
  type UserPreferences,
  UserPreferencesSchema,
} from "@niyyahra/validation";
import { requestToPromise, withIdbTransaction } from "./indexed-db";
import { WEB_STORE_NAMES } from "./migrations";

const DEFAULT_PREFS_ID = "local_default";

interface StoredPreferencesRecord {
  readonly id: string;
  readonly preferences: UserPreferences;
  readonly updatedAt: string;
}

export interface WebOutboxRecord {
  readonly id: string;
  readonly entityType: SyncMutation["entityType"];
  readonly entityId: string;
  readonly operation: SyncMutation["operation"];
  readonly payload: Record<string, unknown>;
  readonly clientUpdatedAt: string;
  readonly createdAt: string;
  readonly retryCount: number;
}

interface StoredSyncStateRecord {
  readonly key: string;
  readonly value: string;
  readonly updatedAt: string;
}

export interface WebCacheFixtureItem {
  readonly itemId: string;
  readonly domain: string;
  readonly locale: string;
  readonly title: string;
  readonly body: string;
  readonly referenceText: string;
}

export class WebPreferencesRepository {
  constructor(private readonly db: IDBDatabase) {}

  async getPreferences(): Promise<UserPreferences> {
    const record = await withIdbTransaction(
      this.db,
      WEB_STORE_NAMES.preferences,
      "readonly",
      async (txn) => {
        const store = txn.objectStore(WEB_STORE_NAMES.preferences);
        return requestToPromise<StoredPreferencesRecord | undefined>(
          store.get(DEFAULT_PREFS_ID) as IDBRequest<StoredPreferencesRecord | undefined>
        );
      }
    );

    if (!record) {
      return UserPreferencesSchema.parse({
        updatedAt: new Date().toISOString(),
      });
    }

    return UserPreferencesSchema.parse(record.preferences);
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

    await withIdbTransaction(
      this.db,
      WEB_STORE_NAMES.preferences,
      "readwrite",
      async (txn) => {
        const store = txn.objectStore(WEB_STORE_NAMES.preferences);
        const record: StoredPreferencesRecord = {
          id: DEFAULT_PREFS_ID,
          preferences: next,
          updatedAt: next.updatedAt,
        };
        await requestToPromise(store.put(record));
      }
    );

    return next;
  }
}

export class WebSyncRepository {
  constructor(private readonly db: IDBDatabase) {}

  async enqueueMutation(mutation: SyncMutation): Promise<void> {
    const valid = SyncMutationSchema.parse(mutation);
    const record: WebOutboxRecord = {
      id: valid.mutationId,
      entityType: valid.entityType,
      entityId: valid.entityId,
      operation: valid.operation,
      payload: valid.payload,
      clientUpdatedAt: valid.clientUpdatedAt,
      createdAt: new Date().toISOString(),
      retryCount: 0,
    };

    await withIdbTransaction(this.db, WEB_STORE_NAMES.outbox, "readwrite", async (txn) => {
      await requestToPromise(txn.objectStore(WEB_STORE_NAMES.outbox).put(record));
    });
  }

  async listPendingMutations(limit = 100): Promise<WebOutboxRecord[]> {
    return withIdbTransaction(this.db, WEB_STORE_NAMES.outbox, "readonly", async (txn) => {
      const store = txn.objectStore(WEB_STORE_NAMES.outbox);
      const all = await requestToPromise<WebOutboxRecord[]>(
        store.getAll() as IDBRequest<WebOutboxRecord[]>
      );
      return [...all]
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
        .slice(0, limit);
    });
  }

  async markSynced(mutationIds: readonly string[], latestCursor: number): Promise<void> {
    await withIdbTransaction(
      this.db,
      [WEB_STORE_NAMES.outbox, WEB_STORE_NAMES.syncState],
      "readwrite",
      async (txn) => {
        const outboxStore = txn.objectStore(WEB_STORE_NAMES.outbox);
        for (const id of mutationIds) {
          await requestToPromise(outboxStore.delete(id));
        }
        const stateStore = txn.objectStore(WEB_STORE_NAMES.syncState);
        const cursorRecord: StoredSyncStateRecord = {
          key: "last_pull_seq",
          value: String(latestCursor),
          updatedAt: new Date().toISOString(),
        };
        await requestToPromise(stateStore.put(cursorRecord));
      }
    );
  }

  async getCursor(): Promise<number> {
    const record = await withIdbTransaction(
      this.db,
      WEB_STORE_NAMES.syncState,
      "readonly",
      async (txn) => {
        return requestToPromise<StoredSyncStateRecord | undefined>(
          txn
            .objectStore(WEB_STORE_NAMES.syncState)
            .get("last_pull_seq") as IDBRequest<StoredSyncStateRecord | undefined>
        );
      }
    );

    return record ? Number(record.value) : 0;
  }

  async exportLocalBackup(prefsRepo: WebPreferencesRepository): Promise<LocalBackupExport> {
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

export class WebContentCacheRepository {
  constructor(private readonly db: IDBDatabase) {}

  async putFixtures(items: readonly WebCacheFixtureItem[]): Promise<void> {
    await withIdbTransaction(
      this.db,
      WEB_STORE_NAMES.contentCache,
      "readwrite",
      async (txn) => {
        const store = txn.objectStore(WEB_STORE_NAMES.contentCache);
        for (const item of items) {
          await requestToPromise(store.put(item));
        }
      }
    );
  }

  async searchFixtures(query: string): Promise<WebCacheFixtureItem[]> {
    const needle = query.trim().toLowerCase();
    const all = await withIdbTransaction(
      this.db,
      WEB_STORE_NAMES.contentCache,
      "readonly",
      async (txn) => {
        return requestToPromise<WebCacheFixtureItem[]>(
          txn
            .objectStore(WEB_STORE_NAMES.contentCache)
            .getAll() as IDBRequest<WebCacheFixtureItem[]>
        );
      }
    );

    if (!needle) {
      return all;
    }

    return all.filter((item) => {
      const haystack = `${item.title} ${item.body} ${item.referenceText}`.toLowerCase();
      return haystack.includes(needle);
    });
  }
}
