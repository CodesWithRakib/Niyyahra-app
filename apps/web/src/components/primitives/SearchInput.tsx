"use client";

import { Search, X } from "lucide-react";
import type React from "react";
import styles from "./primitives.module.css";
import { TextInput, type TextInputSurfaceTone } from "./TextInput";

export interface SearchInputProps {
  readonly value: string;
  readonly onChangeText: (value: string) => void;
  readonly onClear?: () => void;
  readonly placeholder?: string;
  readonly clearLabel?: string;
  readonly accessibilityLabel?: string;
  readonly surfaceTone?: TextInputSurfaceTone;
  readonly disabled?: boolean;
  readonly testID?: string;
  readonly dir?: "ltr" | "rtl" | "auto";
}

export function SearchInput({
  value,
  onChangeText,
  onClear,
  placeholder = "Search...",
  clearLabel = "Clear search",
  accessibilityLabel = "Search",
  surfaceTone = "subtle",
  disabled = false,
  testID,
  dir,
}: SearchInputProps): React.JSX.Element {
  const handleClear = (): void => {
    onChangeText("");
    onClear?.();
  };

  return (
    <TextInput
      variant="search"
      surfaceTone={surfaceTone}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      accessibilityLabel={accessibilityLabel}
      disabled={disabled}
      dir={dir}
      testID={testID}
      leadingSlot={<Search size={18} color="var(--ny-icon-muted)" />}
      onKeyDown={(event) => {
        if (event.key === "Escape" && value.length > 0 && !disabled) {
          event.preventDefault();
          handleClear();
        }
      }}
      trailingSlot={
        value.length > 0 && !disabled ? (
          <button
            type="button"
            className={styles.clearSearchBtn}
            aria-label={clearLabel}
            onClick={handleClear}
          >
            <X size={16} aria-hidden="true" />
          </button>
        ) : undefined
      }
    />
  );
}
