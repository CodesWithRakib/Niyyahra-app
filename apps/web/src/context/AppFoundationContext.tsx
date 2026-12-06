"use client";

import { getDictionary, getDirectionForLocale, type TranslationDictionary } from "@niyyahra/i18n";
import {
  UserPreferencesSchema,
  type Locale,
  type SyncMutation,
  type ThemeMode,
  type UserPreferences,
} from "@niyyahra/validation";
import type React from "react";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { openNiyyahraWebDb, WEB_DB_VERSION } from "../db/migrations";
import {
  WebContentCacheRepository,
  WebPreferencesRepository,
  WebSyncRepository,
  type WebCacheFixtureItem,
} from "../db/repositories";

export const WEB_STRUCTURAL_FIXTURES: readonly WebCacheFixtureItem[] = [
  {
    itemId: "web-fixture-001",
    domain: "quran",
    locale: "en",
    title: "STRUCTURAL_TEST_FIXTURE Web Cache Record",
    body: "Editorial Next.js IndexedDB cache entry verifying offline persistence without production text.",
    referenceText: "STRUCTURAL_TEST_FIXTURE_WEB_001",
  },
  {
    itemId: "web-fixture-002",
    domain: "dua",
    locale: "bn",
    title: "STRUCTURAL_TEST_FIXTURE বাংলা ওয়েব ক্যাশ নমুনা",
    body: "IndexedDB অফলাইন সংরক্ষণ এবং বাংলা ফন্ট রেন্ডারিং যাচাইয়ের গঠনমূলক নমুনা।",
    referenceText: "STRUCTURAL_TEST_FIXTURE_WEB_002",
  },
  {
    itemId: "web-fixture-003",
    domain: "dhikr",
    locale: "ar",
    title: "STRUCTURAL_TEST_FIXTURE عينة الويب البنيوية",
    body: "عينة بنيوية للتحقق من اتجاه الصفحة من اليمين إلى اليسار والتخزين المحلي.",
    referenceText: "STRUCTURAL_TEST_FIXTURE_WEB_003",
  },
];

export interface WebFoundationContextValue {
  readonly dbReady: boolean;
  readonly dbDegradedReason: string | null;
  readonly dbVersion: number;
  readonly preferences: UserPreferences;
  readonly resolvedTheme: "light" | "dark";
  readonly direction: "ltr" | "rtl";
  readonly dictionary: TranslationDictionary;
  readonly pendingOutboxCount: number;
  readonly setThemePreference: (theme: ThemeMode) => Promise<void>;
  readonly setLocalePreference: (locale: Locale) => Promise<void>;
  readonly searchFixtures: (query: string) => Promise<WebCacheFixtureItem[]>;
  readonly enqueueProbeMutation: () => Promise<number>;
}

const WebFoundationContext = createContext<WebFoundationContextValue | null>(null);

function defaultPreferences(): UserPreferences {
  return UserPreferencesSchema.parse({
    updatedAt: new Date().toISOString(),
  });
}

function createWebProbeMutation(): SyncMutation {
  const hex = Date.now().toString(16).padStart(12, "0").slice(-12);
  return {
    mutationId: `33333333-3333-4333-8333-${hex}`,
    entityType: "user_preferences",
    entityId: "00000000-0000-4000-8000-000000000002",
    operation: "UPSERT",
    payload: {
      probeSource: "web_foundation",
      fixtureOnly: true,
    },
    clientUpdatedAt: new Date().toISOString(),
  };
}

