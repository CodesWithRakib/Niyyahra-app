import { BookOpen } from "lucide-react-native";
import type React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useMobileOptionalTheme } from "../../theme/ThemeProvider";
import { Button } from "./Button";

export interface EmptyStateProps {
  readonly title: string;
  readonly description: string;
  readonly icon?: React.ReactNode;
  readonly actionLabel?: string;
  readonly onAction?: () => void;
  readonly testID?: string;
}

export function EmptyState({
  title,
  description,
  icon,
  actionLabel,
  onAction,
  testID,
}: EmptyStateProps): React.JSX.Element {
  const { theme, uiFont } = useMobileOptionalTheme();

  return (
    <View testID={testID} style={styles.container}>
      <View
        style={[
          styles.iconCircle,
          theme.elevation,
          { backgroundColor: theme.palette.surface.subtle },
        ]}
      >
        {icon ?? <BookOpen size={24} color={theme.palette.icon.primary} />}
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
          styles.description,
          { color: theme.palette.text.secondary, fontFamily: uiFont("regular") },
        ]}
      >
        {description}
      </Text>
      {actionLabel && onAction ? (
        <Button label={actionLabel} variant="primary" onPress={onAction} />
      ) : null}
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
  description: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
    maxWidth: 340,
  },
});
