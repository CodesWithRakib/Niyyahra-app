"use client";

import { X } from "lucide-react";
import type React from "react";
import { useEffect, useId, useRef } from "react";
import styles from "./overlays.module.css";

export interface ModalDialogProps {
  readonly open: boolean;
  readonly title: string;
  readonly onDismiss: () => void;
  readonly dismissLabel?: string | undefined;
  readonly showCloseButton?: boolean | undefined;
  readonly closeOnBackdrop?: boolean | undefined;
  readonly initialFocusRef?: React.RefObject<HTMLElement | null> | undefined;
  readonly children: React.ReactNode;
  readonly testID?: string | undefined;
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const selectors = [
    "button:not([disabled])",
    "[href]",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    '[tabindex]:not([tabindex="-1"])',
  ].join(",");

  return Array.from(container.querySelectorAll<HTMLElement>(selectors)).filter(
    (el) => !el.hasAttribute("disabled") && el.getAttribute("aria-hidden") !== "true"
  );
}

export function ModalDialog({
  open,
  title,
  onDismiss,
  dismissLabel = "Close dialog",
  showCloseButton = true,
  closeOnBackdrop = true,
  initialFocusRef,
  children,
  testID,
}: ModalDialogProps): React.JSX.Element | null {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;

  useEffect(() => {
    if (!open) {
      return;
    }

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const dialogNode = dialogRef.current;
    if (dialogNode) {
      const explicitTarget = initialFocusRef?.current;
      if (explicitTarget) {
        explicitTarget.focus();
      } else {
        const focusables = getFocusableElements(dialogNode);
        const first = focusables[0];
        if (first) {
          first.focus();
        } else {
          dialogNode.focus();
        }
      }
    }

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        event.preventDefault();
        onDismissRef.current();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) {
        return;
      }
      const focusables = getFocusableElements(dialogRef.current);
      if (focusables.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!first || !last) {
        return;
      }
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [initialFocusRef, open]);

  if (!open) {
    return null;
  }

  return (
    <div
      className={styles.backdrop}
      onMouseDown={(event) => {
        if (closeOnBackdrop && event.target === event.currentTarget) {
          onDismiss();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        data-testid={testID}
        className={styles.modalSurface}
      >
        <div className={styles.dialogHeader}>
          <h2 id={titleId} className={styles.dialogTitle}>
            {title}
          </h2>
          {showCloseButton ? (
            <button
              type="button"
              className={styles.closeIconBtn}
              aria-label={dismissLabel}
              onClick={onDismiss}
            >
              <X size={18} aria-hidden="true" />
            </button>
          ) : null}
        </div>
        {children}
      </div>
    </div>
  );
}
