"use client";

import { BookOpen, Compass, Home, Sparkles, User } from "lucide-react";
import type React from "react";
import { cx } from "../shared/classNames";
import styles from "./navigation.module.css";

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
  active,
}: {
  readonly tabKey: PrimaryTabKey;
  readonly active: boolean;
}): React.JSX.Element {
  const color = active ? "var(--ny-brand-primary)" : "var(--ny-icon-muted)";
  switch (tabKey) {
    case "home":
      return <Home size={20} color={color} aria-hidden="true" />;
    case "quran":
      return <BookOpen size={20} color={color} aria-hidden="true" />;
    case "prayer":
      return <Compass size={20} color={color} aria-hidden="true" />;
    case "amal":
      return <Sparkles size={20} color={color} aria-hidden="true" />;
    case "profile":
      return <User size={20} color={color} aria-hidden="true" />;
  }
}

export function BottomTabBar({
  activeTab,
  onSelectTab,
  tabs = DEFAULT_PRIMARY_TABS,
  accessibilityLabel = "Primary navigation",
  testID,
}: BottomTabBarProps): React.JSX.Element {
  const normalizedTabs = tabs.slice(0, 5);

  return (
    <nav aria-label={accessibilityLabel} data-testid={testID} className={styles.bottomTabBar}>
      {normalizedTabs.map((tab) => {
        const active = tab.key === activeTab;
        return (
          <button
            key={tab.key}
            type="button"
            aria-current={active ? "page" : undefined}
            aria-label={tab.label}
            className={styles.bottomTabItem}
            onClick={() => {
              onSelectTab(tab.key);
            }}
          >
            <span className={cx(styles.bottomTabPill, active ? styles.bottomTabPillActive : undefined)}>
              <TabIcon tabKey={tab.key} active={active} />
            </span>
            <span className={cx(styles.bottomTabLabel, active ? styles.bottomTabLabelActive : undefined)}>
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
