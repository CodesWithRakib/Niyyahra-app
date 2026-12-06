import { Pause, Play, X } from "lucide-react-native";
import type React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useMobileOptionalTheme } from "../../theme/ThemeProvider";

export interface MiniAudioBarProps {
  readonly title: string;
  readonly subtitle: string;
  readonly playing: boolean;
  readonly progressRatio: number;
  readonly onTogglePlay: () => void;
  readonly onExpand?: (() => void) | undefined;
  readonly onClose: () => void;
  readonly testID?: string | undefined;
}

export function MiniAudioBar({
  title,
  subtitle,
  playing,
  progressRatio,
  onTogglePlay,
  onExpand,
  onClose,
  testID,
}: MiniAudioBarProps): React.JSX.Element {
  const { theme, direction, uiFont } = useMobileOptionalTheme();
  const isRtl = direction === "rtl";
  const clampedPercent = Math.min(100, Math.max(0, Math.round(progressRatio * 100)));

  return (
    <View
      testID={testID}
      style={[
        styles.bar,
        theme.elevation,
        {
          backgroundColor: theme.palette.surface.elevated,
          borderRadius: theme.radii.editorialSurface,
        },
      ]}
    >
      <View
        accessibilityElementsHidden
        style={[styles.track, { backgroundColor: theme.palette.surface.subtle }]}
      >
        <View
          style={[
            styles.fill,
            {
              width: `${String(clampedPercent)}%`,
              backgroundColor: theme.palette.brand.primary,
            },
          ]}
        />
      </View>

      <View style={[styles.row, isRtl ? styles.rowReverse : styles.rowNormal]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Open player: ${title}`}
          onPress={onExpand}
          style={styles.infoWrap}
        >
          <Text
            numberOfLines={1}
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
          <Text
            numberOfLines={1}
            style={[
              styles.subtitle,
              {
                color: theme.palette.text.secondary,
                fontFamily: uiFont("regular"),
                textAlign: isRtl ? "right" : "left",
              },
            ]}
          >
            {subtitle}
          </Text>
        </Pressable>

        <View style={[styles.controls, isRtl ? styles.rowReverse : styles.rowNormal]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={playing ? "Pause" : "Play"}
            onPress={onTogglePlay}
            style={[
              styles.circleBtn,
              theme.elevation,
              { backgroundColor: theme.palette.brand.primary },
            ]}
          >
            {playing ? (
              <Pause size={18} color={theme.palette.brand.onPrimary} />
            ) : (
              <Play size={18} color={theme.palette.brand.onPrimary} />
            )}
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close player"
            onPress={onClose}
            style={[
              styles.circleBtn,
              theme.elevation,
              { backgroundColor: theme.palette.surface.subtle },
            ]}
          >
            <X size={18} color={theme.palette.text.primary} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    overflow: "hidden",
    minHeight: 60,
    borderWidth: 0,
  },
  track: {
    height: 2,
    width: "100%",
  },
  fill: {
    height: "100%",
  },
  row: {
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 12,
  },
  rowNormal: {
    flexDirection: "row",
  },
  rowReverse: {
    flexDirection: "row-reverse",
  },
  infoWrap: {
    flex: 1,
    minHeight: 44,
    justifyContent: "center",
  },
  title: {
    fontSize: 15,
    lineHeight: 20,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 18,
  },
  controls: {
    alignItems: "center",
    gap: 8,
  },
  circleBtn: {
    width: 44,
    height: 44,
    borderRadius: 9999,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 0,
  },
});
