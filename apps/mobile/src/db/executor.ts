export class LocalDatabaseError extends Error {
  constructor(message: string, cause?: unknown) {
    super(message, { cause });
    this.name = "LocalDatabaseError";
  }
}

export interface SqliteBindValueMap {
  readonly [key: number]: string | number | null;
}

export type SqliteParam = string | number | null;

/**
 * Platform-neutral SQLite executor implemented by Expo SQLite on Android/iOS
 * and Node `node:sqlite` in automated tests.
 */
export interface SqliteExecutor {
  exec(sql: string): Promise<void>;
  run(sql: string, params?: readonly SqliteParam[]): Promise<void>;
  getFirst<T>(sql: string, params?: readonly SqliteParam[]): Promise<T | null>;
  getAll<T>(sql: string, params?: readonly SqliteParam[]): Promise<T[]>;
  withTransaction<T>(fn: () => Promise<T>): Promise<T>;
}

interface ExpoSqliteLikeDatabase {
  execAsync(source: string): Promise<void>;
  runAsync(source: string, ...params: SqliteParam[]): Promise<unknown>;
  getFirstAsync<T>(source: string, ...params: SqliteParam[]): Promise<T | null>;
  getAllAsync<T>(source: string, ...params: SqliteParam[]): Promise<T[]>;
  withExclusiveTransactionAsync(task: (txn: ExpoSqliteLikeDatabase) => Promise<void>): Promise<void>;
}

export class ExpoSqliteExecutor implements SqliteExecutor {
  private activeTxn: ExpoSqliteLikeDatabase | null = null;

  constructor(private readonly db: ExpoSqliteLikeDatabase) {}

  private target(): ExpoSqliteLikeDatabase {
    return this.activeTxn ?? this.db;
  }

  async exec(sql: string): Promise<void> {
    try {
      await this.target().execAsync(sql);
    } catch (err) {
      throw new LocalDatabaseError("SQLite exec failed.", err);
    }
  }

  async run(sql: string, params: readonly SqliteParam[] = []): Promise<void> {
    try {
      await this.target().runAsync(sql, ...params);
    } catch (err) {
      throw new LocalDatabaseError("SQLite run failed.", err);
    }
  }

  async getFirst<T>(sql: string, params: readonly SqliteParam[] = []): Promise<T | null> {
    try {
      return await this.target().getFirstAsync<T>(sql, ...params);
    } catch (err) {
      throw new LocalDatabaseError("SQLite query failed.", err);
    }
  }

  async getAll<T>(sql: string, params: readonly SqliteParam[] = []): Promise<T[]> {
    try {
      return await this.target().getAllAsync<T>(sql, ...params);
    } catch (err) {
      throw new LocalDatabaseError("SQLite query failed.", err);
    }
  }

  async withTransaction<T>(fn: () => Promise<T>): Promise<T> {
    let result!: T;
    try {
      await this.db.withExclusiveTransactionAsync(async (txn) => {
        this.activeTxn = txn;
        try {
          result = await fn();
        } finally {
          this.activeTxn = null;
        }
      });
      return result;
    } catch (err) {
      if (err instanceof LocalDatabaseError) throw err;
      throw new LocalDatabaseError("SQLite transaction failed.", err);
    }
  }
}
