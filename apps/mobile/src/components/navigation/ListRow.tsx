import type React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useMobileOptionalTheme } from "../../theme/ThemeProvider";

export interface ListRowProps {
  readonly title: string;
  readonly subtitle?: string | undefined;
  readonly leadingSlot?: React.ReactNode | undefined;
  readonly trailingSlot?: React.ReactNode | undefined;
  readonly disabled?: boolean | undefined;
  readonly onPress?: (() => void) | undefined;
  readonly accessibilityLabel?: string | undefined;
  readonly testID?: string | undefined;
}

export function ListRow({
  title,
  subtitle,
  leadingSlot,
  trailingSlot,
  disabled = false,
  onPress,
  accessibilityLabel,
  testID,
}: ListRowProps): React.JSX.Element {
  const { theme, direction, uiFont } = useMobileOptionalTheme();
  const isRtl = direction === "rtl";

  const content = (
    <>
      <View style={[styles.main, isRtl ? styles.rowReverse : styles.rowNormal]}>
        {leadingSlot ?? null}
        <View style={styles.textGroup}>
          <Text
            style={[
              styles.title,
              {
                color: theme.palette.text.primary,
                fontFamily: uiFont("medium"),
                textAlign: isRtl ? "right" : "left",
              },
            ]}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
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
          ) : null}
        </View>
      </View>
      {trailingSlot ? (
        <View style={[styles.trailing, isRtl ? styles.rowReverse : styles.rowNormal]}>
          {trailingSlot}
        </View>
      ) : null}
    </>
  );

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? title}
        accessibilityState={{ disabled }}
        disabled={disabled}
        testID={testID}
        onPress={() => {
          if (!disabled) {
            onPress();
          }
        }}
        style={({ pressed }) => [
          styles.row,
          theme.elevation,
          isRtl ? styles.rowReverse : styles.rowNormal,
          {
            backgroundColor: pressed ? theme.palette.surface.subtle : "transparent",
            opacity: disabled ? 0.45 : 1,
          },
        ]}
      >
        {content}
      </Pressable>
    );
  }

  return (
    <View
      testID={testID}
      style={[styles.row, theme.elevation, isRtl ? styles.rowReverse : styles.rowNormal]}
    >
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    width: "100%",
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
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
  main: {
    flex: 1,
    alignItems: "center",
    gap: 12,
  },
  textGroup: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 15,
    lineHeight: 22,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 19,
  },
  trailing: {
    alignItems: "center",
    gap: 8,
  },
});
