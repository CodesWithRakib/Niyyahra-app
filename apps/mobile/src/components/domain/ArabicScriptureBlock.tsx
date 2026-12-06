import type React from "react";
import { StyleSheet, Text } from "react-native";
import { useMobileOptionalTheme } from "../../theme/ThemeProvider";

export interface ArabicScriptureBlockProps {
  readonly text: string;
  readonly ayahMarker?: string | undefined;
  readonly fontSize?: number | undefined;
  readonly align?: "right" | "center" | undefined;
  readonly testID?: string | undefined;
}

export function ArabicScriptureBlock({
  text,
  ayahMarker,
  fontSize = 28,
  align = "right",
  testID,
}: ArabicScriptureBlockProps): React.JSX.Element {
  const { theme, quranFont } = useMobileOptionalTheme();
  const safeSize = Math.max(20, fontSize);
  const lineHeight = Math.round(safeSize * 2);

  return (
    <Text
      accessibilityLanguage="ar"
      testID={testID}
      style={[
        styles.arabicText,
        {
          color: theme.palette.text.primary,
          fontFamily: quranFont(false),
          fontSize: safeSize,
          lineHeight,
          letterSpacing: 0,
          textAlign: align,
          writingDirection: "rtl",
        },
      ]}
    >
      {ayahMarker ? `${text}\u00A0${ayahMarker}` : text}
    </Text>
  );
}

const styles = StyleSheet.create({
  arabicText: {
    letterSpacing: 0,
    writingDirection: "rtl",
  },
});
