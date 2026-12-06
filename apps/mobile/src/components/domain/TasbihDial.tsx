import type React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { useMobileOptionalTheme } from "../../theme/ThemeProvider";
import { calculateProgressFraction } from "./ProgressRing";

export interface TasbihDialProps {
  readonly count: number;
  readonly target: number;
  readonly phraseTitle?: string | undefined;
  readonly roundsLabel?: string | undefined;
  readonly tapButtonLabel?: string | undefined;
  readonly dialSize?: number | undefined;
  readonly onIncrement: () => void;
  readonly testID?: string | undefined;
}

export function TasbihDial({
  count,
  target,
  phraseTitle,
  roundsLabel,
  tapButtonLabel = "Tap to count",
  dialSize = 228,
  onIncrement,
  testID,
}: TasbihDialProps): React.JSX.Element {
  const { theme, uiFont } = useMobileOptionalTheme();
  const safeSize = Math.min(240, Math.max(220, dialSize));
  const strokeWidth = 10;
  const radius = (safeSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const fraction = calculateProgressFraction(count, target);
  const percent = Math.round(fraction * 100);
  const dashOffset = circumference * (1 - fraction);

  return (
    <View
      testID={testID}
      style={[
        styles.wrapper,
        theme.elevation,
        {
          backgroundColor: theme.palette.surface.primary,
          borderRadius: theme.radii.editorialSurface,
        },
      ]}
    >
      <View
        accessibilityRole="progressbar"
        accessibilityLabel={phraseTitle ?? "Tasbih progress"}
        accessibilityValue={{
          min: 0,
          max: Math.max(1, target),
          now: Math.max(0, count),
          text: `${String(count)} of ${String(target)} (${String(percent)}%)`,
        }}
        style={[styles.dialFrame, { width: safeSize, height: safeSize }]}
      >
        <Svg width={safeSize} height={safeSize} viewBox={`0 0 ${String(safeSize)} ${String(safeSize)}`}>
          <Circle
            cx={safeSize / 2}
            cy={safeSize / 2}
            r={radius}
            stroke={theme.palette.surface.subtle}
            strokeWidth={strokeWidth}
            fill="none"
          />
          <Circle
            cx={safeSize / 2}
            cy={safeSize / 2}
            r={radius}
            stroke={
              percent >= 100
                ? theme.palette.accent.decorative
                : theme.palette.brand.primary
            }
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
            transform={`rotate(-90 ${String(safeSize / 2)} ${String(safeSize / 2)})`}
            fill="none"
          />
        </Svg>
        <View style={styles.readout}>
          <Text
            testID={testID ? `${testID}-count` : undefined}
            style={[
              styles.countText,
              { color: theme.palette.text.primary, fontFamily: uiFont("semibold") },
            ]}
          >
            {count}
          </Text>
          <Text
            style={[
              styles.targetText,
              { color: theme.palette.text.secondary, fontFamily: uiFont("regular") },
            ]}
          >
            / {target} ({percent}%)
          </Text>
          {roundsLabel ? (
            <Text
              style={[
                styles.targetText,
                { color: theme.palette.text.secondary, fontFamily: uiFont("regular") },
              ]}
            >
              {roundsLabel}
            </Text>
          ) : null}
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${tapButtonLabel} (${String(count)} of ${String(target)})`}
        testID={testID ? `${testID}-tap` : undefined}
        onPress={onIncrement}
        style={({ pressed }) => [
          styles.tapZone,
          theme.elevation,
          {
            backgroundColor: pressed
              ? theme.palette.brand.primaryHover
              : theme.palette.brand.primary,
            borderRadius: theme.radii.button,
            transform: [{ scale: pressed ? 0.985 : 1 }],
          },
        ]}
      >
        <Text
          style={[
            styles.tapLabel,
            { color: theme.palette.brand.onPrimary, fontFamily: uiFont("semibold") },
          ]}
        >
          {tapButtonLabel}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: "center",
    padding: 20,
    gap: 16,
    borderWidth: 0,
  },
  dialFrame: {
    alignItems: "center",
    justifyContent: "center",
  },
  readout: {
    position: "absolute",
    alignItems: "center",
  },
  countText: {
    fontSize: 56,
    lineHeight: 60,
    fontVariant: ["tabular-nums"],
  },
  targetText: {
    fontSize: 13,
    lineHeight: 19,
    fontVariant: ["tabular-nums"],
  },
  tapZone: {
    width: "100%",
    maxWidth: 320,
    minHeight: 64,
    paddingHorizontal: 24,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 0,
  },
  tapLabel: {
    fontSize: 16,
    lineHeight: 24,
  },
});
