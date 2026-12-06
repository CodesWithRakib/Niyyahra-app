import type React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useMobileOptionalTheme } from "../../theme/ThemeProvider";

export function formatPlaybackSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export interface AudioScrubberProps {
  readonly positionSeconds: number;
  readonly durationSeconds: number;
  readonly onSeek: (nextSeconds: number) => void;
  readonly accessibilityLabel?: string | undefined;
  readonly testID?: string | undefined;
}

export function AudioScrubber({
  positionSeconds,
  durationSeconds,
  onSeek,
  accessibilityLabel = "Audio playback position",
  testID,
}: AudioScrubberProps): React.JSX.Element {
  const { theme, uiFont } = useMobileOptionalTheme();
  const safeDuration = Math.max(0, durationSeconds);
  const safePosition = Math.min(safeDuration, Math.max(0, positionSeconds));
  const percent = safeDuration > 0 ? Math.round((safePosition / safeDuration) * 100) : 0;

  return (
    <View
      testID={testID}
      style={[styles.wrapper, { direction: "ltr" }]}
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{
        min: 0,
        max: safeDuration,
        now: safePosition,
        text: `${formatPlaybackSeconds(safePosition)} of ${formatPlaybackSeconds(safeDuration)}`,
      }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(event) => {
        if (event.nativeEvent.actionName === "increment") {
          onSeek(Math.min(safeDuration, safePosition + 10));
        } else if (event.nativeEvent.actionName === "decrement") {
          onSeek(Math.max(0, safePosition - 10));
        }
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Seek timeline (${String(percent)}%)`}
        onPress={() => {
          const step = Math.min(safeDuration, safePosition + 10);
          onSeek(step);
        }}
        style={styles.trackHitArea}
      >
        <View
          style={[
            styles.track,
            theme.elevation,
            { backgroundColor: theme.palette.surface.subtle },
          ]}
        >
          <View
            style={[
              styles.fill,
              {
                width: `${String(percent)}%`,
                backgroundColor: theme.palette.brand.primary,
              },
            ]}
          />
        </View>
      </Pressable>
      <View style={styles.timesRow}>
        <Text
          style={[
            styles.timeText,
            { color: theme.palette.text.secondary, fontFamily: uiFont("regular") },
          ]}
        >
          {formatPlaybackSeconds(safePosition)}
        </Text>
        <Text
          style={[
            styles.timeText,
            { color: theme.palette.text.secondary, fontFamily: uiFont("regular") },
          ]}
        >
          {formatPlaybackSeconds(safeDuration)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    gap: 8,
  },
  trackHitArea: {
    minHeight: 36,
    justifyContent: "center",
  },
  track: {
    height: 6,
    borderRadius: 9999,
    overflow: "hidden",
    borderWidth: 0,
  },
  fill: {
    height: "100%",
    borderRadius: 9999,
  },
  timesRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  timeText: {
    fontSize: 13,
    lineHeight: 19,
    fontVariant: ["tabular-nums"],
  },
});
