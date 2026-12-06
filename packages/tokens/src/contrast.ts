import type { DesignTokensDocument, ThemePalette } from "./schema.js";

export interface ContrastResult {
  readonly theme: "light" | "dark";
  readonly pair: string;
  readonly foreground: string;
  readonly background: string;
  readonly ratio: number;
  readonly passesAA: boolean;
}

function linearizeChannel(channelByte: number): number {
  const srgb = channelByte / 255;
  return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
}

/**
 * Computes WCAG 2.1 relative luminance for a 6-digit hex color string.
 */
export function relativeLuminance(hexColor: string): number {
  const cleaned = hexColor.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    throw new Error(`Invalid 6-digit hex color for luminance calculation: ${hexColor}`);
  }
  const r = parseInt(cleaned.slice(0, 2), 16);
  const g = parseInt(cleaned.slice(2, 4), 16);
  const b = parseInt(cleaned.slice(4, 6), 16);

  return (
    0.2126 * linearizeChannel(r) +
    0.7152 * linearizeChannel(g) +
    0.0722 * linearizeChannel(b)
  );
}

/**
 * Computes WCAG 2.1 contrast ratio between two 6-digit hex colors.
 */
export function contrastRatio(foregroundHex: string, backgroundHex: string): number {
  const lumA = relativeLuminance(foregroundHex);
  const lumB = relativeLuminance(backgroundHex);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

function evaluatePalette(
  theme: "light" | "dark",
  palette: ThemePalette
): ContrastResult[] {
  const pairs: ReadonlyArray<readonly [string, string, string]> = [
    ["text.primary / bg.canvas", palette.text.primary, palette.bg.canvas],
    ["text.primary / surface.primary", palette.text.primary, palette.surface.primary],
    ["text.primary / surface.subtle", palette.text.primary, palette.surface.subtle],
    ["text.primary / surface.muted", palette.text.primary, palette.surface.muted],
    ["text.primary / surface.elevated", palette.text.primary, palette.surface.elevated],
    ["text.secondary / bg.canvas", palette.text.secondary, palette.bg.canvas],
    ["text.secondary / surface.primary", palette.text.secondary, palette.surface.primary],
    ["accent.text / surface.primary", palette.accent.text, palette.surface.primary],
    ["brand.onPrimary / brand.primary", palette.brand.onPrimary, palette.brand.primary],
    ["status.successText / status.successBg", palette.status.successText, palette.status.successBg],
    ["status.warningText / status.warningBg", palette.status.warningText, palette.status.warningBg],
    ["status.errorText / status.errorBg", palette.status.errorText, palette.status.errorBg],
    ["status.infoText / status.infoBg", palette.status.infoText, palette.status.infoBg],
  ];

  return pairs.map(([pair, foreground, background]) => {
    const ratio = contrastRatio(foreground, background);
    return {
      theme,
      pair,
      foreground,
      background,
      ratio: Number(ratio.toFixed(2)),
      passesAA: ratio >= 4.5,
    };
  });
}

/**
 * Verifies all Light and Dark text/surface pairs against WCAG 2.1 AA (4.5:1).
 */
export function auditTokensContrast(doc: DesignTokensDocument): ContrastResult[] {
  return [
    ...evaluatePalette("light", doc.themes.light),
    ...evaluatePalette("dark", doc.themes.dark),
  ];
}
