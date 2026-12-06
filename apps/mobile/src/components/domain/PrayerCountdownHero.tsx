import type React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useMobileOptionalTheme } from "../../theme/ThemeProvider";

export interface PrayerHeroStripItem {
  readonly id: string;
  readonly name: string;
  readonly timeLabel: string;
  readonly isNext?: boolean | undefined;
}

export interface PrayerCountdownHeroProps {
  readonly nextPrayerName: string;
  readonly countdownText: string;
  readonly locationLabel?: string | undefined;
  readonly eyebrowLabel?: string | undefined;
  readonly statusAnnouncement?: string | undefined;
  readonly prayers?: readonly PrayerHeroStripItem[] | undefined;
  readonly testID?: string | undefined;
}

export function PrayerCountdownHero({
  nextPrayerName,
  countdownText,
  locationLabel,
  eyebrowLabel = "NEXT PRAYER",
  statusAnnouncement,
  prayers = [],
  testID,
}: PrayerCountdownHeroProps): React.JSX.Element {
  const { theme, resolvedTheme, direction, uiFont } = useMobileOptionalTheme();
  const isRtl = direction === "rtl";
  const isDark = resolvedTheme === "dark";

  const heroBg = isDark ? theme.palette.surface.primary : theme.palette.brand.primary;
  const heroFg = isDark ? theme.palette.text.primary : theme.palette.brand.onPrimary;
  const heroAccent = isDark ? theme.palette.brand.primary : theme.palette.accent.decorative;
  const stripBg = isDark ? theme.palette.surface.muted : "rgba(255, 252, 245, 0.12)";

  return (
    <View
      accessibilityLabel={`${nextPrayerName} countdown`}
      testID={testID}
      style={[
        styles.hero,
        theme.elevation,
        {
          backgroundColor: heroBg,
          borderRadius: theme.radii.editorialSurface,
        },
      ]}
    >
      <View style={[styles.headerRow, isRtl ? styles.rowReverse : styles.rowNormal]}>
        <Text style={[styles.eyebrow, { color: heroFg, fontFamily: uiFont("semibold") }]}>
          {eyebrowLabel}
        </Text>
        {locationLabel ? (
          <Text style={[styles.location, { color: heroFg, fontFamily: uiFont("regular") }]}>
            {locationLabel}
          </Text>
        ) : null}
      </View>

      <Text
        accessibilityRole="header"
        style={[
          styles.prayerTitle,
          { color: heroFg, fontFamily: uiFont("semibold"), textAlign: isRtl ? "right" : "left" },
        ]}
      >
        {nextPrayerName}
      </Text>

      <Text
        accessibilityLiveRegion="none"
        testID={testID ? `${testID}-timer` : undefined}
        style={[
          styles.countdown,
          {
            color: heroAccent,
            fontFamily: uiFont("semibold"),
            textAlign: isRtl ? "right" : "left",
          },
        ]}
      >
        {countdownText}
      </Text>

      {statusAnnouncement ? (
        <Text
          accessibilityLiveRegion="polite"
          style={[styles.announcement, { color: heroFg, fontFamily: uiFont("regular") }]}
        >
          {statusAnnouncement}
        </Text>
      ) : null}

      {prayers.length > 0 ? (
        <View style={[styles.strip, isRtl ? styles.rowReverse : styles.rowNormal]}>
          {prayers.map((item) => (
            <View
              key={item.id}
              style={[
                styles.stripPill,
                theme.elevation,
                { backgroundColor: stripBg, borderRadius: theme.radii.badge },
              ]}
            >
              <Text style={[styles.stripText, { color: heroFg, fontFamily: uiFont("semibold") }]}>
                {item.name}
              </Text>
              <Text style={[styles.stripText, styles.tabular, { color: heroFg, fontFamily: uiFont("regular") }]}>
                {item.timeLabel}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    padding: 24,
    gap: 12,
    borderWidth: 0,
  },
  headerRow: {
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "baseline",
    gap: 8,
  },
  rowNormal: {
    flexDirection: "row",
  },
  rowReverse: {
    flexDirection: "row-reverse",
  },
  eyebrow: {
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.5,
    opacity: 0.85,
  },
  location: {
    fontSize: 13,
    lineHeight: 19,
    opacity: 0.85,
  },
  prayerTitle: {
    fontSize: 26,
    lineHeight: 34,
  },
  countdown: {
    fontSize: 32,
    lineHeight: 40,
    fontVariant: ["tabular-nums"],
  },
  announcement: {
    fontSize: 13,
    lineHeight: 19,
    opacity: 0.9,
  },
  strip: {
    flexWrap: "wrap",
    gap: 8,
  },
  stripPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 0,
  },
  stripText: {
    fontSize: 13,
    lineHeight: 18,
  },
  tabular: {
    fontVariant: ["tabular-nums"],
  },
});
