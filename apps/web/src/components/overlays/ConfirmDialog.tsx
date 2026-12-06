"use client";

import type React from "react";
import { useRef } from "react";
import { Button } from "../primitives/Button";
import { ModalDialog } from "./ModalDialog";
import styles from "./overlays.module.css";

export interface ConfirmDialogProps {
  readonly open: boolean;
  readonly title: string;
  readonly message: string;
  readonly confirmLabel: string;
  readonly cancelLabel?: string | undefined;
  readonly destructive?: boolean | undefined;
  readonly loading?: boolean | undefined;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
  readonly testID?: string | undefined;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel = "Cancel",
  destructive = true,
  loading = false,
  onConfirm,
  onCancel,
  testID,
}: ConfirmDialogProps): React.JSX.Element | null {
  const cancelWrapperRef = useRef<HTMLDivElement | null>(null);
  const cancelTargetProxyRef = useRef<HTMLElement | null>(null);

  const assignCancelFocusProxy = (node: HTMLDivElement | null): void => {
    cancelWrapperRef.current = node;
    cancelTargetProxyRef.current = node ? node.querySelector("button") : null;
  };

  return (
    <ModalDialog
      open={open}
      title={title}
      onDismiss={onCancel}
      showCloseButton={false}
      initialFocusRef={cancelTargetProxyRef}
      testID={testID}
    >
      <p className={styles.confirmMessage}>{message}</p>
      <div className={styles.dialogActions}>
        <div ref={assignCancelFocusProxy}>
          <Button
            label={cancelLabel}
            variant="secondary"
            disabled={loading}
            onPress={onCancel}
            testID={testID ? `${testID}-cancel` : undefined}
          />
        </div>
        <Button
          label={confirmLabel}
          variant={destructive ? "destructive" : "primary"}
          loading={loading}
          onPress={onConfirm}
          testID={testID ? `${testID}-confirm` : undefined}
        />
      </div>
    </ModalDialog>
  );
}
