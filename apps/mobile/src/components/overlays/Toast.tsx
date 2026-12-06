import { X } from "lucide-react-native";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useMobileOptionalTheme } from "../../theme/ThemeProvider";

export interface ToastProps {
  readonly open: boolean;
  readonly message: string;
  readonly tone?: "elevated" | "inverse" | undefined;
  readonly actionLabel?: string | undefined;
  readonly onAction?: (() => void) | undefined;
  readonly durationMs?: number | undefined;
  readonly onDismiss: () => void;
  readonly dismissLabel?: string | undefined;
  readonly testID?: string | undefined;
}

export function Toast({
  open,
  message,
  tone = "elevated",
  actionLabel,
  onAction,
  durationMs,
  onDismiss,
  dismissLabel = "Dismiss message",
  testID,
}: ToastProps): React.JSX.Element | null {
  const { theme, direction, uiFont } = useMobileOptionalTheme();
  const [paused, setPaused] = useState(false);
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;

  const isRtl = direction === "rtl";
  const effectiveDuration = durationMs ?? (actionLabel && onAction ? 5000 : 3500);

  useEffect(() => {
    if (!open || paused || effectiveDuration <= 0) {
      return;
    }
    const timer = setTimeout(() => {
      onDismissRef.current();
    }, effectiveDuration);
    return () => {
      clearTimeout(timer);
    };
  }, [effectiveDuration, open, paused]);

  if (!open) {
    return null;
  }

  const isInverse = tone === "inverse";
  const bg = isInverse ? theme.palette.brand.primary : theme.palette.surface.elevated;
  const fg = isInverse ? theme.palette.brand.onPrimary : theme.palette.text.primary;

  return (
    <View
      accessibilityLiveRegion="polite"
      testID={testID}
      style={[
        styles.pill,
        theme.elevation,
        isRtl ? styles.rowReverse : styles.rowNormal,
        {
          backgroundColor: bg,
          borderRadius: theme.radii.button,
        },
      ]}
    >
      <Text
        style={[
          styles.message,
          { color: fg, fontFamily: uiFont("medium"), textAlign: isRtl ? "right" : "left" },
        ]}
      >
        {message}
      </Text>
      {actionLabel && onAction ? (
        <Pressable
          accessibilityRole="button"
          onPressIn={() => {
            setPaused(true);
          }}
          onPressOut={() => {
            setPaused(false);
          }}
          onPress={() => {
            onAction();
            onDismiss();
          }}
          style={[
            styles.actionPill,
            theme.elevation,
            {
              backgroundColor: theme.palette.accent.tint,
              borderRadius: theme.radii.button,
            },
          ]}
        >
          <Text
            style={[
              styles.actionText,
              { color: theme.palette.accent.text, fontFamily: uiFont("semibold") },
            ]}
          >
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={dismissLabel}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        onPress={onDismiss}
        style={styles.closeBtn}
      >
        <X size={16} color={fg} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: "center",
    alignItems: "center",
    minHeight: 48,
    paddingHorizontal: 20,
    paddingVertical: 8,
    gap: 12,
    borderWidth: 0,
  },
  rowNormal: {
    flexDirection: "row",
  },
  rowReverse: {
    flexDirection: "row-reverse",
  },
  message: {
    fontSize: 13,
    lineHeight: 19,
  },
  actionPill: {
    minHeight: 34,
    paddingHorizontal: 12,
    justifyContent: "center",
    borderWidth: 0,
  },
  actionText: {
    fontSize: 13,
    lineHeight: 19,
  },
  closeBtn: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9999,
  },
});
