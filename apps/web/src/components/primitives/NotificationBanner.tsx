"use client";

import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from "lucide-react";
import type React from "react";
import { cx } from "../shared/classNames";
import styles from "./primitives.module.css";

export type NotificationBannerTone = "info" | "warning" | "error" | "success";

export interface NotificationBannerProps {
  readonly title?: string;
  readonly message: string;
  readonly tone?: NotificationBannerTone;
  readonly dismissible?: boolean;
  readonly dismissLabel?: string;
  readonly onDismiss?: () => void;
  readonly testID?: string;
}

const BANNER_TONE_MAP: Record<NotificationBannerTone, string | undefined> = {
  info: styles.bannerInfo,
  success: styles.bannerSuccess,
  warning: styles.bannerWarning,
  error: styles.bannerError,
};

function BannerIcon({ tone }: { readonly tone: NotificationBannerTone }): React.JSX.Element {
  switch (tone) {
    case "success":
      return <CheckCircle2 size={20} aria-hidden="true" />;
    case "warning":
      return <TriangleAlert size={20} aria-hidden="true" />;
    case "error":
      return <AlertCircle size={20} aria-hidden="true" />;
    default:
      return <Info size={20} aria-hidden="true" />;
  }
}

export function NotificationBanner({
  title,
  message,
  tone = "info",
  dismissible = false,
  dismissLabel = "Dismiss notification",
  onDismiss,
  testID,
}: NotificationBannerProps): React.JSX.Element {
  const role = tone === "error" || tone === "warning" ? "alert" : "status";

  return (
    <div
      role={role}
      aria-live={role === "alert" ? "assertive" : "polite"}
      data-testid={testID}
      className={cx(styles.banner, BANNER_TONE_MAP[tone])}
    >
      <div className={styles.bannerBody}>
        <BannerIcon tone={tone} />
        <div className={styles.bannerTextGroup}>
          {title ? <p className={styles.bannerTitle}>{title}</p> : null}
          <p className={styles.bannerMessage}>{message}</p>
        </div>
      </div>
      {dismissible && onDismiss ? (
        <button
          type="button"
          className={styles.bannerDismiss}
          aria-label={dismissLabel}
          onClick={onDismiss}
        >
          <X size={18} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
