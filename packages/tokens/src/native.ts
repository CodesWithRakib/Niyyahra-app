import { designTokens, type ThemeMode } from "../generated/tokens.js";
import type { DesignTokensDocument, ThemePalette } from "./schema.js";

/**
 * Platform-neutral React Native StyleSheet token adapter consuming generated static tokens
 * (zero Node `fs` dependency, Metro/Expo safe).
 */
export function createNativeTheme(mode: ThemeMode): {
  readonly mode: ThemeMode;
  readonly palette: ThemePalette;
  readonly elevation: { readonly shadowColor: "transparent"; readonly elevation: 0 };
  readonly radii: DesignTokensDocument["componentRadii"];
  readonly spacing: DesignTokensDocument["spacing"];
  readonly typography: DesignTokensDocument["typography"];
  readonly motion: DesignTokensDocument["motion"];
} {
  return {
    mode,
    palette: designTokens.themes[mode],
    elevation: { shadowColor: "transparent", elevation: 0 },
    radii: designTokens.componentRadii,
    spacing: designTokens.spacing,
    typography: designTokens.typography,
    motion: designTokens.motion,
  };
}
