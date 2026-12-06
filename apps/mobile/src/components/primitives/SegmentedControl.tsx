import type React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useMobileOptionalTheme } from "../../theme/ThemeProvider";

export interface SegmentedOption<T extends string> {
  readonly value: T;
  readonly label: string;
  readonly disabled?: boolean;
}

export interface SegmentedControlProps<T extends string> {
  readonly options: readonly SegmentedOption<T>[];
  readonly value: T;
  readonly onChange: (value: T) => void;
  readonly accessibilityLabel?: string;
  readonly testID?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel = "Options",
  testID,
}: SegmentedControlProps<T>): React.JSX.Element {
  const { theme, direction, uiFont } = useMobileOptionalTheme();
  const isRtl = direction === "rtl";

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      style={[
        styles.track,
        theme.elevation,
        isRtl ? styles.rowReverse : styles.rowNormal,
        {
          backgroundColor: theme.palette.surface.subtle,
          borderRadius: theme.radii.selector,
        },
      ]}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected, disabled: Boolean(option.disabled) }}
            disabled={option.disabled}
            onPress={() => {
              if (!option.disabled) {
                onChange(option.value);
              }
            }}
            style={[
              styles.option,
              theme.elevation,
              {
                backgroundColor: selected ? theme.palette.surface.elevated : "transparent",
                borderRadius: theme.radii.selector,
                opacity: option.disabled ? 0.45 : 1,
              },
            ]}
          >
            <Text
              style={[
                styles.label,
                {
                  color: selected ? theme.palette.text.primary : theme.palette.text.secondary,
                  fontFamily: uiFont("semibold"),
                },
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexWrap: "wrap",
    alignSelf: "flex-start",
    gap: 4,
    padding: 4,
    borderWidth: 0,
  },
  rowNormal: {
    flexDirection: "row",
  },
  rowReverse: {
    flexDirection: "row-reverse",
  },
  option: {
    minHeight: 40,
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 0,
  },
  label: {
    fontSize: 13,
    lineHeight: 19,
  },
});
