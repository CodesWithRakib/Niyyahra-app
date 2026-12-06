import { openVersionedIndexedDb, WebDatabaseError } from "./indexed-db";

export const WEB_DB_NAME = "niyyahra_web";
export const WEB_DB_VERSION = 1;

export const WEB_STORE_NAMES = {
  preferences: "user_preferences",
  outbox: "sync_outbox",
  syncState: "sync_state",
  contentCache: "content_cache",
} as const;

export interface WebDbMigrationStep {
  readonly version: number;
  readonly name: string;
  readonly upgrade: (db: IDBDatabase, transaction: IDBTransaction) => void;
}

export const WEB_MIGRATIONS: readonly WebDbMigrationStep[] = [
  {
    version: 1,
    name: "0001_web_offline_stores",
    upgrade: (db) => {
      if (!db.objectStoreNames.contains(WEB_STORE_NAMES.preferences)) {
        db.createObjectStore(WEB_STORE_NAMES.preferences, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(WEB_STORE_NAMES.outbox)) {
        const outbox = db.createObjectStore(WEB_STORE_NAMES.outbox, { keyPath: "id" });
        outbox.createIndex("by_created", "createdAt", { unique: false });
      }
      if (!db.objectStoreNames.contains(WEB_STORE_NAMES.syncState)) {
        db.createObjectStore(WEB_STORE_NAMES.syncState, { keyPath: "key" });
      }
      if (!db.objectStoreNames.contains(WEB_STORE_NAMES.contentCache)) {
        const cache = db.createObjectStore(WEB_STORE_NAMES.contentCache, { keyPath: "itemId" });
        cache.createIndex("by_domain", "domain", { unique: false });
        cache.createIndex("by_locale", "locale", { unique: false });
      }
    },
  },
];

export function applyWebMigrations(
  db: IDBDatabase,
  oldVersion: number,
  targetVersion: number | null,
  transaction: IDBTransaction,
  steps: readonly WebDbMigrationStep[] = WEB_MIGRATIONS
): void {
  const maxVersion = targetVersion ?? WEB_DB_VERSION;
  const sorted = [...steps].sort((a, b) => a.version - b.version);

  for (const step of sorted) {
    if (step.version > oldVersion && step.version <= maxVersion) {
      try {
        step.upgrade(db, transaction);
      } catch (err) {
        throw new WebDatabaseError(`Failed applying web DB migration ${step.name}.`, err);
      }
    }
  }
}

export async function openNiyyahraWebDb(options?: {
  readonly dbName?: string;
  readonly version?: number;
  readonly indexedDbFactory?: IDBFactory;
  readonly migrations?: readonly WebDbMigrationStep[];
}): Promise<IDBDatabase> {
  const dbName = options?.dbName ?? WEB_DB_NAME;
  const version = options?.version ?? WEB_DB_VERSION;
  const migrations = options?.migrations ?? WEB_MIGRATIONS;

  return openVersionedIndexedDb(
    dbName,
    version,
    (db, oldVersion, newVersion, transaction) => {
      applyWebMigrations(db, oldVersion, newVersion, transaction, migrations);
    },
    options?.indexedDbFactory
  );
}
