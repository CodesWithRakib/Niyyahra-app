"use client";

import { Pause, Play, X } from "lucide-react";
import type React from "react";
import { cx } from "../shared/classNames";
import styles from "./domain.module.css";

export interface MiniAudioBarProps {
  readonly title: string;
  readonly subtitle: string;
  readonly playing: boolean;
  readonly progressRatio: number;
  readonly onTogglePlay: () => void;
  readonly onExpand?: (() => void) | undefined;
  readonly onClose: () => void;
  readonly testID?: string | undefined;
}

export function MiniAudioBar({
  title,
  subtitle,
  playing,
  progressRatio,
  onTogglePlay,
  onExpand,
  onClose,
  testID,
}: MiniAudioBarProps): React.JSX.Element {
  const clampedPercent = Math.min(100, Math.max(0, Math.round(progressRatio * 100)));

  return (
    <aside aria-label={title} data-testid={testID} className={styles.miniAudioBar}>
      <div className={styles.miniAudioTrack} aria-hidden="true">
        <div className={styles.miniAudioFill} style={{ width: `${String(clampedPercent)}%` }} />
      </div>

      <button
        type="button"
        className={styles.miniAudioInfoBtn}
        onClick={onExpand}
        aria-label={`Open player: ${title}`}
      >
        <span className={styles.miniAudioTitle}>{title}</span>
        <span className={styles.miniAudioSubtitle}>{subtitle}</span>
      </button>

      <div className={styles.miniAudioControls}>
        <button
          type="button"
          className={cx(styles.audioRoundBtn, styles.audioPlayBtn)}
          aria-label={playing ? "Pause" : "Play"}
          onClick={onTogglePlay}
        >
          {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
        </button>
        <button
          type="button"
          className={styles.audioRoundBtn}
          aria-label="Close player"
          onClick={onClose}
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
