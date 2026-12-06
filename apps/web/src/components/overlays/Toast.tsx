"use client";

import { X } from "lucide-react";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { cx } from "../shared/classNames";
import styles from "./overlays.module.css";

export interface ToastProps {
  readonly open: boolean;
  readonly message: string;
  readonly tone?: "elevated" | "inverse" | undefined;
  readonly actionLabel?: string | undefined;
  readonly onAction?: (() => void) | undefined;
  readonly durationMs?: number | undefined;
  readonly onDismiss: () => void;
  readonly dismissLabel?: string | undefined;
  readonly testID?: string | undefined;
}

export function Toast({
  open,
  message,
  tone = "elevated",
  actionLabel,
  onAction,
  durationMs,
  onDismiss,
  dismissLabel = "Dismiss message",
  testID,
}: ToastProps): React.JSX.Element | null {
  const [paused, setPaused] = useState(false);
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;

  const effectiveDurationMs = durationMs ?? (actionLabel && onAction ? 5000 : 3500);

  useEffect(() => {
    if (!open || paused || effectiveDurationMs <= 0) {
      return;
    }
    const timer = window.setTimeout(() => {
      onDismissRef.current();
    }, effectiveDurationMs);
    return () => {
      window.clearTimeout(timer);
    };
  }, [effectiveDurationMs, open, paused]);

  if (!open) {
    return null;
  }

  return (
    <div
      className={styles.toastDock}
      onMouseEnter={() => {
        setPaused(true);
      }}
      onMouseLeave={() => {
        setPaused(false);
      }}
      onFocus={() => {
        setPaused(true);
      }}
      onBlur={() => {
        setPaused(false);
      }}
    >
      <div
        role="status"
        aria-live="polite"
        data-testid={testID}
        className={cx(styles.toastPill, tone === "inverse" ? styles.toastPillInverse : undefined)}
      >
        <span className={styles.toastMessage}>{message}</span>
        {actionLabel && onAction ? (
          <button
            type="button"
            className={cx(
              styles.toastActionBtn,
              tone === "inverse" ? styles.toastActionBtnInverse : undefined
            )}
            onClick={() => {
              onAction();
              onDismiss();
            }}
          >
            {actionLabel}
          </button>
        ) : null}
        <button
          type="button"
          className={styles.closeIconBtn}
          aria-label={dismissLabel}
          onClick={onDismiss}
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
