"use client";

import { BookOpen } from "lucide-react";
import type React from "react";
import { Button } from "./Button";
import styles from "./primitives.module.css";

export interface EmptyStateProps {
  readonly title: string;
  readonly description: string;
  readonly icon?: React.ReactNode;
  readonly actionLabel?: string;
  readonly onAction?: () => void;
  readonly testID?: string;
}

export function EmptyState({
  title,
  description,
  icon,
  actionLabel,
  onAction,
  testID,
}: EmptyStateProps): React.JSX.Element {
  return (
    <section data-testid={testID} className={styles.stateWrapper}>
      <div className={styles.stateIconCircle} aria-hidden="true">
        {icon ?? <BookOpen size={24} />}
      </div>
      <h2 className={styles.stateTitle}>{title}</h2>
      <p className={styles.stateDescription}>{description}</p>
      {actionLabel && onAction ? (
        <Button label={actionLabel} variant="primary" onPress={onAction} />
      ) : null}
    </section>
  );
}
