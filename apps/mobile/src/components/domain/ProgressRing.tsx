import type React from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { useMobileOptionalTheme } from "../../theme/ThemeProvider";

export function calculateProgressFraction(value: number, total: number): number {
  if (total <= 0) {
    return 0;
  }
  return Math.min(1, Math.max(0, value / total));
}

export interface ProgressRingProps {
  readonly value: number;
  readonly max: number;
  readonly size?: number | undefined;
  readonly strokeWidth?: number | undefined;
  readonly label?: string | undefined;
  readonly accessibilityLabel?: string | undefined;
  readonly testID?: string | undefined;
}

export function ProgressRing({
  value,
  max,
  size = 64,
  strokeWidth = 6,
  label,
  accessibilityLabel = "Progress",
  testID,
}: ProgressRingProps): React.JSX.Element {
  const { theme, uiFont } = useMobileOptionalTheme();
  const safeMax = Math.max(1, max);
  const safeValue = Math.min(safeMax, Math.max(0, value));
  const fraction = calculateProgressFraction(safeValue, safeMax);
  const percent = Math.round(fraction * 100);

  const radius = Math.max(4, (size - strokeWidth) / 2);
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - fraction);

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: safeMax, now: safeValue, text: `${String(percent)}%` }}
      testID={testID}
      style={styles.wrapper}
    >
      <Svg width={size} height={size} viewBox={`0 0 ${String(size)} ${String(size)}`}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={theme.palette.surface.subtle}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={theme.palette.brand.primary}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          transform={`rotate(-90 ${String(size / 2)} ${String(size / 2)})`}
          fill="none"
        />
      </Svg>
      <Text
        style={[
          styles.label,
          { color: theme.palette.text.secondary, fontFamily: uiFont("medium") },
        ]}
      >
        {label ?? `${String(percent)}%`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignSelf: "flex-start",
    alignItems: "center",
    gap: 8,
  },
  label: {
    fontSize: 13,
    lineHeight: 19,
    fontVariant: ["tabular-nums"],
  },
});
