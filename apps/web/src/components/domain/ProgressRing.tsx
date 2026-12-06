"use client";

import type React from "react";
import styles from "./domain.module.css";

export function calculateProgressFraction(value: number, total: number): number {
  if (total <= 0) {
    return 0;
  }
  return Math.min(1, Math.max(0, value / total));
}

export interface ProgressRingProps {
  readonly value: number;
  readonly max: number;
  readonly size?: number | undefined;
  readonly strokeWidth?: number | undefined;
  readonly label?: string | undefined;
  readonly accessibilityLabel?: string | undefined;
  readonly testID?: string | undefined;
}

export function ProgressRing({
  value,
  max,
  size = 64,
  strokeWidth = 6,
  label,
  accessibilityLabel = "Progress",
  testID,
}: ProgressRingProps): React.JSX.Element {
  const safeMax = Math.max(1, max);
  const safeValue = Math.min(safeMax, Math.max(0, value));
  const fraction = calculateProgressFraction(safeValue, safeMax);
  const percent = Math.round(fraction * 100);

  const radius = Math.max(4, (size - strokeWidth) / 2);
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - fraction);

  return (
    <div
      role="progressbar"
      aria-label={accessibilityLabel}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={safeValue}
      aria-valuetext={`${String(percent)}%`}
      data-testid={testID}
      className={styles.progressRingWrap}
    >
      <svg width={size} height={size} viewBox={`0 0 ${String(size)} ${String(size)}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="var(--ny-surface-subtle)"
          strokeWidth={strokeWidth}
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="var(--ny-brand-primary)"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          transform={`rotate(-90 ${String(size / 2)} ${String(size / 2)})`}
          fill="none"
        />
      </svg>
      <span className={styles.progressRingLabel}>{label ?? `${String(percent)}%`}</span>
    </div>
  );
}
