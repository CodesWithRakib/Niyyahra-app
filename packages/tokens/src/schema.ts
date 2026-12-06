export interface ThemePalette {
  readonly bg: {
    readonly canvas: string;
    readonly scrim: string;
  };
  readonly surface: {
    readonly primary: string;
    readonly subtle: string;
    readonly muted: string;
    readonly elevated: string;
  };
  readonly brand: {
    readonly primary: string;
    readonly primaryHover: string;
    readonly onPrimary: string;
  };
  readonly text: {
    readonly primary: string;
    readonly secondary: string;
    readonly tertiary: string;
    readonly inverse: string;
  };
  readonly icon: {
    readonly primary: string;
    readonly muted: string;
  };
  readonly accent: {
    readonly decorative: string;
    readonly text: string;
    readonly tint: string;
  };
  readonly focus: {
    readonly ring: string;
  };
  readonly status: {
    readonly successText: string;
    readonly successBg: string;
    readonly warningText: string;
    readonly warningBg: string;
    readonly errorText: string;
    readonly errorBg: string;
    readonly infoText: string;
    readonly infoBg: string;
  };
}

export interface TypeStyleToken {
  readonly size: number;
  readonly lineHeight: number;
  readonly weight: string;
  readonly letterSpacing: number;
}

export interface DesignTokensDocument {
  readonly $schema: string;
  readonly version: string;
  readonly elevation: {
    readonly shadow: "none";
    readonly androidElevation: 0;
  };
  readonly themes: {
    readonly light: ThemePalette;
    readonly dark: ThemePalette;
  };
  readonly typography: {
    readonly families: {
      readonly englishUI: string;
      readonly englishEditorial: string;
      readonly bangla: string;
      readonly arabicQuran: string;
      readonly arabicUI: string;
      readonly mono: string;
    };
    readonly scale: Record<string, TypeStyleToken>;
  };
  readonly spacing: Record<string, number>;
  readonly radii: Record<string, number>;
  readonly componentRadii: {
    readonly button: number;
    readonly badge: number;
    readonly inputSingleLine: number;
    readonly inputMultiline: number;
    readonly selector: number;
    readonly sheet: number;
    readonly editorialSurface: number;
  };
  readonly motion: {
    readonly duration: Record<string, number>;
    readonly easing: Record<string, string>;
  };
}

function assertRecord(value: unknown, label: string): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error(`Expected object for ${label}`);
  }
  return value as Record<string, unknown>;
}

/**
 * Validates that a parsed design-tokens.json payload adheres strictly to
 * NIYYAHRA's borderless, shadowless, pill-control editorial rules.
 */
export function validateTokensDocument(raw: unknown): DesignTokensDocument {
  const doc = assertRecord(raw, "design-tokens.json");
  const elevation = assertRecord(doc["elevation"], "elevation");

  if (elevation["shadow"] !== "none" || elevation["androidElevation"] !== 0) {
    throw new Error("Design tokens must enforce zero shadows (shadow: 'none', androidElevation: 0).");
  }

  const themes = assertRecord(doc["themes"], "themes");
  for (const themeKey of ["light", "dark"] as const) {
    const theme = assertRecord(themes[themeKey], `themes.${themeKey}`);
    if ("border" in theme) {
      throw new Error(`Theme '${themeKey}' must not define visible border tokens.`);
    }
  }

  const componentRadii = assertRecord(doc["componentRadii"], "componentRadii");
  for (const pillKey of ["button", "badge", "inputSingleLine", "selector"] as const) {
    if (componentRadii[pillKey] !== 9999) {
      throw new Error(`componentRadii.${pillKey} must be full-radius pill (9999).`);
    }
  }

  return raw as DesignTokensDocument;
}
