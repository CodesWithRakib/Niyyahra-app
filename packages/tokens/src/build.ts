import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { auditTokensContrast } from "./contrast.js";
import { generateCssTokens, generateTypeScriptTokens } from "./generators.js";
import { validateTokensDocument } from "./schema.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const canonicalJsonPath = resolve(__dirname, "../../../docs/design/design-tokens.json");
const generatedDir = resolve(__dirname, "../generated");

function main(): void {
  const raw: unknown = JSON.parse(readFileSync(canonicalJsonPath, "utf8"));
  const doc = validateTokensDocument(raw);

  const contrastResults = auditTokensContrast(doc);
  const failures = contrastResults.filter((item) => !item.passesAA);
  if (failures.length > 0) {
    const details = failures
      .map((f) => `${f.theme} ${f.pair}: ${String(f.ratio)}:1`)
      .join("; ");
    throw new Error(`WCAG AA contrast check failed: ${details}`);
  }

  mkdirSync(generatedDir, { recursive: true });
  writeFileSync(resolve(generatedDir, "tokens.css"), generateCssTokens(doc), "utf8");
  writeFileSync(resolve(generatedDir, "tokens.ts"), generateTypeScriptTokens(doc), "utf8");
}

main();
