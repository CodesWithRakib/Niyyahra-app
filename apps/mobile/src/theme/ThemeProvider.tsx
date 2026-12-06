import { getDictionary, getDirectionForLocale, type TranslationDictionary } from "@niyyahra/i18n";
import { createNativeTheme } from "@niyyahra/tokens/native";
import type { ThemeMode as ResolvedThemeMode } from "@niyyahra/tokens";
import type { Locale, ThemeMode } from "@niyyahra/validation";
import type React from "react";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { AccessibilityInfo, useColorScheme } from "react-native";
import { applyLocaleDirection } from "../services/rtl";
import {
  type FontWeightRole,
  resolveQuranArabicFontFamily,
  resolveUiFontFamily,
} from "./fonts";

export interface MobileFoundationThemeContextValue {
  readonly themePreference: ThemeMode;
  readonly resolvedTheme: ResolvedThemeMode;
  readonly theme: ReturnType<typeof createNativeTheme>;
  readonly locale: Locale;
  readonly direction: "ltr" | "rtl";
  readonly reduceMotion: boolean;
  readonly requiresNativeRestartForRtl: boolean;
  readonly dictionary: TranslationDictionary;
  readonly uiFont: (weight?: FontWeightRole) => string;
  readonly quranFont: (bold?: boolean) => string;
  readonly onChangeTheme: (mode: ThemeMode) => void;
  readonly onChangeLocale: (locale: Locale) => void;
}

const ThemeContext = createContext<MobileFoundationThemeContextValue | null>(null);

export interface MobileThemeProviderProps {
  readonly themePreference: ThemeMode;
  readonly locale: Locale;
  readonly reduceMotion?: boolean;
  readonly onChangeTheme: (mode: ThemeMode) => void;
  readonly onChangeLocale: (locale: Locale) => void;
  readonly children: React.ReactNode;
}

export function resolveNativeThemeMode(
  preference: ThemeMode,
  systemScheme: "light" | "dark" | null | undefined
): ResolvedThemeMode {
  if (preference === "light" || preference === "dark") {
    return preference;
  }
  return systemScheme === "dark" ? "dark" : "light";
}

export function MobileThemeProvider({
  themePreference,
  locale,
  reduceMotion: reduceMotionOverride,
  onChangeTheme,
  onChangeLocale,
  children,
}: MobileThemeProviderProps): React.JSX.Element {
  const systemScheme = useColorScheme();
  const [osReduceMotion, setOsReduceMotion] = useState(false);
  const resolvedTheme = resolveNativeThemeMode(themePreference, systemScheme);

  useEffect(() => {
    const controller = new AbortController();
    const isAborted = (): boolean => controller.signal.aborted;
    void AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (!isAborted()) {
          setOsReduceMotion(enabled);
        }
      })
      .catch(() => undefined);

    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", (enabled) => {
      setOsReduceMotion(enabled);
    });
    return () => {
      controller.abort();
      sub.remove();
    };
  }, []);

  const effectiveReduceMotion = reduceMotionOverride ?? osReduceMotion;

  const value = useMemo<MobileFoundationThemeContextValue>(() => {
    const rtlState = applyLocaleDirection(locale);
    return {
      themePreference,
      resolvedTheme,
      theme: createNativeTheme(resolvedTheme),
      locale,
      direction: getDirectionForLocale(locale),
      reduceMotion: effectiveReduceMotion,
      requiresNativeRestartForRtl: rtlState.requiresNativeRestart,
      dictionary: getDictionary(locale),
      uiFont: (weight = "regular") => resolveUiFontFamily(locale, weight),
      quranFont: (bold = false) => resolveQuranArabicFontFamily(bold),
      onChangeTheme,
      onChangeLocale,
    };
  }, [
    effectiveReduceMotion,
    locale,
    onChangeLocale,
    onChangeTheme,
    resolvedTheme,
    themePreference,
  ]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useMobileOptionalTheme(): MobileFoundationThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (ctx) {
    return ctx;
  }
  return {
    themePreference: "light",
    resolvedTheme: "light",
    theme: createNativeTheme("light"),
    locale: "en",
    direction: "ltr",
    reduceMotion: false,
    requiresNativeRestartForRtl: false,
    dictionary: getDictionary("en"),
    uiFont: (weight = "regular") => resolveUiFontFamily("en", weight),
    quranFont: (bold = false) => resolveQuranArabicFontFamily(bold),
    onChangeTheme: () => undefined,
    onChangeLocale: () => undefined,
  };
}

export function useMobileFoundationTheme(): MobileFoundationThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useMobileFoundationTheme must be used inside MobileThemeProvider.");
  }
  return ctx;
}
