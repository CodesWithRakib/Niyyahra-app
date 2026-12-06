import { AlertCircle } from "lucide-react-native";
import type React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useMobileOptionalTheme } from "../../theme/ThemeProvider";
import { Button } from "./Button";

export interface ErrorStateProps {
  readonly title: string;
  readonly message: string;
  readonly retryLabel?: string;
  readonly onRetry?: () => void;
  readonly tone?: "calm" | "critical";
  readonly testID?: string;
}

export function ErrorState({
  title,
  message,
  retryLabel = "Retry",
  onRetry,
  tone = "calm",
  testID,
}: ErrorStateProps): React.JSX.Element {
  const { theme, uiFont } = useMobileOptionalTheme();
  const isCritical = tone === "critical";

  return (
    <View accessibilityRole="alert" testID={testID} style={styles.container}>
      <View
        style={[
          styles.iconCircle,
          theme.elevation,
          {
            backgroundColor: isCritical
              ? theme.palette.status.errorBg
              : theme.palette.surface.subtle,
          },
        ]}
      >
        <AlertCircle
          size={24}
          color={isCritical ? theme.palette.status.errorText : theme.palette.icon.primary}
        />
      </View>
      <Text
        accessibilityRole="header"
        style={[
          styles.title,
          { color: theme.palette.text.primary, fontFamily: uiFont("semibold") },
        ]}
      >
        {title}
      </Text>
      <Text
        style={[
          styles.message,
          { color: theme.palette.text.secondary, fontFamily: uiFont("regular") },
        ]}
      >
        {message}
      </Text>
      {onRetry ? <Button label={retryLabel} variant="secondary" onPress={onRetry} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    paddingVertical: 32,
    paddingHorizontal: 20,
    gap: 12,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 9999,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 0,
  },
  title: {
    fontSize: 18,
    lineHeight: 26,
    textAlign: "center",
  },
  message: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
    maxWidth: 340,
  },
});
