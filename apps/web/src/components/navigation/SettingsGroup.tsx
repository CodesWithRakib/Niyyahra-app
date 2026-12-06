import type React from "react";
import styles from "./navigation.module.css";

export interface SettingsGroupProps {
  readonly title?: string | undefined;
  readonly children: React.ReactNode;
  readonly testID?: string | undefined;
}

export function SettingsGroup({
  title,
  children,
  testID,
}: SettingsGroupProps): React.JSX.Element {
  return (
    <section data-testid={testID} className={styles.settingsGroupWrapper}>
      {title ? <h2 className={styles.settingsGroupHeading}>{title}</h2> : null}
      <div className={styles.settingsGroupSurface}>{children}</div>
    </section>
  );
}
