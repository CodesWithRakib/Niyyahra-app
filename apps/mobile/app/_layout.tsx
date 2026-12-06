import { createNativeTheme } from "@niyyahra/tokens/native";
import { UserPreferencesSchema, type Locale, type ThemeMode, type UserPreferences } from "@niyyahra/validation";
import * as Font from "expo-font";
import { Stack } from "expo-router";
import * as SQLite from "expo-sqlite";
import { StatusBar } from "expo-status-bar";
import type React from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ErrorBoundary } from "../src/components/ErrorBoundary";
import { ExpoSqliteExecutor } from "../src/db/executor";
import { runSqliteMigrations } from "../src/db/migrations";
import {
  MobileFtsSearchRepository,
  MobilePreferencesRepository,
  MobileSyncRepository,
  type SearchFixtureItem,
} from "../src/db/repositories";
import {
  createProbeSyncMutation,
  MobileFoundationProvider,
  STRUCTURAL_SEARCH_FIXTURES,
  type MobileFoundationServices,
} from "../src/services/foundation-context";
import { NIYYAHRA_MOBILE_FONTS } from "../src/theme/fonts";
import { MobileThemeProvider, useMobileFoundationTheme } from "../src/theme/ThemeProvider";

const DB_NAME = "niyyahra.db";

interface BootstrapState {
  readonly status: "loading" | "ready" | "error";
  readonly errorMessage: string | null;
  readonly schemaVersion: number;
  readonly preferences: UserPreferences;
  readonly pendingOutboxCount: number;
  readonly preferencesRepo: MobilePreferencesRepository | null;
  readonly syncRepo: MobileSyncRepository | null;
  readonly ftsRepo: MobileFtsSearchRepository | null;
}

function defaultPreferences(): UserPreferences {
  return UserPreferencesSchema.parse({
    updatedAt: new Date().toISOString(),
  });
}

function ThemedStackNavigator(): React.JSX.Element {
  const { resolvedTheme, theme } = useMobileFoundationTheme();

  return (
    <>
      <StatusBar style={resolvedTheme === "dark" ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.palette.bg.canvas },
        }}
      />
    </>
  );
}

