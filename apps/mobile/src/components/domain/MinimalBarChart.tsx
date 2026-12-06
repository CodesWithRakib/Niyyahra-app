import type React from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { G, Rect } from "react-native-svg";
import { useMobileOptionalTheme } from "../../theme/ThemeProvider";

export interface MinimalBarDatum {
  readonly id: string;
  readonly label: string;
  readonly value: number;
  readonly valueText?: string | undefined;
}

export interface MinimalBarChartProps {
  readonly title?: string | undefined;
  readonly data: readonly MinimalBarDatum[];
  readonly maxValue?: number | undefined;
  readonly height?: number | undefined;
  readonly testID?: string | undefined;
}

export function MinimalBarChart({
  title,
  data,
  maxValue,
  height = 120,
  testID,
}: MinimalBarChartProps): React.JSX.Element {
  const { theme, direction, uiFont } = useMobileOptionalTheme();
  const isRtl = direction === "rtl";
  const computedMax = Math.max(
    1,
    maxValue ?? data.reduce((acc, item) => Math.max(acc, item.value), 1)
  );
  const count = Math.max(1, data.length);
  const svgWidth = count * 40;
  const barWidth = 16;

  return (
    <View
      testID={testID}
      accessibilityLabel={title ?? "Progress chart"}
      style={[
        styles.wrapper,
        theme.elevation,
        {
          backgroundColor: theme.palette.surface.primary,
          borderRadius: theme.radii.editorialSurface,
        },
      ]}
    >
      {title ? (
        <Text
          style={[
            styles.title,
            {
              color: theme.palette.text.primary,
              fontFamily: uiFont("semibold"),
              textAlign: isRtl ? "right" : "left",
            },
          ]}
        >
          {title}
        </Text>
      ) : null}

      <Svg
        width="100%"
        height={height}
        viewBox={`0 0 ${String(svgWidth)} ${String(height)}`}
        accessibilityLabel={data.map((d) => `${d.label}: ${d.valueText ?? String(d.value)}`).join(", ")}
      >
        {data.map((item, idx) => {
          const x = idx * 40 + (40 - barWidth) / 2;
          const clamped = Math.min(computedMax, Math.max(0, item.value));
          const fillHeight = Math.round((clamped / computedMax) * (height - 8));
          const y = height - fillHeight;
          const capRadius = barWidth / 2;

          return (
            <G key={item.id} transform={`translate(${String(x)}, 0)`}>
              <Rect
                width={barWidth}
                height={height}
                rx={capRadius}
                fill={theme.palette.surface.subtle}
              />
              {fillHeight > 0 ? (
                <Rect
                  transform={`translate(0, ${String(y)})`}
                  width={barWidth}
                  height={fillHeight}
                  rx={capRadius}
                  fill={theme.palette.brand.primary}
                />
              ) : null}
            </G>
          );
        })}
      </Svg>

      <View style={styles.labelsRow}>
        {data.map((item) => (
          <View key={item.id} style={styles.labelCell}>
            <Text
              style={[
                styles.valueText,
                { color: theme.palette.text.primary, fontFamily: uiFont("semibold") },
              ]}
            >
              {item.valueText ?? item.value}
            </Text>
            <Text
              style={[
                styles.labelText,
                { color: theme.palette.text.secondary, fontFamily: uiFont("medium") },
              ]}
            >
              {item.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    padding: 20,
    gap: 12,
    borderWidth: 0,
  },
  title: {
    fontSize: 15,
    lineHeight: 22,
  },
  labelsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  labelCell: {
    flex: 1,
    alignItems: "center",
  },
  valueText: {
    fontSize: 13,
    lineHeight: 19,
    fontVariant: ["tabular-nums"],
  },
  labelText: {
    fontSize: 12,
    lineHeight: 16,
  },
});
