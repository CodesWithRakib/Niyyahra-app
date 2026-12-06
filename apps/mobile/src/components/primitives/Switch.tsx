import type React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useMobileOptionalTheme } from "../../theme/ThemeProvider";

export interface SwitchProps {
  readonly checked: boolean;
  readonly onCheckedChange: (checked: boolean) => void;
  readonly label?: string;
  readonly disabled?: boolean;
  readonly accessibilityLabel?: string;
  readonly testID?: string;
}

export function Switch({
  checked,
  onCheckedChange,
  label,
  disabled = false,
  accessibilityLabel,
  testID,
}: SwitchProps): React.JSX.Element {
  const { theme, direction, uiFont } = useMobileOptionalTheme();
  const isRtl = direction === "rtl";

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel ?? label ?? "Toggle"}
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      testID={testID}
      onPress={() => {
        if (!disabled) {
          onCheckedChange(!checked);
        }
      }}
      style={[
        styles.control,
        isRtl ? styles.rowReverse : styles.rowNormal,
        { opacity: disabled ? 0.45 : 1 },
      ]}
    >
      <View
        style={[
          styles.track,
          theme.elevation,
          {
            backgroundColor: checked
              ? theme.palette.brand.primary
              : theme.palette.surface.muted,
            borderRadius: theme.radii.selector,
          },
        ]}
      >
        <View
          testID={testID ? `${testID}-thumb` : undefined}
          style={[
            styles.thumb,
            theme.elevation,
            {
              backgroundColor: theme.palette.brand.onPrimary,
              transform: [{ translateX: checked ? (isRtl ? -20 : 20) : 0 }],
            },
          ]}
        />
      </View>
      {label ? (
        <Text style={[styles.label, { color: theme.palette.text.primary, fontFamily: uiFont("regular") }]}>
          {label}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  control: {
    alignSelf: "flex-start",
    alignItems: "center",
    minHeight: 48,
    gap: 12,
  },
  rowNormal: {
    flexDirection: "row",
  },
  rowReverse: {
    flexDirection: "row-reverse",
  },
  track: {
    width: 48,
    height: 28,
    padding: 3,
    justifyContent: "center",
    borderWidth: 0,
  },
  thumb: {
    width: 22,
    height: 22,
    borderRadius: 9999,
    borderWidth: 0,
  },
  label: {
    fontSize: 15,
    lineHeight: 22,
  },
});