export default function RootLayout(): React.JSX.Element {
  const [state, setState] = useState<BootstrapState>(() => ({
    status: "loading",
    errorMessage: null,
    schemaVersion: 0,
    preferences: defaultPreferences(),
    pendingOutboxCount: 0,
    preferencesRepo: null,
    syncRepo: null,
    ftsRepo: null,
  }));

  const initializeFoundation = useCallback(async (): Promise<void> => {
    setState((prev) => ({ ...prev, status: "loading", errorMessage: null }));
    try {
      const [db] = await Promise.all([
        SQLite.openDatabaseAsync(DB_NAME),
        Font.loadAsync(NIYYAHRA_MOBILE_FONTS),
      ]);
      const executor = new ExpoSqliteExecutor(db);
      const migrationResult = await runSqliteMigrations(executor);

      const preferencesRepo = new MobilePreferencesRepository(executor);
      const syncRepo = new MobileSyncRepository(executor);
      const ftsRepo = new MobileFtsSearchRepository(executor);

      await ftsRepo.indexFixtures(STRUCTURAL_SEARCH_FIXTURES);
      const preferences = await preferencesRepo.getPreferences();
      const pending = await syncRepo.listPendingMutations();

      setState({
        status: "ready",
        errorMessage: null,
        schemaVersion: migrationResult.currentVersion,
        preferences,
        pendingOutboxCount: pending.length,
        preferencesRepo,
        syncRepo,
        ftsRepo,
      });
    } catch (err) {
      setState((prev) => ({
        ...prev,
        status: "error",
        errorMessage:
          err instanceof Error ? err.message : "Failed to initialize local SQLite storage.",
      }));
    }
  }, []);

  useEffect(() => {
    void initializeFoundation();
  }, [initializeFoundation]);

  const setThemePreference = useCallback(
    async (themeMode: ThemeMode): Promise<void> => {
      if (!state.preferencesRepo) {
        return;
      }
      const next = await state.preferencesRepo.savePreferences({ themeMode });
      setState((prev) => ({ ...prev, preferences: next }));
    },
    [state.preferencesRepo]
  );

  const setLocalePreference = useCallback(
    async (uiLocale: Locale): Promise<void> => {
      if (!state.preferencesRepo) {
        return;
      }
      const next = await state.preferencesRepo.savePreferences({ uiLocale });
      setState((prev) => ({ ...prev, preferences: next }));
    },
    [state.preferencesRepo]
  );

  const searchFixtures = useCallback(
    async (query: string): Promise<SearchFixtureItem[]> => {
      if (!state.ftsRepo) {
        return [];
      }
      return state.ftsRepo.searchFts(query);
    },
    [state.ftsRepo]
  );

  const enqueueProbeMutation = useCallback(async (): Promise<number> => {
    if (!state.syncRepo) {
      return 0;
    }
    await state.syncRepo.enqueueMutation(createProbeSyncMutation());
    const pending = await state.syncRepo.listPendingMutations();
    setState((prev) => ({ ...prev, pendingOutboxCount: pending.length }));
    return pending.length;
  }, [state.syncRepo]);

  const servicesValue = useMemo<MobileFoundationServices>(
    () => ({
      ready: state.status === "ready",
      schemaVersion: state.schemaVersion,
      preferences: state.preferences,
      pendingOutboxCount: state.pendingOutboxCount,
      preferencesRepo: state.preferencesRepo,
      syncRepo: state.syncRepo,
      ftsRepo: state.ftsRepo,
      setThemePreference,
      setLocalePreference,
      searchFixtures,
      enqueueProbeMutation,
    }),
    [
      enqueueProbeMutation,
      searchFixtures,
      setLocalePreference,
      setThemePreference,
      state.ftsRepo,
      state.pendingOutboxCount,
      state.preferences,
      state.preferencesRepo,
      state.schemaVersion,
      state.status,
      state.syncRepo,
    ]
  );

  const fallbackTheme = createNativeTheme("light");

  return (
    <SafeAreaProvider>
      <ErrorBoundary onReset={() => void initializeFoundation()}>
        {state.status === "loading" ? (
          <View
            style={[
              styles.centered,
              { backgroundColor: fallbackTheme.palette.bg.canvas },
            ]}
          >
            <ActivityIndicator size="large" color={fallbackTheme.palette.brand.primary} />
            <Text style={[styles.statusText, { color: fallbackTheme.palette.text.secondary }]}>
              Preparing offline foundation...
            </Text>
          </View>
        ) : state.status === "error" ? (
          <View
            style={[
              styles.centered,
              { backgroundColor: fallbackTheme.palette.bg.canvas },
            ]}
          >
            <View
              style={[
                styles.errorCard,
                fallbackTheme.elevation,
                {
                  backgroundColor: fallbackTheme.palette.surface.primary,
                  borderRadius: fallbackTheme.radii.editorialSurface,
                },
              ]}
            >
              <Text style={[styles.errorTitle, { color: fallbackTheme.palette.text.primary }]}>
                Storage initialization paused
              </Text>
              <Text style={[styles.statusText, { color: fallbackTheme.palette.text.secondary }]}>
                {state.errorMessage}
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => void initializeFoundation()}
                style={[
                  styles.pillButton,
                  fallbackTheme.elevation,
                  {
                    backgroundColor: fallbackTheme.palette.brand.primary,
                    borderRadius: fallbackTheme.radii.button,
                  },
                ]}
              >
                <Text
                  style={[styles.pillButtonText, { color: fallbackTheme.palette.brand.onPrimary }]}
                >
                  Retry setup
                </Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <MobileFoundationProvider value={servicesValue}>
            <MobileThemeProvider
              themePreference={state.preferences.themeMode}
              locale={state.preferences.uiLocale}
              onChangeTheme={(mode) => void setThemePreference(mode)}
              onChangeLocale={(locale) => void setLocalePreference(locale)}
            >
              <ThemedStackNavigator />
            </MobileThemeProvider>
          </MobileFoundationProvider>
        )}
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    gap: 12,
  },
  errorCard: {
    width: "100%",
    maxWidth: 420,
    padding: 24,
    gap: 12,
    borderWidth: 0,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: "600",
  },
  statusText: {
    fontSize: 15,
    lineHeight: 22,
  },
  pillButton: {
    alignSelf: "flex-start",
    paddingHorizontal: 20,
    paddingVertical: 12,
    minHeight: 44,
    justifyContent: "center",
    borderWidth: 0,
  },
  pillButtonText: {
    fontSize: 15,
    fontWeight: "600",
  },
});
