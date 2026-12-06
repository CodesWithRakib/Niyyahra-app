import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from "lucide-react-native";
import type React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useMobileOptionalTheme } from "../../theme/ThemeProvider";

export type NotificationBannerTone = "info" | "warning" | "error" | "success";

export interface NotificationBannerProps {
  readonly title?: string;
  readonly message: string;
  readonly tone?: NotificationBannerTone;
  readonly dismissible?: boolean;
  readonly dismissLabel?: string;
  readonly onDismiss?: () => void;
  readonly testID?: string;
}

export function NotificationBanner({
  title,
  message,
  tone = "info",
  dismissible = false,
  dismissLabel = "Dismiss notification",
  onDismiss,
  testID,
}: NotificationBannerProps): React.JSX.Element {
  const { theme, direction, uiFont } = useMobileOptionalTheme();
  const isRtl = direction === "rtl";

  const toneColors: Record<NotificationBannerTone, { bg: string; fg: string }> = {
    info: { bg: theme.palette.status.infoBg, fg: theme.palette.status.infoText },
    success: { bg: theme.palette.status.successBg, fg: theme.palette.status.successText },
    warning: { bg: theme.palette.status.warningBg, fg: theme.palette.status.warningText },
    error: { bg: theme.palette.status.errorBg, fg: theme.palette.status.errorText },
  };
  const colors = toneColors[tone];

  const icon = (() => {
    switch (tone) {
      case "success":
        return <CheckCircle2 size={20} color={colors.fg} />;
      case "warning":
        return <TriangleAlert size={20} color={colors.fg} />;
      case "error":
        return <AlertCircle size={20} color={colors.fg} />;
      default:
        return <Info size={20} color={colors.fg} />;
    }
  })();

  return (
    <View
      accessibilityRole={tone === "error" || tone === "warning" ? "alert" : "text"}
      accessibilityLiveRegion={tone === "error" || tone === "warning" ? "assertive" : "polite"}
      testID={testID}
      style={[
        styles.banner,
        theme.elevation,
        isRtl ? styles.rowReverse : styles.rowNormal,
        { backgroundColor: colors.bg },
      ]}
    >
      <View style={[styles.body, isRtl ? styles.rowReverse : styles.rowNormal]}>
        {icon}
        <View style={styles.textGroup}>
          {title ? (
            <Text
              style={[
                styles.title,
                { color: colors.fg, fontFamily: uiFont("semibold"), textAlign: isRtl ? "right" : "left" },
              ]}
            >
              {title}
            </Text>
          ) : null}
          <Text
            style={[
              styles.message,
              { color: colors.fg, fontFamily: uiFont("regular"), textAlign: isRtl ? "right" : "left" },
            ]}
          >
            {message}
          </Text>
        </View>
      </View>
      {dismissible && onDismiss ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={dismissLabel}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          onPress={onDismiss}
          style={styles.dismissBtn}
        >
          <X size={18} color={colors.fg} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
    padding: 16,
    borderRadius: 16,
    borderWidth: 0,
  },
  rowNormal: {
    flexDirection: "row",
  },
  rowReverse: {
    flexDirection: "row-reverse",
  },
  body: {
    flex: 1,
    alignItems: "flex-start",
    gap: 12,
  },
  textGroup: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontSize: 15,
    lineHeight: 20,
  },
  message: {
    fontSize: 13,
    lineHeight: 19,
  },
  dismissBtn: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9999,
  },
});
