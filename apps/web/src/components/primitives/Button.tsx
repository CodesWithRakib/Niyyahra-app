"use client";

import { Loader2 } from "lucide-react";
import type React from "react";
import { cx } from "../shared/classNames";
import { useReducedMotion } from "../shared/useReducedMotion";
import styles from "./primitives.module.css";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "destructive";
export type ButtonSize = "md" | "sm";

export interface ButtonProps {
  readonly label: string;
  readonly variant?: ButtonVariant | undefined;
  readonly size?: ButtonSize | undefined;
  readonly loading?: boolean | undefined;
  readonly disabled?: boolean | undefined;
  readonly fullWidth?: boolean | undefined;
  readonly leadingIcon?: React.ReactNode | undefined;
  readonly trailingIcon?: React.ReactNode | undefined;
  readonly type?: "button" | "submit" | "reset" | undefined;
  readonly accessibilityLabel?: string | undefined;
  readonly testID?: string | undefined;
  readonly className?: string | undefined;
  readonly onPress?: (() => void) | undefined;
}

const VARIANT_MAP: Record<ButtonVariant, string | undefined> = {
  primary: styles.buttonPrimary,
  secondary: styles.buttonSecondary,
  ghost: styles.buttonGhost,
  destructive: styles.buttonDestructive,
};

export function Button({
  label,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  fullWidth = false,
  leadingIcon,
  trailingIcon,
  type = "button",
  accessibilityLabel,
  testID,
  className,
  onPress,
}: ButtonProps): React.JSX.Element {
  const reduceMotion = useReducedMotion();
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading}
      aria-disabled={isDisabled}
      aria-label={accessibilityLabel ?? label}
      data-testid={testID}
      onClick={onPress}
      className={cx(
        styles.button,
        VARIANT_MAP[variant],
        size === "sm" ? styles.buttonSm : styles.buttonMd,
        fullWidth ? styles.buttonFullWidth : undefined,
        className
      )}
    >
      <span className={cx(styles.buttonContent, loading ? styles.buttonContentHidden : undefined)}>
        {leadingIcon ? <span aria-hidden="true">{leadingIcon}</span> : null}
        <span>{label}</span>
        {trailingIcon ? <span aria-hidden="true">{trailingIcon}</span> : null}
      </span>
      {loading ? (
        <span className={styles.buttonSpinner} aria-hidden="true">
          <Loader2
            size={18}
            className={reduceMotion ? styles.spinnerIconStatic : styles.spinnerIcon}
          />
        </span>
      ) : null}
    </button>
  );
}
