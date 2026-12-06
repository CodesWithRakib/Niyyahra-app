import { AlertCircle, CheckCircle2, Clock, Info } from "lucide-react";
import type React from "react";
import { cx } from "../shared/classNames";
import styles from "./primitives.module.css";

export type BadgeTone = "neutral" | "accent" | "success" | "warning" | "error" | "info";

export interface BadgeProps {
  readonly label: string;
  readonly tone?: BadgeTone;
  readonly icon?: React.ReactNode;
  readonly showDefaultIcon?: boolean;
  readonly testID?: string;
}

const BADGE_CLASS_MAP: Record<BadgeTone, string | undefined> = {
  neutral: styles.badgeNeutral,
  accent: styles.badgeAccent,
  success: styles.badgeSuccess,
  warning: styles.badgeWarning,
  error: styles.badgeError,
  info: styles.badgeInfo,
};

function renderSemanticBadgeIcon(tone: BadgeTone): React.ReactNode {
  switch (tone) {
    case "success":
      return <CheckCircle2 size={14} aria-hidden="true" />;
    case "warning":
      return <Clock size={14} aria-hidden="true" />;
    case "error":
      return <AlertCircle size={14} aria-hidden="true" />;
    case "info":
      return <Info size={14} aria-hidden="true" />;
    default:
      return null;
  }
}

export function Badge({
  label,
  tone = "neutral",
  icon,
  showDefaultIcon = true,
  testID,
}: BadgeProps): React.JSX.Element {
  const renderedIcon = icon ?? (showDefaultIcon ? renderSemanticBadgeIcon(tone) : null);

  return (
    <span data-testid={testID} className={cx(styles.badge, BADGE_CLASS_MAP[tone])}>
      {renderedIcon ? <span aria-hidden="true">{renderedIcon}</span> : null}
      <span>{label}</span>
    </span>
  );
}
