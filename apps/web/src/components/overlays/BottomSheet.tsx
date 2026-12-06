"use client";

import { X } from "lucide-react";
import type React from "react";
import { useEffect, useId, useRef } from "react";
import styles from "./overlays.module.css";

export interface BottomSheetProps {
  readonly open: boolean;
  readonly title: string;
  readonly onDismiss: () => void;
  readonly dismissLabel?: string | undefined;
  readonly reduceMotion?: boolean | undefined;
  readonly children: React.ReactNode;
  readonly testID?: string | undefined;
}

export function BottomSheet({
  open,
  title,
  onDismiss,
  dismissLabel = "Dismiss sheet",
  children,
  testID,
}: BottomSheetProps): React.JSX.Element | null {
  const titleId = useId();
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;

  useEffect(() => {
    if (!open) {
      return;
    }
    prevFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    sheetRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        event.preventDefault();
        onDismissRef.current();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      prevFocusRef.current?.focus();
    };
  }, [open]);

  if (!open) {
    return null;
  }

  return (
    <div
      className={`${styles.backdrop ?? ""} ${styles.backdropSheet ?? ""}`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onDismiss();
        }
      }}
    >
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        data-testid={testID}
        className={styles.sheetSurface}
      >
        <div className={styles.sheetHandle} aria-hidden="true" />
        <div className={styles.dialogHeader}>
          <h2 id={titleId} className={styles.dialogTitle}>
            {title}
          </h2>
          <button
            type="button"
            className={styles.closeIconBtn}
            aria-label={dismissLabel}
            onClick={onDismiss}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
