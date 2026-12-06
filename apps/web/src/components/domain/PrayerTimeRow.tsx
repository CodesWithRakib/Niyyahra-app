import type React from "react";
import { Badge, type BadgeTone } from "../primitives/Badge";
import { cx } from "../shared/classNames";
import styles from "./domain.module.css";

export interface PrayerTimeRowProps {
  readonly name: string;
  readonly timeLabel: string;
  readonly statusLabel?: string | undefined;
  readonly statusTone?: BadgeTone | undefined;
  readonly active?: boolean | undefined;
  readonly testID?: string | undefined;
}

export function PrayerTimeRow({
  name,
  timeLabel,
  statusLabel,
  statusTone = "neutral",
  active = false,
  testID,
}: PrayerTimeRowProps): React.JSX.Element {
  return (
    <div
      data-testid={testID}
      data-active={active ? "true" : "false"}
      className={cx(styles.prayerRow, active ? styles.prayerRowActive : undefined)}
    >
      <div className={styles.prayerRowLeft}>
        {active ? <span className={styles.prayerAccentBar} aria-hidden="true" /> : null}
        <span className={styles.prayerName}>{name}</span>
      </div>
      <div className={styles.prayerRight}>
        {statusLabel ? <Badge label={statusLabel} tone={statusTone} /> : null}
        <span className={styles.prayerTimeText}>{timeLabel}</span>
      </div>
    </div>
  );
}
