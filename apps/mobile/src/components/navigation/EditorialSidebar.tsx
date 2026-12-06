import type React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useMobileOptionalTheme } from "../../theme/ThemeProvider";

export type EditorialPillarGroupKey = "practice" | "knowledge" | "growth" | "account";

export interface EditorialSidebarItem {
  readonly id: string;
  readonly label: string;
  readonly icon?: React.ReactNode | undefined;
}

export interface EditorialSidebarGroup {
  readonly key: EditorialPillarGroupKey;
  readonly title: string;
  readonly items: readonly EditorialSidebarItem[];
}

export interface EditorialSidebarProps {
  readonly groups: readonly EditorialSidebarGroup[];
  readonly activeItemId: string;
  readonly onSelectItem: (id: string) => void;
  readonly headerSlot?: React.ReactNode | undefined;
  readonly accessibilityLabel?: string | undefined;
  readonly testID?: string | undefined;
}

export function EditorialSidebar({
  groups,
  activeItemId,
  onSelectItem,
  headerSlot,
  accessibilityLabel = "Workspace sections",
  testID,
}: EditorialSidebarProps): React.JSX.Element {
  const { theme, direction, uiFont } = useMobileOptionalTheme();
  const isRtl = direction === "rtl";

  return (
    <View
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      style={[
        styles.sidebar,
        theme.elevation,
        { backgroundColor: theme.palette.surface.subtle },
      ]}
    >
      {headerSlot ? <View style={styles.header}>{headerSlot}</View> : null}
      {groups.map((group) => (
        <View key={group.key} style={styles.group}>
          <Text
            style={[
              styles.groupTitle,
              {
                color: theme.palette.text.tertiary,
                fontFamily: uiFont("semibold"),
                textAlign: isRtl ? "right" : "left",
              },
            ]}
          >
            {group.title}
          </Text>
          {group.items.map((item) => {
            const active = item.id === activeItemId;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => {
                  onSelectItem(item.id);
                }}
                style={[
                  styles.item,
                  theme.elevation,
                  isRtl ? styles.rowReverse : styles.rowNormal,
                  {
                    backgroundColor: active ? theme.palette.brand.primary : "transparent",
                    borderRadius: theme.radii.selector,
                  },
                ]}
              >
                {item.icon ?? null}
                <Text
                  style={[
                    styles.itemLabel,
                    {
                      color: active ? theme.palette.brand.onPrimary : theme.palette.text.primary,
                      fontFamily: uiFont(active ? "semibold" : "medium"),
                      textAlign: isRtl ? "right" : "left",
                    },
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    width: 260,
    paddingVertical: 24,
    paddingHorizontal: 16,
    gap: 24,
    borderWidth: 0,
  },
  header: {
    paddingHorizontal: 12,
  },
  group: {
    gap: 4,
  },
  groupTitle: {
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.5,
    paddingHorizontal: 12,
    paddingBottom: 4,
  },
  item: {
    minHeight: 48,
    paddingHorizontal: 12,
    paddingVertical: 10,
    alignItems: "center",
    gap: 12,
    borderWidth: 0,
  },
  rowNormal: {
    flexDirection: "row",
  },
  rowReverse: {
    flexDirection: "row-reverse",
  },
  itemLabel: {
    fontSize: 15,
    lineHeight: 22,
  },
});
