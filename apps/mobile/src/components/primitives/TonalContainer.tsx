import type React from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { useMobileOptionalTheme } from "../../theme/ThemeProvider";

export type TonalSurfaceTone = "canvas" | "subtle" | "primary" | "muted" | "elevated";
export type TonalRadius = "none" | "md" | "editorial" | "sheet";
export type TonalPadding = "none" | "sm" | "md" | "lg";

export interface TonalContainerProps {
  readonly tone?: TonalSurfaceTone;
  readonly radius?: TonalRadius;
  readonly padding?: TonalPadding;
  readonly style?: StyleProp<ViewStyle>;
  readonly testID?: string;
  readonly children: React.ReactNode;
}

export function TonalContainer({
  tone = "primary",
  radius = "editorial",
  padding = "md",
  style,
  testID,
  children,
}: TonalContainerProps): React.JSX.Element {
  const { theme } = useMobileOptionalTheme();

  const backgroundMap: Record<TonalSurfaceTone, string> = {
    canvas: theme.palette.bg.canvas,
    subtle: theme.palette.surface.subtle,
    primary: theme.palette.surface.primary,
    muted: theme.palette.surface.muted,
    elevated: theme.palette.surface.elevated,
  };

  const radiusMap: Record<TonalRadius, number> = {
    none: 0,
    md: 16,
    editorial: theme.radii.editorialSurface,
    sheet: theme.radii.sheet,
  };

  const paddingMap: Record<TonalPadding, number> = {
    none: 0,
    sm: theme.spacing["3"] ?? 12,
    md: theme.spacing["5"] ?? 20,
    lg: theme.spacing["6"] ?? 24,
  };

  return (
    <View
      testID={testID}
      style={[
        styles.base,
        theme.elevation,
        {
          backgroundColor: backgroundMap[tone],
          borderRadius: radiusMap[radius],
          padding: paddingMap[padding],
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: 0,
  },
});
