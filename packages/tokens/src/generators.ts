import type { DesignTokensDocument, ThemePalette } from "./schema.js";

function toKebabCase(input: string): string {
  return input.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
}

function flattenThemeVars(palette: ThemePalette): string[] {
  const lines: string[] = [];
  for (const [groupKey, groupVal] of Object.entries(palette)) {
    const entries = Object.entries(groupVal as Record<string, string>);
    for (const [tokenKey, tokenValue] of entries) {
      lines.push(`  --ny-${toKebabCase(groupKey)}-${toKebabCase(tokenKey)}: ${tokenValue};`);
    }
  }
  return lines;
}

/**
 * Generates Web CSS Custom Properties (`tokens.css`) directly from design-tokens.json.
 */
export function generateCssTokens(doc: DesignTokensDocument): string {
  const sharedLines: string[] = [
    `  --ny-shadow: ${doc.elevation.shadow};`,
  ];

  for (const [key, value] of Object.entries(doc.typography.families)) {
    sharedLines.push(`  --ny-font-${toKebabCase(key)}: ${value};`);
  }
  for (const [key, style] of Object.entries(doc.typography.scale)) {
    const k = toKebabCase(key);
    sharedLines.push(`  --ny-type-${k}-size: ${String(style.size)}px;`);
    sharedLines.push(`  --ny-type-${k}-line-height: ${String(style.lineHeight)}px;`);
    sharedLines.push(`  --ny-type-${k}-weight: ${style.weight};`);
    sharedLines.push(`  --ny-type-${k}-tracking: ${String(style.letterSpacing)}px;`);
  }
  for (const [key, value] of Object.entries(doc.spacing)) {
    sharedLines.push(`  --ny-space-${key}: ${String(value)}px;`);
  }
  for (const [key, value] of Object.entries(doc.radii)) {
    sharedLines.push(`  --ny-radius-${toKebabCase(key)}: ${String(value)}px;`);
  }
  for (const [key, value] of Object.entries(doc.componentRadii)) {
    sharedLines.push(`  --ny-component-radius-${toKebabCase(key)}: ${String(value)}px;`);
  }
  for (const [key, value] of Object.entries(doc.motion.duration)) {
    sharedLines.push(`  --ny-motion-duration-${toKebabCase(key)}: ${String(value)}ms;`);
  }
  for (const [key, value] of Object.entries(doc.motion.easing)) {
    sharedLines.push(`  --ny-motion-easing-${toKebabCase(key)}: ${value};`);
  }

  return [
    "/* AUTO-GENERATED FROM docs/design/design-tokens.json — DO NOT EDIT MANUALLY */",
    ":root {",
    ...sharedLines,
    "}",
    "",
    ':root, [data-theme="light"] {',
    ...flattenThemeVars(doc.themes.light),
    "}",
    "",
    '[data-theme="dark"] {',
    ...flattenThemeVars(doc.themes.dark),
    "}",
    "",
  ].join("\n");
}

/**
 * Generates typed React Native / TypeScript token module (`tokens.ts`).
 */
export function generateTypeScriptTokens(doc: DesignTokensDocument): string {
  return [
    "// AUTO-GENERATED FROM docs/design/design-tokens.json — DO NOT EDIT MANUALLY",
    'import type { DesignTokensDocument } from "../src/schema.js";',
    "",
    `export const designTokens = ${JSON.stringify(doc, null, 2)} as const satisfies DesignTokensDocument;`,
    "",
    "export type ThemeMode = keyof typeof designTokens.themes;",
    "",
    "export function getThemePalette(mode: ThemeMode) {",
    "  return designTokens.themes[mode];",
    "}",
    "",
  ].join("\n");
}
