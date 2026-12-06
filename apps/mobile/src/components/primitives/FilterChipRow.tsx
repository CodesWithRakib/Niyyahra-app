import type React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useMobileOptionalTheme } from "../../theme/ThemeProvider";

export interface FilterChipItem {
  readonly id: string;
  readonly label: string;
  readonly selected?: boolean;
  readonly disabled?: boolean;
}

export interface FilterChipRowProps {
  readonly chips: readonly FilterChipItem[];
  readonly onToggle: (id: string) => void;
  readonly horizontalScroll?: boolean;
  readonly accessibilityLabel?: string;
  readonly testID?: string;
}

export function FilterChipRow({
  chips,
  onToggle,
  horizontalScroll = false,
  accessibilityLabel = "Filters",
  testID,
}: FilterChipRowProps): React.JSX.Element {
  const { theme, direction, uiFont } = useMobileOptionalTheme();
  const isRtl = direction === "rtl";

  const content = chips.map((chip) => {
    const selected = Boolean(chip.selected);
    return (
      <Pressable
        key={chip.id}
        accessibilityRole="button"
        accessibilityState={{ selected, disabled: Boolean(chip.disabled) }}
        disabled={chip.disabled}
        onPress={() => {
          if (!chip.disabled) {
            onToggle(chip.id);
          }
        }}
        style={[
          styles.chip,
          theme.elevation,
          {
            backgroundColor: selected
              ? theme.palette.brand.primary
              : theme.palette.surface.subtle,
            borderRadius: theme.radii.selector,
            opacity: chip.disabled ? 0.45 : 1,
          },
        ]}
      >
        <Text
          style={[
            styles.chipLabel,
            {
              color: selected ? theme.palette.brand.onPrimary : theme.palette.text.primary,
              fontFamily: uiFont("semibold"),
            },
          ]}
        >
          {chip.label}
        </Text>
      </Pressable>
    );
  });

  if (horizontalScroll) {
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        accessibilityLabel={accessibilityLabel}
        testID={testID}
        contentContainerStyle={[styles.scrollContainer, isRtl ? styles.rowReverse : styles.rowNormal]}
      >
        {content}
      </ScrollView>
    );
  }

  return (
    <View
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      style={[styles.wrapContainer, isRtl ? styles.rowReverse : styles.rowNormal]}
    >
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapContainer: {
    flexWrap: "wrap",
    gap: 8,
  },
  scrollContainer: {
    gap: 8,
    paddingVertical: 4,
  },
  rowNormal: {
    flexDirection: "row",
  },
  rowReverse: {
    flexDirection: "row-reverse",
  },
  chip: {
    minHeight: 48,
    paddingHorizontal: 18,
    paddingVertical: 10,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 0,
  },
  chipLabel: {
    fontSize: 13,
    lineHeight: 19,
  },
});
