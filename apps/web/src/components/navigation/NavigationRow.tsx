"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import type React from "react";
import { ListRow } from "./ListRow";

export interface NavigationRowProps {
  readonly title: string;
  readonly subtitle?: string | undefined;
  readonly valueText?: string | undefined;
  readonly leadingIcon?: React.ReactNode | undefined;
  readonly direction?: "ltr" | "rtl" | undefined;
  readonly disabled?: boolean | undefined;
  readonly onPress: () => void;
  readonly testID?: string | undefined;
}

export function NavigationRow({
  title,
  subtitle,
  valueText,
  leadingIcon,
  direction,
  disabled = false,
  onPress,
  testID,
}: NavigationRowProps): React.JSX.Element {
  const resolvedDir =
    direction ??
    (typeof document !== "undefined" && document.documentElement.dir === "rtl" ? "rtl" : "ltr");
  const isRtl = resolvedDir === "rtl";

  return (
    <ListRow
      title={title}
      subtitle={subtitle}
      leadingSlot={leadingIcon}
      disabled={disabled}
      onPress={onPress}
      testID={testID}
      trailingSlot={
        <>
          {valueText ? <span>{valueText}</span> : null}
          {isRtl ? (
            <ChevronLeft
              size={18}
              color="var(--ny-icon-muted)"
              aria-hidden="true"
              data-testid={testID ? `${testID}-chevron-rtl` : undefined}
            />
          ) : (
            <ChevronRight
              size={18}
              color="var(--ny-icon-muted)"
              aria-hidden="true"
              data-testid={testID ? `${testID}-chevron-ltr` : undefined}
            />
          )}
        </>
      }
    />
  );
}
