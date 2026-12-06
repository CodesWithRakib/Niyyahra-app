import { Amiri_400Regular, Amiri_700Bold } from "@expo-google-fonts/amiri";
import {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
} from "@expo-google-fonts/manrope";
import {
  NotoNaskhArabic_400Regular,
  NotoNaskhArabic_500Medium,
  NotoNaskhArabic_600SemiBold,
  NotoNaskhArabic_700Bold,
} from "@expo-google-fonts/noto-naskh-arabic";
import {
  NotoSansBengali_400Regular,
  NotoSansBengali_500Medium,
  NotoSansBengali_600SemiBold,
  NotoSansBengali_700Bold,
} from "@expo-google-fonts/noto-sans-bengali";
import type { FontSource } from "expo-font";
import type { Locale } from "@niyyahra/validation";

export const NIYYAHRA_MOBILE_FONTS: Record<string, FontSource> = {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
  NotoSansBengali_400Regular,
  NotoSansBengali_500Medium,
  NotoSansBengali_600SemiBold,
  NotoSansBengali_700Bold,
  NotoNaskhArabic_400Regular,
  NotoNaskhArabic_500Medium,
  NotoNaskhArabic_600SemiBold,
  NotoNaskhArabic_700Bold,
  Amiri_400Regular,
  Amiri_700Bold,
};

export type FontWeightRole = "regular" | "medium" | "semibold" | "bold";

export function resolveUiFontFamily(locale: Locale, weight: FontWeightRole = "regular"): string {
  if (locale === "bn") {
    switch (weight) {
      case "medium":
        return "NotoSansBengali_500Medium";
      case "semibold":
        return "NotoSansBengali_600SemiBold";
      case "bold":
        return "NotoSansBengali_700Bold";
      default:
        return "NotoSansBengali_400Regular";
    }
  }
  if (locale === "ar") {
    switch (weight) {
      case "medium":
        return "NotoNaskhArabic_500Medium";
      case "semibold":
        return "NotoNaskhArabic_600SemiBold";
      case "bold":
        return "NotoNaskhArabic_700Bold";
      default:
        return "NotoNaskhArabic_400Regular";
    }
  }
  switch (weight) {
    case "medium":
      return "Manrope_500Medium";
    case "semibold":
      return "Manrope_600SemiBold";
    case "bold":
      return "Manrope_700Bold";
    default:
      return "Manrope_400Regular";
  }
}

export function resolveQuranArabicFontFamily(bold = false): string {
  return bold ? "Amiri_700Bold" : "Amiri_400Regular";
}
