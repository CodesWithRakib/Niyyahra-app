import type { Locale, SyncMutation, ThemeMode, UserPreferences } from "@niyyahra/validation";
import type React from "react";
import { createContext, useContext } from "react";
import type {
  MobileFtsSearchRepository,
  MobilePreferencesRepository,
  MobileSyncRepository,
  SearchFixtureItem,
} from "../db/repositories";

export interface MobileFoundationServices {
  readonly ready: boolean;
  readonly schemaVersion: number;
  readonly preferences: UserPreferences;
  readonly pendingOutboxCount: number;
  readonly preferencesRepo: MobilePreferencesRepository | null;
  readonly syncRepo: MobileSyncRepository | null;
  readonly ftsRepo: MobileFtsSearchRepository | null;
  readonly setThemePreference: (theme: ThemeMode) => Promise<void>;
  readonly setLocalePreference: (locale: Locale) => Promise<void>;
  readonly searchFixtures: (query: string) => Promise<SearchFixtureItem[]>;
  readonly enqueueProbeMutation: () => Promise<number>;
}

const MobileFoundationContext = createContext<MobileFoundationServices | null>(null);

export const STRUCTURAL_SEARCH_FIXTURES: readonly SearchFixtureItem[] = [
  {
    itemId: "fixture-quran-001",
    domain: "quran",
    locale: "en",
    title: "STRUCTURAL_TEST_FIXTURE Surah Layout Record",
    body: "Architectural foundation test entry verifying offline SQLite FTS5 indexing without production text.",
    referenceText: "STRUCTURAL_TEST_FIXTURE_001",
  },
  {
    itemId: "fixture-dua-002",
    domain: "dua",
    locale: "bn",
    title: "STRUCTURAL_TEST_FIXTURE বাংলা অনুসন্ধান নমুনা",
    body: "অফলাইন SQLite FTS5 ভিত্তি পরীক্ষার জন্য নির্মিত গঠনমূলক নমুনা তথ্য।",
    referenceText: "STRUCTURAL_TEST_FIXTURE_002",
  },
  {
    itemId: "fixture-dhikr-003",
    domain: "dhikr",
    locale: "ar",
    title: "STRUCTURAL_TEST_FIXTURE سجل اختبار بنيوي",
    body: "عينة بنيوية للتحقق من الفهرسة المحلية واتجاه النص العربي من اليمين إلى اليسار.",
    referenceText: "STRUCTURAL_TEST_FIXTURE_003",
  },
];

export function MobileFoundationProvider({
  value,
  children,
}: {
  readonly value: MobileFoundationServices;
  readonly children: React.ReactNode;
}): React.JSX.Element {
  return (
    <MobileFoundationContext.Provider value={value}>
      {children}
    </MobileFoundationContext.Provider>
  );
}

export function useMobileFoundation(): MobileFoundationServices {
  const ctx = useContext(MobileFoundationContext);
  if (!ctx) {
    throw new Error("useMobileFoundation must be used inside MobileFoundationProvider.");
  }
  return ctx;
}

export function createProbeSyncMutation(): SyncMutation {
  const hex = Date.now().toString(16).padStart(12, "0").slice(-12);
  return {
    mutationId: `11111111-1111-4111-8111-${hex}`,
    entityType: "user_preferences",
    entityId: "00000000-0000-4000-8000-000000000001",
    operation: "UPSERT",
    payload: {
      probeSource: "mobile_foundation",
      fixtureOnly: true,
    },
    clientUpdatedAt: new Date().toISOString(),
  };
}
