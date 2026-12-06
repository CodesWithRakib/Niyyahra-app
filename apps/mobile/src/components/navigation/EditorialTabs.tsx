import type React from "react";
import { useEffect, useRef } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { useMobileOptionalTheme } from "../../theme/ThemeProvider";

export interface EditorialTabOption<T extends string> {
  readonly value: T;
  readonly label: string;
}

export interface EditorialTabsProps<T extends string> {
  readonly tabs: readonly EditorialTabOption<T>[];
  readonly value: T;
  readonly onChange: (value: T) => void;
  readonly reduceMotion?: boolean | undefined;
  readonly accessibilityLabel?: string | undefined;
  readonly testID?: string | undefined;
}

export function EditorialTabs<T extends string>({
  tabs,
  value,
  onChange,
  reduceMotion: reduceMotionOverride,
  accessibilityLabel = "Section tabs",
  testID,
}: EditorialTabsProps<T>): React.JSX.Element {
  const { theme, direction, reduceMotion, uiFont } = useMobileOptionalTheme();
  const isReduced = reduceMotionOverride ?? reduceMotion;
  const isRtl = direction === "rtl";
  const indicatorAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isReduced) {
      indicatorAnim.setValue(1);
      return;
    }
    indicatorAnim.setValue(0.3);
    Animated.timing(indicatorAnim, {
      toValue: 1,
      duration: theme.motion.duration["fast"] ?? 160,
      useNativeDriver: true,
    }).start();
  }, [indicatorAnim, isReduced, theme.motion.duration, value]);

  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      style={[styles.row, isRtl ? styles.rowReverse : styles.rowNormal]}
    >
      {tabs.map((tab) => {
        const active = tab.value === value;
        return (
          <Pressable
            key={tab.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => {
              onChange(tab.value);
            }}
            style={styles.tabBtn}
          >
            <Text
              style={[
                styles.tabLabel,
                {
                  color: active ? theme.palette.text.primary : theme.palette.text.secondary,
                  fontFamily: uiFont("semibold"),
                },
              ]}
            >
              {tab.label}
            </Text>
            {active ? (
              <Animated.View
                style={[
                  styles.indicator,
                  {
                    backgroundColor: theme.palette.brand.primary,
                    opacity: indicatorAnim,
                  },
                ]}
              />
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexWrap: "wrap",
    gap: 16,
  },
  rowNormal: {
    flexDirection: "row",
  },
  rowReverse: {
    flexDirection: "row-reverse",
  },
  tabBtn: {
    position: "relative",
    minHeight: 48,
    paddingHorizontal: 4,
    paddingVertical: 12,
    justifyContent: "center",
  },
  tabLabel: {
    fontSize: 15,
    lineHeight: 22,
  },
  indicator: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 2,
    height: 2,
    borderRadius: 9999,
  },
});
