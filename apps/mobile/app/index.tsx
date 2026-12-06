import type { Locale, ThemeMode } from "@niyyahra/validation";
import { Link } from "expo-router";
import type React from "react";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { SearchFixtureItem } from "../src/db/repositories";
import { useMobileFoundation } from "../src/services/foundation-context";
import { useMobileFoundationTheme } from "../src/theme/ThemeProvider";

const THEME_OPTIONS: readonly ThemeMode[] = ["system", "light", "dark"];
const LOCALE_OPTIONS: readonly { readonly code: Locale; readonly label: string }[] = [
  { code: "en", label: "English" },
  { code: "bn", label: "বাংলা" },
  { code: "ar", label: "العربية" },
];

export default function MobileFoundationHomeScreen(): React.JSX.Element {
  const {
    theme,
    themePreference,
    resolvedTheme,
    locale,
    direction,
    requiresNativeRestartForRtl,
    dictionary,
    onChangeTheme,
    onChangeLocale,
  } = useMobileFoundationTheme();
  const { schemaVersion, pendingOutboxCount, searchFixtures } = useMobileFoundation();

  const [query, setQuery] = useState("STRUCTURAL_TEST_FIXTURE");
  const [results, setResults] = useState<SearchFixtureItem[]>([]);

  useEffect(() => {
    let active = true;
    void searchFixtures(query).then((rows) => {
      if (active) {
        setResults(rows);
      }
    });
    return () => {
      active = false;
    };
  }, [query, searchFixtures]);

  const isRtl = direction === "rtl";

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.palette.bg.canvas }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { padding: theme.spacing["5"] ?? 20, gap: theme.spacing["5"] ?? 20 },
        ]}
      >
        <View style={[styles.headerBlock, isRtl ? styles.alignEnd : styles.alignStart]}>
          <View
            style={[
              styles.badgePill,
              theme.elevation,
              {
                backgroundColor: theme.palette.accent.tint,
                borderRadius: theme.radii.badge,
              },
            ]}
          >
            <Text style={[styles.badgeText, { color: theme.palette.accent.text }]}>
              TASK-10 MOBILE FOUNDATION • SQLite v{schemaVersion}
            </Text>
          </View>
          <Text
            style={[
              styles.editorialTitle,
              { color: theme.palette.text.primary, textAlign: isRtl ? "right" : "left" },
            ]}
          >
            {dictionary.brand.name}
          </Text>
          <Text
            style={[
              styles.editorialSubtitle,
              { color: theme.palette.text.secondary, textAlign: isRtl ? "right" : "left" },
            ]}
          >
            {dictionary.brand.tagline}
          </Text>
        </View>

        <View
          style={[
            styles.editorialSurface,
            theme.elevation,
            {
              backgroundColor: theme.palette.surface.primary,
              borderRadius: theme.radii.editorialSurface,
              padding: theme.spacing["5"] ?? 20,
            },
          ]}
        >
          <Text style={[styles.sectionHeading, { color: theme.palette.text.primary }]}>
            Theme & Surface Tokens ({resolvedTheme})
          </Text>
          <View style={[styles.pillRow, isRtl ? styles.rowReverse : styles.rowNormal]}>
            {THEME_OPTIONS.map((mode) => {
              const selected = themePreference === mode;
              return (
                <Pressable
                  key={mode}
                  accessibilityRole="button"
                  onPress={() => {
                    onChangeTheme(mode);
                  }}
                  style={[
                    styles.pillButton,
                    theme.elevation,
                    {
                      backgroundColor: selected
                        ? theme.palette.brand.primary
                        : theme.palette.surface.subtle,
                      borderRadius: theme.radii.selector,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.pillText,
                      {
                        color: selected
                          ? theme.palette.brand.onPrimary
                          : theme.palette.text.primary,
                      },
                    ]}
                  >
                    {mode}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.sectionHeading, { color: theme.palette.text.primary }]}>
            Language & Direction ({locale.toUpperCase()} • {direction.toUpperCase()})
          </Text>
          <View style={[styles.pillRow, isRtl ? styles.rowReverse : styles.rowNormal]}>
            {LOCALE_OPTIONS.map((item) => {
              const selected = locale === item.code;
              return (
                <Pressable
                  key={item.code}
                  accessibilityRole="button"
                  onPress={() => {
                    onChangeLocale(item.code);
                  }}
                  style={[
                    styles.pillButton,
                    theme.elevation,
                    {
                      backgroundColor: selected
                        ? theme.palette.brand.primary
                        : theme.palette.surface.subtle,
                      borderRadius: theme.radii.selector,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.pillText,
                      {
                        color: selected
                          ? theme.palette.brand.onPrimary
                          : theme.palette.text.primary,
                      },
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {requiresNativeRestartForRtl ? (
            <Text style={[styles.caption, { color: theme.palette.status.infoText }]}>
              RTL layout policy updated; full native layout mirror applies cleanly on next launch.
            </Text>
          ) : null}
        </View>

        <View
          style={[
            styles.editorialSurface,
            theme.elevation,
            {
              backgroundColor: theme.palette.surface.primary,
              borderRadius: theme.radii.editorialSurface,
              padding: theme.spacing["5"] ?? 20,
            },
          ]}
        >
          <Text style={[styles.sectionHeading, { color: theme.palette.text.primary }]}>
            Offline SQLite FTS5 Fixture Search
          </Text>
          <TextInput
            accessibilityLabel="Search offline fixtures"
            value={query}
            onChangeText={setQuery}
            placeholder={dictionary.common.search}
            placeholderTextColor={theme.palette.text.tertiary}
            style={[
              styles.searchInput,
              theme.elevation,
              {
                backgroundColor: theme.palette.surface.subtle,
                color: theme.palette.text.primary,
                borderRadius: theme.radii.inputSingleLine,
                textAlign: isRtl ? "right" : "left",
              },
            ]}
          />
          <Text style={[styles.caption, { color: theme.palette.text.secondary }]}>
            {results.length} fixture matches • Outbox queued: {pendingOutboxCount}
          </Text>
          {results.map((item) => (
            <View
              key={item.itemId}
              style={[
                styles.resultRow,
                theme.elevation,
                {
                  backgroundColor: theme.palette.surface.subtle,
                  borderRadius: theme.radii.editorialSurface,
                },
              ]}
            >
              <Text style={[styles.resultTitle, { color: theme.palette.text.primary }]}>
                {item.title}
              </Text>
              <Text style={[styles.resultBody, { color: theme.palette.text.secondary }]}>
                {item.body}
              </Text>
            </View>
          ))}
        </View>

        <Link href="/foundation-probe" asChild>
          <Pressable
            accessibilityRole="button"
            style={[
              styles.primaryPillCta,
              theme.elevation,
              {
                backgroundColor: theme.palette.brand.primary,
                borderRadius: theme.radii.button,
              },
            ]}
          >
            <Text style={[styles.primaryPillText, { color: theme.palette.brand.onPrimary }]}>
              {dictionary.common.continue}: Domain & Sync Probe
            </Text>
          </Pressable>
        </Link>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  headerBlock: {
    gap: 8,
  },
  alignStart: {
    alignItems: "flex-start",
  },
  alignEnd: {
    alignItems: "flex-end",
  },
  badgePill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 0,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.4,
  },
  editorialTitle: {
    fontSize: 32,
    fontWeight: "700",
    lineHeight: 38,
  },
  editorialSubtitle: {
    fontSize: 16,
    lineHeight: 24,
  },
  editorialSurface: {
    gap: 14,
    borderWidth: 0,
  },
  sectionHeading: {
    fontSize: 17,
    fontWeight: "600",
  },
  pillRow: {
    flexWrap: "wrap",
    gap: 10,
  },
  rowNormal: {
    flexDirection: "row",
  },
  rowReverse: {
    flexDirection: "row-reverse",
  },
  pillButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    minHeight: 44,
    justifyContent: "center",
    borderWidth: 0,
  },
  pillText: {
    fontSize: 14,
    fontWeight: "600",
  },
  caption: {
    fontSize: 13,
    lineHeight: 19,
  },
  searchInput: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    minHeight: 46,
    fontSize: 15,
    borderWidth: 0,
  },
  resultRow: {
    padding: 14,
    gap: 4,
    borderWidth: 0,
  },
  resultTitle: {
    fontSize: 15,
    fontWeight: "600",
  },
  resultBody: {
    fontSize: 13,
    lineHeight: 19,
  },
  primaryPillCta: {
    alignSelf: "flex-start",
    paddingHorizontal: 22,
    paddingVertical: 14,
    minHeight: 48,
    justifyContent: "center",
    borderWidth: 0,
  },
  primaryPillText: {
    fontSize: 15,
    fontWeight: "600",
  },
});
