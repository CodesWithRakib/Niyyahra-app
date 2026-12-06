"use client";

import type React from "react";
import { cx } from "../shared/classNames";
import styles from "./navigation.module.css";

export interface ListRowProps {
  readonly title: string;
  readonly subtitle?: string | undefined;
  readonly leadingSlot?: React.ReactNode | undefined;
  readonly trailingSlot?: React.ReactNode | undefined;
  readonly disabled?: boolean | undefined;
  readonly onPress?: (() => void) | undefined;
  readonly accessibilityLabel?: string | undefined;
  readonly testID?: string | undefined;
}

export function ListRow({
  title,
  subtitle,
  leadingSlot,
  trailingSlot,
  disabled = false,
  onPress,
  accessibilityLabel,
  testID,
}: ListRowProps): React.JSX.Element {
  const inner = (
    <>
      <span className={styles.listRowMain}>
        {leadingSlot ? <span aria-hidden="true">{leadingSlot}</span> : null}
        <span className={styles.listRowText}>
          <span className={styles.listRowTitle}>{title}</span>
          {subtitle ? <span className={styles.listRowSubtitle}>{subtitle}</span> : null}
        </span>
      </span>
      {trailingSlot ? <span className={styles.listRowTrailing}>{trailingSlot}</span> : null}
    </>
  );

  if (onPress) {
    return (
      <button
        type="button"
        disabled={disabled}
        aria-label={accessibilityLabel ?? title}
        data-testid={testID}
        className={cx(styles.listRow, styles.listRowInteractive)}
        onClick={onPress}
      >
        {inner}
      </button>
    );
  }

  return (
    <div data-testid={testID} className={styles.listRow}>
      {inner}
    </div>
  );
}
