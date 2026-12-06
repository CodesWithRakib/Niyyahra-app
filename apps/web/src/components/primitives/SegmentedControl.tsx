"use client";

import type React from "react";
import { useRef } from "react";
import { cx } from "../shared/classNames";
import styles from "./primitives.module.css";

export interface SegmentedOption<T extends string> {
  readonly value: T;
  readonly label: string;
  readonly disabled?: boolean;
}

export interface SegmentedControlProps<T extends string> {
  readonly options: readonly SegmentedOption<T>[];
  readonly value: T;
  readonly onChange: (value: T) => void;
  readonly accessibilityLabel?: string;
  readonly testID?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel = "Options",
  testID,
}: SegmentedControlProps<T>): React.JSX.Element {
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number): void => {
    const enabledIndexes = options
      .map((opt, idx) => (opt.disabled ? -1 : idx))
      .filter((idx) => idx >= 0);
    if (enabledIndexes.length === 0) {
      return;
    }

    const pos = enabledIndexes.indexOf(index);
    const isRtl =
      typeof document !== "undefined" && document.documentElement.dir === "rtl";

    let targetIdx: number | undefined;
    if (event.key === "ArrowRight") {
      const nextOffset = isRtl ? pos - 1 : pos + 1;
      targetIdx =
        enabledIndexes[(nextOffset + enabledIndexes.length) % enabledIndexes.length];
    } else if (event.key === "ArrowLeft") {
      const nextOffset = isRtl ? pos + 1 : pos - 1;
      targetIdx =
        enabledIndexes[(nextOffset + enabledIndexes.length) % enabledIndexes.length];
    } else if (event.key === "Home") {
      targetIdx = enabledIndexes[0];
    } else if (event.key === "End") {
      targetIdx = enabledIndexes[enabledIndexes.length - 1];
    }

    if (targetIdx !== undefined) {
      const nextOption = options[targetIdx];
      if (nextOption) {
        event.preventDefault();
        onChange(nextOption.value);
        buttonRefs.current[targetIdx]?.focus();
      }
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label={accessibilityLabel}
      data-testid={testID}
      className={styles.segmentedTrack}
    >
      {options.map((option, index) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            ref={(el) => {
              buttonRefs.current[index] = el;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={option.disabled}
            tabIndex={selected ? 0 : -1}
            className={cx(
              styles.segmentedOption,
              selected ? styles.segmentedOptionSelected : undefined
            )}
            onClick={() => {
              if (!option.disabled) {
                onChange(option.value);
              }
            }}
            onKeyDown={(event) => {
              handleKeyDown(event, index);
            }}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
