"use client";

import type React from "react";
import { cx } from "../shared/classNames";
import styles from "./navigation.module.css";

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
  return (
    <aside aria-label={accessibilityLabel} data-testid={testID} className={styles.sidebar}>
      {headerSlot ? <div className={styles.sidebarHeader}>{headerSlot}</div> : null}
      {groups.map((group) => (
        <section key={group.key} className={styles.sidebarGroup} aria-label={group.title}>
          <h2 className={styles.sidebarGroupTitle}>{group.title}</h2>
          {group.items.map((item) => {
            const active = item.id === activeItemId;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? "page" : undefined}
                className={cx(styles.sidebarItem, active ? styles.sidebarItemActive : undefined)}
                onClick={() => {
                  onSelectItem(item.id);
                }}
              >
                {item.icon ? <span aria-hidden="true">{item.icon}</span> : null}
                <span>{item.label}</span>
              </button>
            );
          })}
        </section>
      ))}
    </aside>
  );
}
