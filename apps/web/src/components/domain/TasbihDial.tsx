"use client";

import type React from "react";
import styles from "./domain.module.css";
import { calculateProgressFraction } from "./ProgressRing";

export interface TasbihDialProps {
  readonly count: number;
  readonly target: number;
  readonly phraseTitle?: string | undefined;
  readonly roundsLabel?: string | undefined;
  readonly tapButtonLabel?: string | undefined;
  readonly dialSize?: number | undefined;
  readonly onIncrement: () => void;
  readonly testID?: string | undefined;
}

export function TasbihDial({
  count,
  target,
  phraseTitle,
  roundsLabel,
  tapButtonLabel = "Tap to count",
  dialSize = 228,
  onIncrement,
  testID,
}: TasbihDialProps): React.JSX.Element {
  const safeSize = Math.min(240, Math.max(220, dialSize));
  const strokeWidth = 10;
  const radius = (safeSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const fraction = calculateProgressFraction(count, target);
  const percent = Math.round(fraction * 100);
  const dashOffset = circumference * (1 - fraction);

  return (
    <section
      aria-label={phraseTitle ?? "Tasbih counter"}
      data-testid={testID}
      className={styles.tasbihWrapper}
    >
      <div
        role="progressbar"
        aria-label={phraseTitle ?? "Tasbih progress"}
        aria-valuemin={0}
        aria-valuemax={Math.max(1, target)}
        aria-valuenow={Math.max(0, count)}
        aria-valuetext={`${String(count)} of ${String(target)} (${String(percent)}%)`}
        className={styles.tasbihDialFrame}
      >
        <svg
          width={safeSize}
          height={safeSize}
          viewBox={`0 0 ${String(safeSize)} ${String(safeSize)}`}
        >
          <circle
            cx={safeSize / 2}
            cy={safeSize / 2}
            r={radius}
            stroke="var(--ny-surface-subtle)"
            strokeWidth={strokeWidth}
            fill="none"
          />
          <circle
            cx={safeSize / 2}
            cy={safeSize / 2}
            r={radius}
            stroke={
              percent >= 100 ? "var(--ny-accent-decorative)" : "var(--ny-brand-primary)"
            }
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
            transform={`rotate(-90 ${String(safeSize / 2)} ${String(safeSize / 2)})`}
            fill="none"
          />
        </svg>
        <div className={styles.tasbihReadout}>
          <span data-testid={testID ? `${testID}-count` : undefined} className={styles.tasbihCount}>
            {count}
          </span>
          <span className={styles.tasbihTarget}>
            / {target} ({percent}%)
          </span>
          {roundsLabel ? <span className={styles.tasbihTarget}>{roundsLabel}</span> : null}
        </div>
      </div>

      <button
        type="button"
        className={styles.tasbihTapZone}
        aria-label={`${tapButtonLabel} (${String(count)} of ${String(target)})`}
        data-testid={testID ? `${testID}-tap` : undefined}
        onClick={onIncrement}
      >
        {tapButtonLabel}
      </button>
    </section>
  );
}
