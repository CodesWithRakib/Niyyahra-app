import { calculateDailyPrayerTimes, calculateQiblaBearing, gregorianToHijri } from "@niyyahra/domain";
import { formatLocaleNumber } from "@niyyahra/i18n";
import { Link, router } from "expo-router";
import type React from "react";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { createMobileApiClient } from "../src/services/api";
import { useMobileFoundation } from "../src/services/foundation-context";
import { useMobileFoundationTheme } from "../src/theme/ThemeProvider";

export default function MobileFoundationProbeScreen(): React.JSX.Element {
  const { theme, locale, dictionary } = useMobileFoundationTheme();
  const { pendingOutboxCount, enqueueProbeMutation } = useMobileFoundation();
  const [apiStatus, setApiStatus] = useState<string>("Not checked (offline-first ready)");

  const domainSample = useMemo(() => {
    const now = new Date();
    const times = calculateDailyPrayerTimes(now, {
      latitude: 23.8103,
      longitude: 90.4125,
      calcMethod: "KARACHI",
      madhhab: "HANAFI",
      highLatitudeRule: "MIDDLE_OF_THE_NIGHT",
    });
    const qibla = calculateQiblaBearing(23.8103, 90.4125);
    const hijri = gregorianToHijri(now, 0);
    return {
      fajrIso: times.fajr.toISOString(),
      qiblaDegrees: formatLocaleNumber(Math.round(qibla.bearingDegrees), locale),
      hijriLabel: `${String(hijri.year)}-${String(hijri.month)}-${String(hijri.day)}`,
    };
  }, [locale]);

  const checkHealthEndpoint = async (): Promise<void> => {
    try {
      const client = createMobileApiClient({ mode: "guest" });
      const health = await client.health.ready();
      setApiStatus(`Backend ${health.status} (DB: ${health.database})`);
    } catch (err) {
      setApiStatus(err instanceof Error ? err.message : "Offline or backend unreachable");
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.palette.bg.canvas }]}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { padding: theme.spacing["5"] ?? 20, gap: theme.spacing["4"] ?? 16 },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            router.back();
          }}
          style={[
            styles.backPill,
            theme.elevation,
            {
              backgroundColor: theme.palette.surface.subtle,
              borderRadius: theme.radii.button,
            },
          ]}
        >
          <Text style={[styles.backText, { color: theme.palette.text.primary }]}>
            {dictionary.common.back}
          </Text>
        </Pressable>

        <Text style={[styles.title, { color: theme.palette.text.primary }]}>
          Domain, Sync & API Client Probe
        </Text>

        <View
          style={[
            styles.surface,
            theme.elevation,
            {
              backgroundColor: theme.palette.surface.primary,
              borderRadius: theme.radii.editorialSurface,
            },
          ]}
        >
          <Text style={[styles.rowTitle, { color: theme.palette.text.primary }]}>
            Offline @niyyahra/domain Calculation (Dhaka)
          </Text>
          <Text style={[styles.rowMeta, { color: theme.palette.text.secondary }]}>
            Qibla: {domainSample.qiblaDegrees}° • Hijri: {domainSample.hijriLabel}
          </Text>
          <Text style={[styles.rowMeta, { color: theme.palette.text.secondary }]}>
            Fajr UTC: {domainSample.fajrIso}
          </Text>
        </View>

        <View
          style={[
            styles.surface,
            theme.elevation,
            {
              backgroundColor: theme.palette.surface.primary,
              borderRadius: theme.radii.editorialSurface,
            },
          ]}
        >
          <Text style={[styles.rowTitle, { color: theme.palette.text.primary }]}>
            SQLite Sync Outbox & Guest API Client
          </Text>
          <Text style={[styles.rowMeta, { color: theme.palette.text.secondary }]}>
            Pending local mutations: {pendingOutboxCount}
          </Text>
          <Text style={[styles.rowMeta, { color: theme.palette.text.secondary }]}>
            API health status: {apiStatus}
          </Text>

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              onPress={() => void enqueueProbeMutation()}
              style={[
                styles.actionPill,
                theme.elevation,
                {
                  backgroundColor: theme.palette.brand.primary,
                  borderRadius: theme.radii.button,
                },
              ]}
            >
              <Text style={[styles.actionText, { color: theme.palette.brand.onPrimary }]}>
                Queue probe mutation
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => void checkHealthEndpoint()}
              style={[
                styles.actionPill,
                theme.elevation,
                {
                  backgroundColor: theme.palette.surface.subtle,
                  borderRadius: theme.radii.button,
                },
              ]}
            >
              <Text style={[styles.actionText, { color: theme.palette.text.primary }]}>
                Probe /health
              </Text>
            </Pressable>

            <Link href="/components-preview" asChild>
              <Pressable
                accessibilityRole="button"
                style={[
                  styles.actionPill,
                  theme.elevation,
                  {
                    backgroundColor: theme.palette.surface.subtle,
                    borderRadius: theme.radii.button,
                  },
                ]}
              >
                <Text style={[styles.actionText, { color: theme.palette.text.primary }]}>
                  Component Playground
                </Text>
              </Pressable>
            </Link>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    paddingBottom: 40,
  },
  backPill: {
    alignSelf: "flex-start",
    paddingHorizontal: 18,
    paddingVertical: 10,
    minHeight: 44,
    justifyContent: "center",
    borderWidth: 0,
  },
  backText: {
    fontSize: 14,
    fontWeight: "600",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
  },
  surface: {
    padding: 20,
    gap: 10,
    borderWidth: 0,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  rowMeta: {
    fontSize: 14,
    lineHeight: 20,
  },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    paddingTop: 4,
  },
  actionPill: {
    paddingHorizontal: 18,
    paddingVertical: 11,
    minHeight: 44,
    justifyContent: "center",
    borderWidth: 0,
  },
  actionText: {
    fontSize: 14,
    fontWeight: "600",
  },
});
