"use client";

import type React from "react";
import { cx } from "../shared/classNames";
import { useReducedMotion } from "../shared/useReducedMotion";
import styles from "./navigation.module.css";

export interface EditorialTabOption<T extends string> {
  readonly value: T;
  readonly label: string;
}

export interface EditorialTabsProps<T extends string> {
  readonly tabs: readonly EditorialTabOption<T>[];
  readonly value: T;
  readonly onChange: (value: T) => void;
  readonly reduceMotion?: boolean | undefined;
  readonly accessibilityLabel?: string | undefined;
  readonly testID?: string | undefined;
}

export function EditorialTabs<T extends string>({
  tabs,
  value,
  onChange,
  reduceMotion: reduceMotionOverride,
  accessibilityLabel = "Section tabs",
  testID,
}: EditorialTabsProps<T>): React.JSX.Element {
  const isReduced = useReducedMotion(reduceMotionOverride);

  return (
    <div role="tablist" aria-label={accessibilityLabel} data-testid={testID} className={styles.tabsRow}>
      {tabs.map((tab) => {
        const active = tab.value === value;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={active}
            className={cx(styles.tabButton, active ? styles.tabButtonActive : undefined)}
            onClick={() => {
              onChange(tab.value);
            }}
          >
            <span>{tab.label}</span>
            {active ? (
              <span
                aria-hidden="true"
                data-reduced-motion={isReduced ? "true" : "false"}
                className={cx(
                  styles.tabIndicator,
                  isReduced ? styles.tabIndicatorStatic : styles.tabIndicatorAnimated
                )}
              />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
