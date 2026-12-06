"use client";

import type React from "react";
import { cx } from "../shared/classNames";
import styles from "./primitives.module.css";

export interface SwitchProps {
  readonly checked: boolean;
  readonly onCheckedChange: (checked: boolean) => void;
  readonly label?: string;
  readonly disabled?: boolean;
  readonly accessibilityLabel?: string;
  readonly testID?: string;
}

export function Switch({
  checked,
  onCheckedChange,
  label,
  disabled = false,
  accessibilityLabel,
  testID,
}: SwitchProps): React.JSX.Element {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-disabled={disabled}
      aria-label={accessibilityLabel ?? label ?? "Toggle"}
      disabled={disabled}
      data-testid={testID}
      className={styles.switchControl}
      onClick={() => {
        if (!disabled) {
          onCheckedChange(!checked);
        }
      }}
    >
      <span className={cx(styles.switchTrack, checked ? styles.switchTrackChecked : undefined)}>
        <span className={cx(styles.switchThumb, checked ? styles.switchThumbChecked : undefined)} />
      </span>
      {label ? <span className={styles.switchLabel}>{label}</span> : null}
    </button>
  );
}
