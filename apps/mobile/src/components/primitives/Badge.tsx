import { AlertCircle, CheckCircle2, Clock, Info } from "lucide-react-native";
import type React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useMobileOptionalTheme } from "../../theme/ThemeProvider";

export type BadgeTone = "neutral" | "accent" | "success" | "warning" | "error" | "info";

export interface BadgeProps {
  readonly label: string;
  readonly tone?: BadgeTone;
  readonly icon?: React.ReactNode;
  readonly showDefaultIcon?: boolean;
  readonly testID?: string;
}

export function Badge({
  label,
  tone = "neutral",
  icon,
  showDefaultIcon = true,
  testID,
}: BadgeProps): React.JSX.Element {
  const { theme, uiFont } = useMobileOptionalTheme();

  const paletteMap: Record<BadgeTone, { bg: string; fg: string }> = {
    neutral: { bg: theme.palette.surface.subtle, fg: theme.palette.text.secondary },
    accent: { bg: theme.palette.accent.tint, fg: theme.palette.accent.text },
    success: { bg: theme.palette.status.successBg, fg: theme.palette.status.successText },
    warning: { bg: theme.palette.status.warningBg, fg: theme.palette.status.warningText },
    error: { bg: theme.palette.status.errorBg, fg: theme.palette.status.errorText },
    info: { bg: theme.palette.status.infoBg, fg: theme.palette.status.infoText },
  };

  const colors = paletteMap[tone];

  const defaultIcon = (() => {
    if (!showDefaultIcon) {
      return null;
    }
    switch (tone) {
      case "success":
        return <CheckCircle2 size={14} color={colors.fg} />;
      case "warning":
        return <Clock size={14} color={colors.fg} />;
      case "error":
        return <AlertCircle size={14} color={colors.fg} />;
      case "info":
        return <Info size={14} color={colors.fg} />;
      default:
        return null;
    }
  })();

  const renderedIcon = icon ?? defaultIcon;

  return (
    <View
      testID={testID}
      style={[
        styles.badge,
        theme.elevation,
        {
          backgroundColor: colors.bg,
          borderRadius: theme.radii.badge,
        },
      ]}
    >
      {renderedIcon}
      <Text style={[styles.label, { color: colors.fg, fontFamily: uiFont("semibold") }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignSelf: "flex-start",
    alignItems: "center",
    gap: 6,
    minHeight: 28,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderWidth: 0,
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.5,
  },
});
