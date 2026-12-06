import type React from "react";
import { useEffect, useRef } from "react";
import { Animated, Easing, type DimensionValue, StyleSheet } from "react-native";
import { useMobileOptionalTheme } from "../../theme/ThemeProvider";

export type SkeletonShape = "line" | "pill" | "circle" | "surface";

export interface SkeletonLoaderProps {
  readonly width?: DimensionValue;
  readonly height?: number;
  readonly shape?: SkeletonShape;
  readonly reduceMotion?: boolean;
  readonly testID?: string;
}

export function SkeletonLoader({
  width = "100%",
  height = 20,
  shape = "line",
  reduceMotion: reduceMotionOverride,
  testID,
}: SkeletonLoaderProps): React.JSX.Element {
  const { theme, reduceMotion } = useMobileOptionalTheme();
  const effectiveReduceMotion = reduceMotionOverride ?? reduceMotion;
  const opacityAnim = useRef(new Animated.Value(0.7)).current;

  useEffect(() => {
    if (effectiveReduceMotion) {
      opacityAnim.setValue(0.7);
      return;
    }

    opacityAnim.setValue(0.5);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacityAnim, {
          toValue: 0.85,
          duration: 700,
          easing: Easing.inOut((t) => Easing.ease(t)),
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0.5,
          duration: 700,
          easing: Easing.inOut((t) => Easing.ease(t)),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => {
      loop.stop();
    };
  }, [effectiveReduceMotion, opacityAnim]);

  const radius =
    shape === "pill" || shape === "circle"
      ? theme.radii.button
      : shape === "surface"
        ? theme.radii.editorialSurface
        : 16;

  return (
    <Animated.View
      testID={testID}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.base,
        theme.elevation,
        {
          width: shape === "circle" ? height : width,
          height,
          borderRadius: radius,
          backgroundColor: theme.palette.surface.subtle,
          opacity: opacityAnim,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: 0,
  },
});
