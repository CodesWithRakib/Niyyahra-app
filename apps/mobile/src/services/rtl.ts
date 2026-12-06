import { getDirectionForLocale } from "@niyyahra/i18n";
import type { Locale } from "@niyyahra/validation";
import { I18nManager } from "react-native";

export interface RtlTransitionResult {
  readonly direction: "ltr" | "rtl";
  readonly requiresNativeRestart: boolean;
}

/**
 * Applies text direction rules cleanly for React Native:
 * - Updates React Native's native layout mirroring policy for RTL languages (`ar`).
 * - Flags whether native layout direction toggled relative to `I18nManager.isRTL`.
 */
export function applyLocaleDirection(locale: Locale): RtlTransitionResult {
  const direction = getDirectionForLocale(locale);
  const targetRtl = direction === "rtl";
  I18nManager.allowRTL(targetRtl);
  I18nManager.forceRTL(targetRtl);

  return {
    direction,
    requiresNativeRestart: I18nManager.isRTL !== targetRtl,
  };
}
