import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig(
  {
    ignores: [
      "**/node_modules/**",
      "**/dist/**",
      "**/dist-gen/**",
      "**/.next/**",
      "**/.turbo/**",
      "**/generated/**",
      "**/coverage/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked.map((config) => ({
    ...config,
    files: ["**/*.ts", "**/*.tsx"],
  })),
  {
    files: ["**/*.ts", "**/*.tsx"],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { prefer: "type-imports", fixStyle: "inline-type-imports" },
      ],
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
    },
  },
  {
    // Shared core packages must remain pure TypeScript with zero UI/framework lock-in
    files: [
      "packages/tokens/src/**/*.ts",
      "packages/domain/src/**/*.ts",
      "packages/validation/src/**/*.ts",
      "packages/i18n/src/**/*.ts",
      "packages/api-client/src/**/*.ts",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "react",
                "react-dom",
                "react-native",
                "expo",
                "expo-*",
                "next",
                "next/*",
                "@nestjs/*",
              ],
              message:
                "Shared core packages must remain framework-agnostic (zero React/RN/Next/NestJS imports).",
            },
          ],
        },
      ],
    },
  },
  {
    // Enforce strict separation between apps
    files: ["apps/mobile/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["**/apps/web/**", "**/apps/api/**", "next", "next/*", "@nestjs/*"],
              message: "apps/mobile cannot import from apps/web or apps/api.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["apps/web/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["**/apps/mobile/**", "**/apps/api/**", "react-native", "expo*"],
              message: "apps/web cannot import from apps/mobile or apps/api.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["apps/api/**/*.ts"],
    rules: {
      "@typescript-eslint/no-extraneous-class": [
        "error",
        { allowWithDecorator: true },
      ],
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "**/apps/mobile/**",
                "**/apps/web/**",
                "react",
                "react-native",
                "next",
                "next/*",
              ],
              message: "apps/api cannot import from apps/mobile or apps/web.",
            },
          ],
        },
      ],
    },
  }
);
