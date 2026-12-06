import type React from "react";
import { useState } from "react";
import {
  TextInput as RnTextInput,
  StyleSheet,
  Text,
  View,
  type KeyboardTypeOptions,
} from "react-native";
import { useMobileOptionalTheme } from "../../theme/ThemeProvider";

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
}: TextInputProps): React.JSX.Element {
  const { theme, direction, uiFont } = useMobileOptionalTheme();
  const [focused, setFocused] = useState(false);

  const hasError = typeof error === "string" && error.length > 0;
  const isRtl = direction === "rtl";

  const baseBg =
    surfaceTone === "muted" ? theme.palette.surface.muted : theme.palette.surface.subtle;
  const resolvedBg = hasError
    ? theme.palette.status.errorBg
    : focused
      ? theme.palette.surface.elevated
      : baseBg;

  const keyboardType: KeyboardTypeOptions =
    variant === "currency" ? "decimal-pad" : variant === "search" ? "web-search" : "default";

  return (
    <View style={styles.wrapper}>
      {label ? (
        <Text
          style={[
            styles.label,
            {
              color: theme.palette.text.secondary,
              fontFamily: uiFont("semibold"),
              textAlign: isRtl ? "right" : "left",
            },
          ]}
        >
          {label}
        </Text>
      ) : null}
      <View
        style={[
          styles.shell,
          theme.elevation,
          multiline ? styles.multilineShell : styles.singleLineShell,
          isRtl ? styles.rowReverse : styles.rowNormal,
          {
            backgroundColor: resolvedBg,
            borderRadius: multiline
              ? theme.radii.inputMultiline
              : theme.radii.inputSingleLine,
            opacity: disabled ? 0.5 : 1,
          },
        ]}
      >
        {leadingSlot ?? null}
        <RnTextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={theme.palette.text.tertiary}
          editable={!disabled}
          multiline={multiline}
          numberOfLines={multiline ? numberOfLines : 1}
          keyboardType={keyboardType}
          accessibilityLabel={accessibilityLabel ?? label ?? placeholder}
          accessibilityState={{ disabled }}
          testID={testID}
          onFocus={() => {
            setFocused(true);
          }}
          onBlur={() => {
            setFocused(false);
          }}
          style={[
            styles.input,
            multiline ? styles.textarea : undefined,
            variant === "currency" ? styles.currency : undefined,
            {
              color: theme.palette.text.primary,
              fontFamily: uiFont("regular"),
              textAlign: isRtl ? "right" : "left",
              writingDirection: direction,
            },
          ]}
        />
        {trailingSlot ?? null}
      </View>
      {hasError ? (
        <Text
          accessibilityRole="alert"
          style={[
            styles.helper,
            { color: theme.palette.status.errorText, textAlign: isRtl ? "right" : "left" },
          ]}
        >
          {error}
        </Text>
      ) : helperText ? (
        <Text
          style={[
            styles.helper,
            { color: theme.palette.text.secondary, textAlign: isRtl ? "right" : "left" },
          ]}
        >
          {helperText}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    gap: 8,
  },
  label: {
    fontSize: 13,
    lineHeight: 19,
    paddingHorizontal: 8,
  },
  shell: {
    alignItems: "center",
    gap: 8,
    borderWidth: 0,
  },
  rowNormal: {
    flexDirection: "row",
  },
  rowReverse: {
    flexDirection: "row-reverse",
  },
  singleLineShell: {
    minHeight: 48,
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  multilineShell: {
    minHeight: 112,
    alignItems: "flex-start",
    padding: 16,
  },
  input: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
    paddingVertical: 0,
  },
  textarea: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  currency: {
    fontVariant: ["tabular-nums"],
  },
  helper: {
    fontSize: 13,
    lineHeight: 19,
    paddingHorizontal: 8,
  },
});
