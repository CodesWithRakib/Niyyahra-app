import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { WebCookieAuthAdapter } from "@niyyahra/api-client";
import { getDirectionForLocale } from "@niyyahra/i18n";
import { IDBFactory } from "fake-indexeddb";
import { describe, expect, it } from "vitest";
import { WebDatabaseError, withIdbTransaction } from "../src/db/indexed-db";
import { openNiyyahraWebDb, WEB_MIGRATIONS, WEB_STORE_NAMES } from "../src/db/migrations";
import {
  WebContentCacheRepository,
  WebPreferencesRepository,
  WebSyncRepository,
} from "../src/db/repositories";

describe("apps/web foundation", () => {
  it("opens versioned native IndexedDB and persists preferences, sync outbox, and JSON backup", async () => {
    const idbFactory = new IDBFactory();
    const db = await openNiyyahraWebDb({
      dbName: "niyyahra_web_test_1",
      version: 1,
      indexedDbFactory: idbFactory,
    });

    expect(db.objectStoreNames.contains(WEB_STORE_NAMES.preferences)).toBe(true);
    expect(db.objectStoreNames.contains(WEB_STORE_NAMES.outbox)).toBe(true);
    expect(db.objectStoreNames.contains(WEB_STORE_NAMES.syncState)).toBe(true);
    expect(db.objectStoreNames.contains(WEB_STORE_NAMES.contentCache)).toBe(true);

    const prefsRepo = new WebPreferencesRepository(db);
    const savedPrefs = await prefsRepo.savePreferences({
      uiLocale: "ar",
      themeMode: "dark",
    });
    expect(savedPrefs.uiLocale).toBe("ar");
    expect(savedPrefs.themeMode).toBe("dark");
    db.close();

    // Re-open the same IndexedDB instance and verify persisted state
    const reopened = await openNiyyahraWebDb({
      dbName: "niyyahra_web_test_1",
      version: 1,
      indexedDbFactory: idbFactory,
    });
    const prefsRepo2 = new WebPreferencesRepository(reopened);
    const reloadedPrefs = await prefsRepo2.getPreferences();
    expect(reloadedPrefs.uiLocale).toBe("ar");
    expect(reloadedPrefs.themeMode).toBe("dark");

    const syncRepo = new WebSyncRepository(reopened);
    await syncRepo.enqueueMutation({
      mutationId: "44444444-4444-4444-8444-000000000001",
      entityType: "user_preferences",
      entityId: "00000000-0000-4000-8000-000000000002",
      operation: "UPSERT",
      payload: { locale: "ar" },
      clientUpdatedAt: new Date().toISOString(),
    });
    expect(await syncRepo.listPendingMutations()).toHaveLength(1);

    await syncRepo.markSynced(["44444444-4444-4444-8444-000000000001"], 21);
    expect(await syncRepo.listPendingMutations()).toHaveLength(0);
    expect(await syncRepo.getCursor()).toBe(21);

    const backup = await syncRepo.exportLocalBackup(prefsRepo2);
    expect(backup.schemaVersion).toBe(1);
    expect(backup.preferences?.themeMode).toBe("dark");

    const cacheRepo = new WebContentCacheRepository(reopened);
    await cacheRepo.putFixtures([
      {
        itemId: "web-fix-1",
        domain: "quran",
        locale: "en",
        title: "STRUCTURAL_TEST_FIXTURE Web Alpha",
        body: "Editorial web token verification entry.",
        referenceText: "WEB-FIX-1",
      },
      {
        itemId: "web-fix-2",
        domain: "dua",
        locale: "bn",
        title: "STRUCTURAL_TEST_FIXTURE বাংলা ওয়েব",
        body: "বাংলা অফলাইন ক্যাশ নমুনা পরীক্ষা।",
        referenceText: "WEB-FIX-2",
      },
    ]);

    expect(await cacheRepo.searchFixtures("verification")).toHaveLength(1);
    expect(await cacheRepo.searchFixtures("অফলাইন")).toHaveLength(1);

    reopened.close();
  });

  it("aborts failed schema upgrades and rolls back failed IndexedDB transactions", async () => {
    const idbFactory = new IDBFactory();

    await expect(
      openNiyyahraWebDb({
        dbName: "niyyahra_web_broken_upgrade",
        version: 2,
        indexedDbFactory: idbFactory,
        migrations: [
          ...WEB_MIGRATIONS,
          {
            version: 2,
            name: "0002_broken_upgrade",
            upgrade: () => {
              throw new Error("Simulated schema migration error");
            },
          },
        ],
      })
    ).rejects.toBeInstanceOf(WebDatabaseError);

    const db = await openNiyyahraWebDb({
      dbName: "niyyahra_web_tx_rollback",
      version: 1,
      indexedDbFactory: idbFactory,
    });

    await expect(
      withIdbTransaction(db, WEB_STORE_NAMES.syncState, "readwrite", async (txn) => {
        txn.objectStore(WEB_STORE_NAMES.syncState).put({
          key: "rolled_back_key",
          value: "999",
          updatedAt: new Date().toISOString(),
        });
        await Promise.reject(new Error("Force rollback"));
      })
    ).rejects.toBeInstanceOf(WebDatabaseError);

    const syncRepo = new WebSyncRepository(db);
    expect(await syncRepo.getCursor()).toBe(0);
    db.close();
  });

  it("enforces cookie-based auth adapter contract, zero-shadow CSS tokens, and RTL metadata rules", async () => {
    const adapter = new WebCookieAuthAdapter();
    expect(adapter.platformHeader).toBe("web");
    expect(adapter.credentialsMode).toBe("include");
    expect(await adapter.buildRefreshBody()).toEqual({});

    adapter.setAccessToken("short-lived-web-access");
    expect(adapter.getAccessToken()).toBe("short-lived-web-access");
    await adapter.onSessionCleared();
    expect(adapter.getAccessToken()).toBeNull();

    const tokensCssPath = resolve(import.meta.dirname, "../../..", "packages/tokens/generated/tokens.css");
    const tokensCss = readFileSync(tokensCssPath, "utf8");
    expect(tokensCss).toContain("--ny-shadow: none;");
    expect(tokensCss).toContain("--ny-component-radius-button: 9999px;");
    expect(tokensCss).toContain('[data-theme="dark"]');

    expect(getDirectionForLocale("en")).toBe("ltr");
    expect(getDirectionForLocale("bn")).toBe("ltr");
    expect(getDirectionForLocale("ar")).toBe("rtl");
  });
});
