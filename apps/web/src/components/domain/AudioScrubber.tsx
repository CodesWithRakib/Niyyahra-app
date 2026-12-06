"use client";

import type React from "react";
import styles from "./domain.module.css";

export function formatPlaybackSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export interface AudioScrubberProps {
  readonly positionSeconds: number;
  readonly durationSeconds: number;
  readonly onSeek: (nextSeconds: number) => void;
  readonly accessibilityLabel?: string | undefined;
  readonly testID?: string | undefined;
}

export function AudioScrubber({
  positionSeconds,
  durationSeconds,
  onSeek,
  accessibilityLabel = "Audio playback position",
  testID,
}: AudioScrubberProps): React.JSX.Element {
  const safeDuration = Math.max(0, durationSeconds);
  const safePosition = Math.min(safeDuration, Math.max(0, positionSeconds));

  return (
    <div dir="ltr" data-testid={testID} className={styles.scrubberWrapper}>
      <input
        type="range"
        min={0}
        max={Math.max(1, safeDuration)}
        value={safePosition}
        aria-label={accessibilityLabel}
        aria-valuemin={0}
        aria-valuemax={safeDuration}
        aria-valuenow={safePosition}
        aria-valuetext={`${formatPlaybackSeconds(safePosition)} of ${formatPlaybackSeconds(safeDuration)}`}
        className={styles.scrubberRange}
        onChange={(event) => {
          onSeek(Number(event.target.value));
        }}
      />
      <div className={styles.scrubberTimes}>
        <span>{formatPlaybackSeconds(safePosition)}</span>
        <span>{formatPlaybackSeconds(safeDuration)}</span>
      </div>
    </div>
  );
}
