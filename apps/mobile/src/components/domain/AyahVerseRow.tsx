import { isolateLtr } from "@niyyahra/i18n";
import { Bookmark, Play } from "lucide-react-native";
import type React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useMobileOptionalTheme } from "../../theme/ThemeProvider";
import { Badge } from "../primitives/Badge";
import { ArabicScriptureBlock } from "./ArabicScriptureBlock";

export interface AyahVerseRowProps {
  readonly surahLabel: string;
  readonly citationKey: string;
  readonly arabicText: string;
  readonly ayahMarker: string;
  readonly translationText?: string | undefined;
  readonly translationLang?: "en" | "bn" | "ar" | undefined;
  readonly active?: boolean | undefined;
  readonly bookmarked?: boolean | undefined;
  readonly arabicFontSize?: number | undefined;
  readonly onPlayPress?: (() => void) | undefined;
  readonly onBookmarkPress?: (() => void) | undefined;
  readonly testID?: string | undefined;
}

export function AyahVerseRow({
  surahLabel,
  citationKey,
  arabicText,
  ayahMarker,
  translationText,
  translationLang = "en",
  active = false,
  bookmarked = false,
  arabicFontSize = 28,
  onPlayPress,
  onBookmarkPress,
  testID,
}: AyahVerseRowProps): React.JSX.Element {
  const { theme, direction, uiFont } = useMobileOptionalTheme();
  const isRtl = direction === "rtl";

  return (
    <View
      testID={testID}
      style={[
        styles.container,
        theme.elevation,
        {
          backgroundColor: active ? theme.palette.accent.tint : "transparent",
          borderRadius: theme.radii.editorialSurface,
        },
      ]}
    >
      <View style={[styles.header, isRtl ? styles.rowReverse : styles.rowNormal]}>
        <View style={[styles.citationWrap, isRtl ? styles.rowReverse : styles.rowNormal]}>
          <Text
            style={[
              styles.surahLabel,
              { color: theme.palette.text.primary, fontFamily: uiFont("semibold") },
            ]}
          >
            {surahLabel}
          </Text>
          <Badge
            label={isolateLtr(citationKey)}
            tone={active ? "accent" : "neutral"}
            showDefaultIcon={false}
          />
        </View>

        <View style={[styles.actions, isRtl ? styles.rowReverse : styles.rowNormal]}>
          {onPlayPress ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Play verse ${citationKey}`}
              onPress={onPlayPress}
              style={[
                styles.actionPill,
                theme.elevation,
                { backgroundColor: theme.palette.surface.subtle },
              ]}
            >
              <Play size={16} color={theme.palette.text.primary} />
            </Pressable>
          ) : null}
          {onBookmarkPress ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Bookmark verse ${citationKey}`}
              accessibilityState={{ selected: bookmarked }}
              onPress={onBookmarkPress}
              style={[
                styles.actionPill,
                theme.elevation,
                { backgroundColor: theme.palette.surface.subtle },
              ]}
            >
              <Bookmark
                size={16}
                color={theme.palette.text.primary}
                fill={bookmarked ? theme.palette.text.primary : "none"}
              />
            </Pressable>
          ) : null}
        </View>
      </View>

      <ArabicScriptureBlock
        text={arabicText}
        ayahMarker={ayahMarker}
        fontSize={arabicFontSize}
        testID={testID ? `${testID}-arabic` : undefined}
      />

      {translationText ? (
        <Text
          accessibilityLanguage={translationLang}
          style={[
            styles.translation,
            {
              color: theme.palette.text.secondary,
              fontFamily: uiFont("regular"),
              textAlign: translationLang === "ar" ? "right" : "left",
            },
          ]}
        >
          {translationText}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 12,
    borderWidth: 0,
  },
  header: {
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  citationWrap: {
    alignItems: "center",
    gap: 8,
  },
  surahLabel: {
    fontSize: 14,
    lineHeight: 20,
  },
  actions: {
    alignItems: "center",
    gap: 8,
  },
  rowNormal: {
    flexDirection: "row",
  },
  rowReverse: {
    flexDirection: "row-reverse",
  },
  actionPill: {
    minWidth: 44,
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 9999,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 0,
  },
  translation: {
    fontSize: 16,
    lineHeight: 26,
  },
});
