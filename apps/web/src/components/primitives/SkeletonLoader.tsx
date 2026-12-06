"use client";

import type React from "react";
import { cx } from "../shared/classNames";
import { useReducedMotion } from "../shared/useReducedMotion";
import styles from "./primitives.module.css";

export type SkeletonShape = "line" | "pill" | "circle" | "surface";

export interface SkeletonLoaderProps {
  readonly width?: number | string;
  readonly height?: number;
  readonly shape?: SkeletonShape;
  readonly reduceMotion?: boolean;
  readonly testID?: string;
}

const SHAPE_CLASS_MAP: Record<SkeletonShape, string | undefined> = {
  line: styles.skeletonLine,
  pill: styles.skeletonPill,
  circle: styles.skeletonCircle,
  surface: styles.skeletonSurface,
};

export function SkeletonLoader({
  width = "100%",
  height = 20,
  shape = "line",
  reduceMotion: reduceMotionOverride,
  testID,
}: SkeletonLoaderProps): React.JSX.Element {
  const isReduced = useReducedMotion(reduceMotionOverride);
  const resolvedWidth = shape === "circle" ? height : width;

  return (
    <div
      aria-hidden="true"
      data-testid={testID}
      data-reduced-motion={isReduced ? "true" : "false"}
      className={cx(
        styles.skeleton,
        SHAPE_CLASS_MAP[shape],
        isReduced ? styles.skeletonStatic : styles.skeletonAnimated
      )}
      style={{ width: resolvedWidth, height }}
    />
  );
}
