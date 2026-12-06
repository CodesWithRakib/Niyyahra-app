import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { type DesignTokensDocument, validateTokensDocument } from "./schema.js";

export * from "./generators.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

/**
 * Node-only loader that reads `docs/design/design-tokens.json` directly from disk.
 */
export function loadCanonicalTokens(): DesignTokensDocument {
  const jsonPath = resolve(__dirname, "../../../docs/design/design-tokens.json");
  const raw: unknown = JSON.parse(readFileSync(jsonPath, "utf8"));
  return validateTokensDocument(raw);
}
