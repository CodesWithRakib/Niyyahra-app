export class WebDatabaseError extends Error {
  constructor(message: string, cause?: unknown) {
    super(message, { cause });
    this.name = "WebDatabaseError";
  }
}

export type WebUpgradeHandler = (
  db: IDBDatabase,
  oldVersion: number,
  newVersion: number | null,
  transaction: IDBTransaction
) => void;

export function resolveIndexedDbFactory(customFactory?: IDBFactory): IDBFactory {
  const factory = customFactory ?? globalThis.indexedDB;
  if (typeof factory === "undefined") {
    throw new WebDatabaseError("IndexedDB is unavailable in this browser environment.");
  }
  return factory;
}

export function openVersionedIndexedDb(
  dbName: string,
  version: number,
  onUpgrade: WebUpgradeHandler,
  customFactory?: IDBFactory
): Promise<IDBDatabase> {
  const factory = resolveIndexedDbFactory(customFactory);

  return new Promise<IDBDatabase>((resolve, reject) => {
    let request: IDBOpenDBRequest;
    try {
      request = factory.open(dbName, version);
    } catch (err) {
      reject(new WebDatabaseError("Failed to initiate IndexedDB open request.", err));
      return;
    }

    request.onupgradeneeded = (event) => {
      const db = request.result;
      const txn = request.transaction;
      if (!txn) {
        return;
      }
      try {
        onUpgrade(db, event.oldVersion, event.newVersion, txn);
      } catch (err) {
        try {
          txn.abort();
        } catch {
          // Ignore secondary abort failures
        }
        reject(new WebDatabaseError("IndexedDB schema upgrade aborted.", err));
      }
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject(new WebDatabaseError("Failed to open IndexedDB database.", request.error));
    };

    request.onblocked = () => {
      reject(new WebDatabaseError("IndexedDB open request was blocked by another tab."));
    };
  });
}

export function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    request.onsuccess = () => {
      resolve(request.result);
    };
    request.onerror = () => {
      reject(new WebDatabaseError("IndexedDB request failed.", request.error));
    };
  });
}

export async function withIdbTransaction<T>(
  db: IDBDatabase,
  storeNames: string | readonly string[],
  mode: IDBTransactionMode,
  task: (txn: IDBTransaction) => Promise<T>
): Promise<T> {
  const names = typeof storeNames === "string" ? [storeNames] : [...storeNames];
  const txn = db.transaction(names, mode);

  const completion = new Promise<void>((resolve, reject) => {
    txn.oncomplete = () => {
      resolve();
    };
    txn.onabort = () => {
      reject(new WebDatabaseError("IndexedDB transaction aborted.", txn.error));
    };
    txn.onerror = () => {
      reject(new WebDatabaseError("IndexedDB transaction failed.", txn.error));
    };
  });

  try {
    const output = await task(txn);
    await completion;
    return output;
  } catch (err) {
    try {
      txn.abort();
    } catch {
      // Transaction may already be finished or aborted
    }
    await completion.catch(() => undefined);
    if (err instanceof WebDatabaseError) {
      throw err;
    }
    throw new WebDatabaseError("IndexedDB transaction rolled back.", err);
  }
}
