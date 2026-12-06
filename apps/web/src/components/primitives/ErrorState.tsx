"use client";

import { AlertCircle } from "lucide-react";
import type React from "react";
import { cx } from "../shared/classNames";
import { Button } from "./Button";
import styles from "./primitives.module.css";

export interface ErrorStateProps {
  readonly title: string;
  readonly message: string;
  readonly retryLabel?: string;
  readonly onRetry?: () => void;
  readonly tone?: "calm" | "critical";
  readonly testID?: string;
}

export function ErrorState({
  title,
  message,
  retryLabel = "Retry",
  onRetry,
  tone = "calm",
  testID,
}: ErrorStateProps): React.JSX.Element {
  return (
    <section role="alert" data-testid={testID} className={styles.stateWrapper}>
      <div
        className={cx(
          styles.stateIconCircle,
          tone === "critical" ? styles.stateIconCircleError : undefined
        )}
        aria-hidden="true"
      >
        <AlertCircle size={24} />
      </div>
      <h2 className={styles.stateTitle}>{title}</h2>
      <p className={styles.stateDescription}>{message}</p>
      {onRetry ? <Button label={retryLabel} variant="secondary" onPress={onRetry} /> : null}
    </section>
  );
}
