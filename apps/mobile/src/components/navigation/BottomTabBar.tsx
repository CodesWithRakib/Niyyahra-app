import { BookOpen, Compass, Home, Sparkles, User } from "lucide-react-native";
import type React from "react";
import { useContext } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaInsetsContext } from "react-native-safe-area-context";
import { useMobileOptionalTheme } from "../../theme/ThemeProvider";

export type PrimaryTabKey = "home" | "quran" | "prayer" | "amal" | "profile";

export interface PrimaryTabItem {
  readonly key: PrimaryTabKey;
  readonly label: string;
}

export const DEFAULT_PRIMARY_TABS: readonly PrimaryTabItem[] = [
  { key: "home", label: "Home" },
  { key: "quran", label: "Quran" },
  { key: "prayer", label: "Prayer" },
  { key: "amal", label: "Amal" },
  { key: "profile", label: "Profile" },
];

export interface BottomTabBarProps {
  readonly activeTab: PrimaryTabKey;
  readonly onSelectTab: (tab: PrimaryTabKey) => void;
  readonly tabs?: readonly PrimaryTabItem[] | undefined;
  readonly accessibilityLabel?: string | undefined;
  readonly testID?: string | undefined;
}

function TabIcon({
  tabKey,
  color,
}: {
  readonly tabKey: PrimaryTabKey;
  readonly color: string;
}): React.JSX.Element {
  switch (tabKey) {
    case "home":
      return <Home size={20} color={color} />;
    case "quran":
      return <BookOpen size={20} color={color} />;
    case "prayer":
      return <Compass size={20} color={color} />;
    case "amal":
      return <Sparkles size={20} color={color} />;
    case "profile":
      return <User size={20} color={color} />;
  }
}

export function BottomTabBar({
  activeTab,
  onSelectTab,
  tabs = DEFAULT_PRIMARY_TABS,
  accessibilityLabel = "Primary navigation",
  testID,
}: BottomTabBarProps): React.JSX.Element {
  const { theme, direction, uiFont } = useMobileOptionalTheme();
  const insets = useContext(SafeAreaInsetsContext);
  const bottomInset = insets?.bottom ?? 0;
  const isRtl = direction === "rtl";
  const normalizedTabs = tabs.slice(0, 5);

  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      style={[
        styles.bar,
        theme.elevation,
        isRtl ? styles.rowReverse : styles.rowNormal,
        {
          backgroundColor: theme.palette.surface.primary,
          paddingBottom: Math.max(8, bottomInset),
        },
      ]}
    >
      {normalizedTabs.map((tab) => {
        const active = tab.key === activeTab;
        const iconColor = active ? theme.palette.brand.primary : theme.palette.icon.muted;

        return (
          <Pressable
            key={tab.key}
            accessibilityRole="tab"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected: active }}
            onPress={() => {
              onSelectTab(tab.key);
            }}
            style={styles.tabItem}
          >
            <View
              style={[
                styles.indicatorPill,
                theme.elevation,
                {
                  backgroundColor: active ? theme.palette.accent.tint : "transparent",
                  borderRadius: theme.radii.badge,
                },
              ]}
            >
              <TabIcon tabKey={tab.key} color={iconColor} />
            </View>
            <Text
              numberOfLines={1}
              maxFontSizeMultiplier={1.6}
              style={[
                styles.tabLabel,
                {
                  color: active ? theme.palette.brand.primary : theme.palette.text.secondary,
                  fontFamily: uiFont("semibold"),
                },
              ]}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    minHeight: 64,
    paddingTop: 8,
    paddingHorizontal: 8,
    alignItems: "center",
    borderWidth: 0,
  },
  rowNormal: {
    flexDirection: "row",
  },
  rowReverse: {
    flexDirection: "row-reverse",
  },
  tabItem: {
    flex: 1,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 4,
  },
  indicatorPill: {
    width: 56,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 0,
  },
  tabLabel: {
    fontSize: 12,
    lineHeight: 16,
  },
});
