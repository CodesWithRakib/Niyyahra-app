"use client";

import type React from "react";
import { cx } from "../shared/classNames";
import styles from "./primitives.module.css";

export interface FilterChipItem {
  readonly id: string;
  readonly label: string;
  readonly selected?: boolean;
  readonly disabled?: boolean;
}

export interface FilterChipRowProps {
  readonly chips: readonly FilterChipItem[];
  readonly onToggle: (id: string) => void;
  readonly horizontalScroll?: boolean;
  readonly accessibilityLabel?: string;
  readonly testID?: string;
}

export function FilterChipRow({
  chips,
  onToggle,
  horizontalScroll = false,
  accessibilityLabel = "Filters",
  testID,
}: FilterChipRowProps): React.JSX.Element {
  return (
    <div
      role="group"
      aria-label={accessibilityLabel}
      data-testid={testID}
      className={cx(styles.chipRow, horizontalScroll ? styles.chipRowScrollable : undefined)}
    >
      {chips.map((chip) => {
        const isSelected = Boolean(chip.selected);
        return (
          <button
            key={chip.id}
            type="button"
            aria-pressed={isSelected}
            disabled={chip.disabled}
            className={cx(styles.chip, isSelected ? styles.chipSelected : undefined)}
            onClick={() => {
              if (!chip.disabled) {
                onToggle(chip.id);
              }
            }}
          >
            {chip.label}
          </button>
        );
      })}
    </div>
  );
}
