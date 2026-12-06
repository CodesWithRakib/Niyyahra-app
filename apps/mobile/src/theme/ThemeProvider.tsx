import { getDictionary, getDirectionForLocale, type TranslationDictionary } from "@niyyahra/i18n";
import { createNativeTheme } from "@niyyahra/tokens/native";
import type { ThemeMode as ResolvedThemeMode } from "@niyyahra/tokens";
import type { Locale, ThemeMode } from "@niyyahra/validation";
import type React from "react";
import { createContext, useContext, useMemo } from "react";
import { useColorScheme } from "react-native";
import { applyLocaleDirection } from "../services/rtl";

export interface MobileFoundationThemeContextValue {
  readonly themePreference: ThemeMode;
  readonly resolvedTheme: ResolvedThemeMode;
  readonly theme: ReturnType<typeof createNativeTheme>;
  readonly locale: Locale;
  readonly direction: "ltr" | "rtl";
  readonly requiresNativeRestartForRtl: boolean;
  readonly dictionary: TranslationDictionary;
  readonly onChangeTheme: (mode: ThemeMode) => void;
  readonly onChangeLocale: (locale: Locale) => void;
}

const ThemeContext = createContext<MobileFoundationThemeContextValue | null>(null);

export interface MobileThemeProviderProps {
  readonly themePreference: ThemeMode;
  readonly locale: Locale;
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
  onChangeTheme,
  onChangeLocale,
  children,
}: MobileThemeProviderProps): React.JSX.Element {
  const systemScheme = useColorScheme();
  const resolvedTheme = resolveNativeThemeMode(themePreference, systemScheme);

  const value = useMemo<MobileFoundationThemeContextValue>(() => {
    const rtlState = applyLocaleDirection(locale);
    return {
      themePreference,
      resolvedTheme,
      theme: createNativeTheme(resolvedTheme),
      locale,
      direction: getDirectionForLocale(locale),
      requiresNativeRestartForRtl: rtlState.requiresNativeRestart,
      dictionary: getDictionary(locale),
      onChangeTheme,
      onChangeLocale,
    };
  }, [locale, onChangeLocale, onChangeTheme, resolvedTheme, themePreference]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useMobileFoundationTheme(): MobileFoundationThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useMobileFoundationTheme must be used inside MobileThemeProvider.");
  }
  return ctx;
}
