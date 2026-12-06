import type React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useMobileOptionalTheme } from "../../theme/ThemeProvider";
import { Badge, type BadgeTone } from "../primitives/Badge";

export interface PrayerTimeRowProps {
  readonly name: string;
  readonly timeLabel: string;
  readonly statusLabel?: string | undefined;
  readonly statusTone?: BadgeTone | undefined;
  readonly active?: boolean | undefined;
  readonly testID?: string | undefined;
}

export function PrayerTimeRow({
  name,
  timeLabel,
  statusLabel,
  statusTone = "neutral",
  active = false,
  testID,
}: PrayerTimeRowProps): React.JSX.Element {
  const { theme, direction, uiFont } = useMobileOptionalTheme();
  const isRtl = direction === "rtl";

  return (
    <View
      testID={testID}
      style={[
        styles.row,
        theme.elevation,
        isRtl ? styles.rowReverse : styles.rowNormal,
        {
          backgroundColor: active ? theme.palette.accent.tint : theme.palette.surface.primary,
          borderRadius: theme.radii.editorialSurface,
        },
      ]}
    >
      <View style={[styles.left, isRtl ? styles.rowReverse : styles.rowNormal]}>
        {active ? (
          <View
            style={[styles.accentBar, { backgroundColor: theme.palette.accent.decorative }]}
          />
        ) : null}
        <Text
          style={[
            styles.name,
            { color: theme.palette.text.primary, fontFamily: uiFont("semibold") },
          ]}
        >
          {name}
        </Text>
      </View>
      <View style={[styles.right, isRtl ? styles.rowReverse : styles.rowNormal]}>
        {statusLabel ? <Badge label={statusLabel} tone={statusTone} /> : null}
        <Text
          style={[
            styles.time,
            { color: theme.palette.text.primary, fontFamily: uiFont("semibold") },
          ]}
        >
          {timeLabel}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    borderWidth: 0,
  },
  rowNormal: {
    flexDirection: "row",
  },
  rowReverse: {
    flexDirection: "row-reverse",
  },
  left: {
    alignItems: "center",
    gap: 12,
  },
  accentBar: {
    width: 3,
    height: 24,
    borderRadius: 9999,
  },
  name: {
    fontSize: 15,
    lineHeight: 22,
  },
  right: {
    alignItems: "center",
    gap: 10,
  },
  time: {
    fontSize: 15,
    lineHeight: 22,
    fontVariant: ["tabular-nums"],
  },
});
