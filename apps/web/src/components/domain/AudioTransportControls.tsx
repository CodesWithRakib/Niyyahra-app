"use client";

import { Pause, Play, RotateCcw, RotateCw } from "lucide-react";
import type React from "react";
import { cx } from "../shared/classNames";
import styles from "./domain.module.css";

export interface AudioTransportControlsProps {
  readonly playing: boolean;
  readonly onTogglePlay: () => void;
  readonly onSeekDelta: (deltaSeconds: number) => void;
  readonly playLabel?: string | undefined;
  readonly pauseLabel?: string | undefined;
  readonly back10Label?: string | undefined;
  readonly forward10Label?: string | undefined;
  readonly testID?: string | undefined;
}

export function AudioTransportControls({
  playing,
  onTogglePlay,
  onSeekDelta,
  playLabel = "Play",
  pauseLabel = "Pause",
  back10Label = "Seek backward 10 seconds",
  forward10Label = "Seek forward 10 seconds",
  testID,
}: AudioTransportControlsProps): React.JSX.Element {
  return (
    <div dir="ltr" data-testid={testID} className={styles.transportRow}>
      <button
        type="button"
        className={styles.audioRoundBtn}
        aria-label={back10Label}
        onClick={() => {
          onSeekDelta(-10);
        }}
      >
        <RotateCcw size={18} aria-hidden="true" />
      </button>

      <button
        type="button"
        className={cx(styles.audioRoundBtn, styles.audioPlayBtn)}
        aria-label={playing ? pauseLabel : playLabel}
        onClick={onTogglePlay}
      >
        {playing ? <Pause size={20} aria-hidden="true" /> : <Play size={20} aria-hidden="true" />}
      </button>

      <button
        type="button"
        className={styles.audioRoundBtn}
        aria-label={forward10Label}
        onClick={() => {
          onSeekDelta(10);
        }}
      >
        <RotateCw size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