export function resolveSystemScheme(): "light" | "dark" {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return "light";
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function AppFoundationProvider({
  children,
}: {
  readonly children: React.ReactNode;
}): React.JSX.Element {
  const [preferences, setPreferences] = useState<UserPreferences>(() => defaultPreferences());
  const [systemScheme, setSystemScheme] = useState<"light" | "dark">("light");
  const [dbReady, setDbReady] = useState(false);
  const [dbDegradedReason, setDbDegradedReason] = useState<string | null>(null);
  const [pendingOutboxCount, setPendingOutboxCount] = useState(0);

  const [prefsRepo, setPrefsRepo] = useState<WebPreferencesRepository | null>(null);
  const [syncRepo, setSyncRepo] = useState<WebSyncRepository | null>(null);
  const [cacheRepo, setCacheRepo] = useState<WebContentCacheRepository | null>(null);

  useEffect(() => {
    setSystemScheme(resolveSystemScheme());
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = (event: MediaQueryListEvent): void => {
      setSystemScheme(event.matches ? "dark" : "light");
    };
    mq.addEventListener("change", listener);
    return () => {
      mq.removeEventListener("change", listener);
    };
  }, []);

  useEffect(() => {
    const abortController = new AbortController();
    const isAborted = (): boolean => abortController.signal.aborted;
    let openedDb: IDBDatabase | null = null;

    void openNiyyahraWebDb()
      .then(async (db) => {
        if (isAborted()) {
          db.close();
          return;
        }
        openedDb = db;
        const pRepo = new WebPreferencesRepository(db);
        const sRepo = new WebSyncRepository(db);
        const cRepo = new WebContentCacheRepository(db);

        await cRepo.putFixtures(WEB_STRUCTURAL_FIXTURES);
        const loadedPrefs = await pRepo.getPreferences();
        const pending = await sRepo.listPendingMutations();

        if (isAborted()) {
          return;
        }
        setPrefsRepo(pRepo);
        setSyncRepo(sRepo);
        setCacheRepo(cRepo);
        setPreferences(loadedPrefs);
        setPendingOutboxCount(pending.length);
        setDbReady(true);
      })
      .catch((err: unknown) => {
        if (isAborted()) {
          return;
        }
        setDbDegradedReason(
          err instanceof Error ? err.message : "IndexedDB unavailable; running in memory."
        );
      });

    return () => {
      abortController.abort();
      openedDb?.close();
    };
  }, []);

  const resolvedTheme: "light" | "dark" =
    preferences.themeMode === "system" ? systemScheme : preferences.themeMode;
  const direction = getDirectionForLocale(preferences.uiLocale);

  useEffect(() => {
    if (typeof document === "undefined") {
      return;
    }
    const root = document.documentElement;
    root.dataset.theme = resolvedTheme;
    root.lang = preferences.uiLocale;
    root.dir = direction;
  }, [direction, preferences.uiLocale, resolvedTheme]);

  const setThemePreference = useCallback(
    async (themeMode: ThemeMode): Promise<void> => {
      const optimistic = UserPreferencesSchema.parse({
        ...preferences,
        themeMode,
        updatedAt: new Date().toISOString(),
      });
      setPreferences(optimistic);
      if (prefsRepo) {
        const saved = await prefsRepo.savePreferences({ themeMode });
        setPreferences(saved);
      }
    },
    [preferences, prefsRepo]
  );

  const setLocalePreference = useCallback(
    async (uiLocale: Locale): Promise<void> => {
      const optimistic = UserPreferencesSchema.parse({
        ...preferences,
        uiLocale,
        updatedAt: new Date().toISOString(),
      });
      setPreferences(optimistic);
      if (prefsRepo) {
        const saved = await prefsRepo.savePreferences({ uiLocale });
        setPreferences(saved);
      }
    },
    [preferences, prefsRepo]
  );

  const searchFixtures = useCallback(
    async (query: string): Promise<WebCacheFixtureItem[]> => {
      if (!cacheRepo) {
        const needle = query.trim().toLowerCase();
        if (!needle) {
          return [...WEB_STRUCTURAL_FIXTURES];
        }
        return WEB_STRUCTURAL_FIXTURES.filter((item) =>
          `${item.title} ${item.body} ${item.referenceText}`.toLowerCase().includes(needle)
        );
      }
      return cacheRepo.searchFixtures(query);
    },
    [cacheRepo]
  );

  const enqueueProbeMutation = useCallback(async (): Promise<number> => {
    if (!syncRepo) {
      return pendingOutboxCount;
    }
    await syncRepo.enqueueMutation(createWebProbeMutation());
    const pending = await syncRepo.listPendingMutations();
    setPendingOutboxCount(pending.length);
    return pending.length;
  }, [pendingOutboxCount, syncRepo]);

  const value = useMemo<WebFoundationContextValue>(
    () => ({
      dbReady,
      dbDegradedReason,
      dbVersion: WEB_DB_VERSION,
      preferences,
      resolvedTheme,
      direction,
      dictionary: getDictionary(preferences.uiLocale),
      pendingOutboxCount,
      setThemePreference,
      setLocalePreference,
      searchFixtures,
      enqueueProbeMutation,
    }),
    [
      dbDegradedReason,
      dbReady,
      direction,
      enqueueProbeMutation,
      pendingOutboxCount,
      preferences,
      resolvedTheme,
      searchFixtures,
      setLocalePreference,
      setThemePreference,
    ]
  );

  return <WebFoundationContext.Provider value={value}>{children}</WebFoundationContext.Provider>;
}

export function useWebFoundation(): WebFoundationContextValue {
  const ctx = useContext(WebFoundationContext);
  if (!ctx) {
    throw new Error("useWebFoundation must be used inside AppFoundationProvider.");
  }
  return ctx;
}
