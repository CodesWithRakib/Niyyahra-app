import type React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useMobileOptionalTheme } from "../../theme/ThemeProvider";

export interface SettingsGroupProps {
  readonly title?: string | undefined;
  readonly children: React.ReactNode;
  readonly testID?: string | undefined;
}

export function SettingsGroup({
  title,
  children,
  testID,
}: SettingsGroupProps): React.JSX.Element {
  const { theme, direction, uiFont } = useMobileOptionalTheme();
  const isRtl = direction === "rtl";

  return (
    <View testID={testID} style={styles.wrapper}>
      {title ? (
        <Text
          accessibilityRole="header"
          style={[
            styles.heading,
            {
              color: theme.palette.text.secondary,
              fontFamily: uiFont("semibold"),
              textAlign: isRtl ? "right" : "left",
            },
          ]}
        >
          {title}
        </Text>
      ) : null}
      <View
        style={[
          styles.surface,
          theme.elevation,
          {
            backgroundColor: theme.palette.surface.primary,
            borderRadius: theme.radii.editorialSurface,
          },
        ]}
      >
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    gap: 8,
  },
  heading: {
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.5,
    paddingHorizontal: 12,
  },
  surface: {
    padding: 8,
    gap: 4,
    borderWidth: 0,
  },
});
