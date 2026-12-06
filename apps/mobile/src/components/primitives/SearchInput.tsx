import { Search, X } from "lucide-react-native";
import type React from "react";
import { Pressable, StyleSheet } from "react-native";
import { useMobileOptionalTheme } from "../../theme/ThemeProvider";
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
}: SearchInputProps): React.JSX.Element {
  const { theme } = useMobileOptionalTheme();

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
      testID={testID}
      leadingSlot={<Search size={18} color={theme.palette.icon.muted} />}
      trailingSlot={
        value.length > 0 && !disabled ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={clearLabel}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            onPress={handleClear}
            style={[
              styles.clearPill,
              theme.elevation,
              {
                backgroundColor: theme.palette.surface.muted,
                borderRadius: theme.radii.button,
              },
            ]}
          >
            <X size={16} color={theme.palette.text.primary} />
          </Pressable>
        ) : undefined
      }
    />
  );
}

const styles = StyleSheet.create({
  clearPill: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 0,
  },
});
