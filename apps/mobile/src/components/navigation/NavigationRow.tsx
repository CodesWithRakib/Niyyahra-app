import { ChevronLeft, ChevronRight } from "lucide-react-native";
import type React from "react";
import { Text, View } from "react-native";
import { useMobileOptionalTheme } from "../../theme/ThemeProvider";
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
  direction: dirOverride,
  disabled = false,
  onPress,
  testID,
}: NavigationRowProps): React.JSX.Element {
  const { theme, direction, uiFont } = useMobileOptionalTheme();
  const isRtl = (dirOverride ?? direction) === "rtl";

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
          {valueText ? (
            <Text style={{ color: theme.palette.text.secondary, fontFamily: uiFont("regular") }}>
              {valueText}
            </Text>
          ) : null}
          <View testID={testID ? `${testID}-chevron-${isRtl ? "rtl" : "ltr"}` : undefined}>
            {isRtl ? (
              <ChevronLeft size={18} color={theme.palette.icon.muted} />
            ) : (
              <ChevronRight size={18} color={theme.palette.icon.muted} />
            )}
          </View>
        </>
      }
    />
  );
}
