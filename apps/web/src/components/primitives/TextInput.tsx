"use client";

import type React from "react";
import { useId, useState } from "react";
import { cx } from "../shared/classNames";
import styles from "./primitives.module.css";

export type TextInputVariant = "standard" | "search" | "currency";
export type TextInputSurfaceTone = "subtle" | "muted";

export interface TextInputProps {
  readonly label?: string | undefined;
  readonly value: string;
  readonly onChangeText: (value: string) => void;
  readonly placeholder?: string | undefined;
  readonly variant?: TextInputVariant | undefined;
  readonly surfaceTone?: TextInputSurfaceTone | undefined;
  readonly multiline?: boolean | undefined;
  readonly numberOfLines?: number | undefined;
  readonly error?: string | null | undefined;
  readonly helperText?: string | undefined;
  readonly disabled?: boolean | undefined;
  readonly leadingSlot?: React.ReactNode | undefined;
  readonly trailingSlot?: React.ReactNode | undefined;
  readonly accessibilityLabel?: string | undefined;
  readonly testID?: string | undefined;
  readonly dir?: "ltr" | "rtl" | "auto" | undefined;
  readonly onKeyDown?:
    | ((event: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => void)
    | undefined;
}

export function TextInput({
  label,
  value,
  onChangeText,
  placeholder,
  variant = "standard",
  surfaceTone = "subtle",
  multiline = false,
  numberOfLines = 4,
  error,
  helperText,
  disabled = false,
  leadingSlot,
  trailingSlot,
  accessibilityLabel,
  testID,
  dir,
  onKeyDown,
}: TextInputProps): React.JSX.Element {
  const inputId = useId();
  const messageId = useId();
  const [focused, setFocused] = useState(false);

  const hasError = typeof error === "string" && error.length > 0;
  const hasMessage = hasError || (typeof helperText === "string" && helperText.length > 0);

  const shellClassName = cx(
    styles.inputShell,
    multiline ? styles.inputMultiline : styles.inputSingleLine,
    surfaceTone === "muted" ? styles.inputSurfaceMuted : styles.inputSurfaceSubtle,
    focused ? styles.inputShellFocused : undefined,
    hasError ? styles.inputShellError : undefined,
    disabled ? styles.inputShellDisabled : undefined
  );

  return (
    <div className={styles.fieldWrapper}>
      {label ? (
        <label htmlFor={inputId} className={styles.fieldLabel}>
          {label}
        </label>
      ) : null}
      <div className={shellClassName}>
        {leadingSlot ? <span aria-hidden="true">{leadingSlot}</span> : null}
        {multiline ? (
          <textarea
            id={inputId}
            value={value}
            rows={numberOfLines}
            placeholder={placeholder}
            disabled={disabled}
            dir={dir}
            aria-label={accessibilityLabel ?? label ?? placeholder}
            aria-invalid={hasError}
            aria-describedby={hasMessage ? messageId : undefined}
            data-testid={testID}
            className={styles.nativeTextarea}
            onFocus={() => {
              setFocused(true);
            }}
            onBlur={() => {
              setFocused(false);
            }}
            onChange={(event) => {
              onChangeText(event.target.value);
            }}
            onKeyDown={onKeyDown}
          />
        ) : (
          <input
            id={inputId}
            type={variant === "search" ? "search" : "text"}
            inputMode={variant === "currency" ? "decimal" : variant === "search" ? "search" : "text"}
            value={value}
            placeholder={placeholder}
            disabled={disabled}
            dir={dir}
            aria-label={accessibilityLabel ?? label ?? placeholder}
            aria-invalid={hasError}
            aria-describedby={hasMessage ? messageId : undefined}
            data-testid={testID}
            className={cx(
              styles.nativeInput,
              variant === "currency" ? styles.currencyInput : undefined
            )}
            onFocus={() => {
              setFocused(true);
            }}
            onBlur={() => {
              setFocused(false);
            }}
            onChange={(event) => {
              onChangeText(event.target.value);
            }}
            onKeyDown={onKeyDown}
          />
        )}
        {trailingSlot ?? null}
      </div>
      {hasError ? (
        <p id={messageId} role="alert" className={styles.inputErrorText}>
          {error}
        </p>
      ) : helperText ? (
        <p id={messageId} className={styles.inputHelperText}>
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
