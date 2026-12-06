import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  auditTokensContrast,
  designTokens,
  validateTokensDocument,
} from "../src/index.js";
import {
  generateCssTokens,
  generateTypeScriptTokens,
  loadCanonicalTokens,
} from "../src/node.js";
import { createNativeTheme } from "../src/native.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

describe("@niyyahra/tokens", () => {
  it("loads canonical design-tokens.json with zero borders, zero shadows, and pill radii", () => {
    const tokens = loadCanonicalTokens();
    expect(tokens.elevation.shadow).toBe("none");
    expect(tokens.elevation.androidElevation).toBe(0);
    expect(tokens.componentRadii.button).toBe(9999);
    expect(tokens.componentRadii.badge).toBe(9999);
    expect(tokens.componentRadii.inputSingleLine).toBe(9999);
    expect(tokens.componentRadii.selector).toBe(9999);
    expect("border" in tokens.themes.light).toBe(false);
    expect("border" in tokens.themes.dark).toBe(false);
    expect(designTokens.version).toBe(tokens.version);
  });

  it("rejects documents introducing shadows or visible border tokens", () => {
    const valid = loadCanonicalTokens();
    const withShadow = {
      ...valid,
      elevation: { shadow: "0 2px 8px rgba(0,0,0,0.1)", androidElevation: 2 },
    };
    expect(() => validateTokensDocument(withShadow)).toThrow(/zero shadows/i);

    const withBorder = {
      ...valid,
      themes: {
        ...valid.themes,
        light: { ...valid.themes.light, border: { subtle: "#000" } },
      },
    };
    expect(() => validateTokensDocument(withBorder)).toThrow(/border tokens/i);
  });

  it("passes WCAG 2.1 AA contrast (>= 4.5:1) for every Light & Dark text/surface pair", () => {
    const tokens = loadCanonicalTokens();
    const results = auditTokensContrast(tokens);
    expect(results.length).toBe(26);
    for (const result of results) {
      expect(result.passesAA, `${result.theme} ${result.pair} was ${String(result.ratio)}:1`).toBe(true);
    }
  });

  it("generates CSS and TypeScript outputs matching canonical JSON 1:1", () => {
    const tokens = loadCanonicalTokens();
    const css = generateCssTokens(tokens);
    const ts = generateTypeScriptTokens(tokens);

    expect(css).toContain("--ny-shadow: none;");
    expect(css).toContain("--ny-bg-canvas: #F5F1E8;");
    expect(css).toContain("--ny-bg-canvas: #102E28;");
    expect(css).toContain("--ny-component-radius-button: 9999px;");
    expect(ts).toContain('"shadow": "none"');

    const generatedCssPath = resolve(__dirname, "../generated/tokens.css");
    const generatedCssOnDisk = readFileSync(generatedCssPath, "utf8");
    expect(generatedCssOnDisk).toBe(css);
  });

  it("provides zero-elevation native theme adapter for Light and Dark modes", () => {
    const light = createNativeTheme("light");
    const dark = createNativeTheme("dark");
    expect(light.elevation.elevation).toBe(0);
    expect(light.palette.surface.elevated).toBe("#FFFFFF");
    expect(dark.palette.brand.primary).toBe("#D7BF87");
  });
});
