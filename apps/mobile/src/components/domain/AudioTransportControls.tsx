import { Pause, Play, RotateCcw, RotateCw } from "lucide-react-native";
import type React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useMobileOptionalTheme } from "../../theme/ThemeProvider";

export interface AudioTransportControlsProps {
  readonly playing: boolean;
  readonly onTogglePlay: () => void;
  readonly onSeekDelta: (deltaSeconds: number) => void;
  readonly playLabel?: string | undefined;
  readonly pauseLabel?: string | undefined;
  readonly back10Label?: string | undefined;
  readonly forward10Label?: string | undefined;
  readonly testID?: string | undefined;
}

export function AudioTransportControls({
  playing,
  onTogglePlay,
  onSeekDelta,
  playLabel = "Play",
  pauseLabel = "Pause",
  back10Label = "Seek backward 10 seconds",
  forward10Label = "Seek forward 10 seconds",
  testID,
}: AudioTransportControlsProps): React.JSX.Element {
  const { theme } = useMobileOptionalTheme();

  return (
    <View testID={testID} style={[styles.row, { direction: "ltr" }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={back10Label}
        onPress={() => {
          onSeekDelta(-10);
        }}
        style={[
          styles.roundBtn,
          theme.elevation,
          { backgroundColor: theme.palette.surface.subtle },
        ]}
      >
        <RotateCcw size={18} color={theme.palette.text.primary} />
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={playing ? pauseLabel : playLabel}
        onPress={onTogglePlay}
        style={[
          styles.roundBtn,
          styles.playBtn,
          theme.elevation,
          { backgroundColor: theme.palette.brand.primary },
        ]}
      >
        {playing ? (
          <Pause size={22} color={theme.palette.brand.onPrimary} />
        ) : (
          <Play size={22} color={theme.palette.brand.onPrimary} />
        )}
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={forward10Label}
        onPress={() => {
          onSeekDelta(10);
        }}
        style={[
          styles.roundBtn,
          theme.elevation,
          { backgroundColor: theme.palette.surface.subtle },
        ]}
      >
        <RotateCw size={18} color={theme.palette.text.primary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignSelf: "center",
    alignItems: "center",
    gap: 16,
  },
  roundBtn: {
    width: 48,
    height: 48,
    borderRadius: 9999,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 0,
  },
  playBtn: {
    width: 56,
    height: 56,
  },
});
