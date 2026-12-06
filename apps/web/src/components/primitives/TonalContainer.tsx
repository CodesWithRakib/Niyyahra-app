import type React from "react";
import { cx } from "../shared/classNames";
import styles from "./primitives.module.css";

export type TonalSurfaceTone = "canvas" | "subtle" | "primary" | "muted" | "elevated";
export type TonalRadius = "none" | "md" | "editorial" | "sheet";
export type TonalPadding = "none" | "sm" | "md" | "lg";

export interface TonalContainerProps {
  readonly tone?: TonalSurfaceTone;
  readonly radius?: TonalRadius;
  readonly padding?: TonalPadding;
  readonly className?: string;
  readonly testID?: string;
  readonly children: React.ReactNode;
}

const TONE_CLASS_MAP: Record<TonalSurfaceTone, string | undefined> = {
  canvas: styles.toneCanvas,
  subtle: styles.toneSubtle,
  primary: styles.tonePrimary,
  muted: styles.toneMuted,
  elevated: styles.toneElevated,
};

const RADIUS_CLASS_MAP: Record<TonalRadius, string | undefined> = {
  none: styles.radiusNone,
  md: styles.radiusMd,
  editorial: styles.radiusEditorial,
  sheet: styles.radiusSheet,
};

const PAD_CLASS_MAP: Record<TonalPadding, string | undefined> = {
  none: styles.padNone,
  sm: styles.padSm,
  md: styles.padMd,
  lg: styles.padLg,
};

export function TonalContainer({
  tone = "primary",
  radius = "editorial",
  padding = "md",
  className,
  testID,
  children,
}: TonalContainerProps): React.JSX.Element {
  return (
    <div
      data-testid={testID}
      className={cx(
        styles.tonalContainer,
        TONE_CLASS_MAP[tone],
        RADIUS_CLASS_MAP[radius],
        PAD_CLASS_MAP[padding],
        className
      )}
    >
      {children}
    </div>
  );
}
