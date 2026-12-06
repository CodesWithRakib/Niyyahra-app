import type React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { useMobileOptionalTheme } from "../../theme/ThemeProvider";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "destructive";
export type ButtonSize = "md" | "sm";

export interface ButtonProps {
  readonly label: string;
  readonly variant?: ButtonVariant | undefined;
  readonly size?: ButtonSize | undefined;
  readonly loading?: boolean | undefined;
  readonly disabled?: boolean | undefined;
  readonly fullWidth?: boolean | undefined;
  readonly leadingIcon?: React.ReactNode | undefined;
  readonly trailingIcon?: React.ReactNode | undefined;
  readonly accessibilityLabel?: string | undefined;
  readonly testID?: string | undefined;
  readonly style?: StyleProp<ViewStyle> | undefined;
  readonly onPress?: (() => void) | undefined;
}

export function Button({
  label,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  fullWidth = false,
  leadingIcon,
  trailingIcon,
  accessibilityLabel,
  testID,
  style,
  onPress,
}: ButtonProps): React.JSX.Element {
  const { theme, uiFont } = useMobileOptionalTheme();
  const isDisabled = disabled || loading;

  const paletteMap: Record<ButtonVariant, { bg: string; fg: string; pressedBg: string }> = {
    primary: {
      bg: theme.palette.brand.primary,
      fg: theme.palette.brand.onPrimary,
      pressedBg: theme.palette.brand.primaryHover,
    },
    secondary: {
      bg: theme.palette.surface.muted,
      fg: theme.palette.text.primary,
      pressedBg: theme.palette.surface.subtle,
    },
    ghost: {
      bg: "transparent",
      fg: theme.palette.brand.primary,
      pressedBg: theme.palette.surface.subtle,
    },
    destructive: {
      bg: theme.palette.status.errorBg,
      fg: theme.palette.status.errorText,
      pressedBg: theme.palette.status.errorBg,
    },
  };

  const colors = paletteMap[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      hitSlop={size === "sm" ? { top: 6, bottom: 6, left: 6, right: 6 } : undefined}
      testID={testID}
      onPress={() => {
        if (!isDisabled) {
          onPress?.();
        }
      }}
      style={({ pressed }) => [
        styles.base,
        theme.elevation,
        size === "sm" ? styles.sizeSm : styles.sizeMd,
        fullWidth ? styles.fullWidth : styles.selfStart,
        {
          backgroundColor: pressed ? colors.pressedBg : colors.bg,
          borderRadius: theme.radii.button,
          opacity: isDisabled ? 0.45 : pressed ? 0.9 : 1,
          transform: [{ scale: pressed && !isDisabled ? 0.985 : 1 }],
        },
        style,
      ]}
    >
      <View style={[styles.contentRow, { opacity: loading ? 0 : 1 }]}>
        {leadingIcon ?? null}
        <Text
          style={[
            size === "sm" ? styles.labelSm : styles.labelMd,
            { color: colors.fg, fontFamily: uiFont("semibold") },
          ]}
        >
          {label}
        </Text>
        {trailingIcon ?? null}
      </View>
      {loading ? (
        <View style={styles.spinnerOverlay} pointerEvents="none">
          <ActivityIndicator size="small" color={colors.fg} testID={testID ? `${testID}-spinner` : undefined} />
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 0,
  },
  selfStart: {
    alignSelf: "flex-start",
  },
  fullWidth: {
    width: "100%",
  },
  sizeMd: {
    minHeight: 48,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  sizeSm: {
    minHeight: 36,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  contentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  labelMd: {
    fontSize: 15,
    lineHeight: 22,
  },
  labelSm: {
    fontSize: 13,
    lineHeight: 19,
  },
  spinnerOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
  },
});
