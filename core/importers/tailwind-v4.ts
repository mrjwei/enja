import fs from "node:fs";
import {
  buildCssTokenSet,
  extractBlocks,
  parseCustomProperties,
  type CssTokenEntry,
} from "./css-tokens.js";
import type { ImportWarning, TokenSet } from "../model/token-set.js";

interface Namespace {
  prefix: string;
  base: string[];
  type: string;
}

/** Longest prefix first so `--font-weight-*` wins over `--font-*`. */
const NAMESPACES: Namespace[] = [
  { prefix: "--font-weight-", base: ["font", "weight"], type: "fontWeight" },
  { prefix: "--color-", base: ["color"], type: "color" },
  { prefix: "--font-", base: ["font", "family"], type: "fontFamily" },
  { prefix: "--text-", base: ["font", "size"], type: "dimension" },
  { prefix: "--leading-", base: ["font", "lineHeight"], type: "number" },
  { prefix: "--tracking-", base: ["font", "letterSpacing"], type: "dimension" },
  { prefix: "--radius-", base: ["radius"], type: "dimension" },
  { prefix: "--spacing-", base: ["space"], type: "dimension" },
];

/** Tailwind's `--text-lg--line-height` style modifiers map onto the matching font.* group. */
const TEXT_MODIFIERS: Record<string, { base: string[]; type: string }> = {
  "line-height": { base: ["font", "lineHeight"], type: "number" },
  "letter-spacing": { base: ["font", "letterSpacing"], type: "dimension" },
  "font-weight": { base: ["font", "weight"], type: "fontWeight" },
};

function mapName(name: string): Omit<CssTokenEntry, "value" | "name"> | undefined {
  if (name === "--spacing") return { path: "space.base", type: "dimension" };
  for (const ns of NAMESPACES) {
    if (!name.startsWith(ns.prefix)) continue;
    const rest = name.slice(ns.prefix.length);
    if (ns.prefix === "--text-" && rest.includes("--")) {
      const [key, modifier] = rest.split("--");
      const mod = TEXT_MODIFIERS[modifier];
      if (!mod) return undefined;
      return { path: [...mod.base, key].join("."), type: mod.type };
    }
    if (!rest) return undefined;
    return { path: [...ns.base, ...rest.split("-")].join("."), type: ns.type };
  }
  return undefined;
}

/** Import design tokens from the `@theme` block(s) of a Tailwind v4 CSS file. */
export function importTailwindV4(css: string): TokenSet {
  const warnings: ImportWarning[] = [];
  const bodies = extractBlocks(css, /^@theme\b/);
  if (bodies.length === 0) {
    warnings.push({ code: "invalid-value", message: "No @theme block found" });
  }
  const entries: CssTokenEntry[] = [];
  for (const body of bodies) {
    for (const { name, value } of parseCustomProperties(body)) {
      if (value === "initial") continue; // namespace reset, e.g. `--color-*: initial`
      const mapped = mapName(name);
      if (!mapped) {
        warnings.push({
          code: "unsupported-value",
          path: name,
          message: `${name} is outside the supported @theme namespaces and was skipped`,
        });
        continue;
      }
      entries.push({ name, value, ...mapped });
    }
  }
  return buildCssTokenSet(entries, "tailwind-v4", warnings);
}

export function importTailwindV4File(file: string): TokenSet {
  return importTailwindV4(fs.readFileSync(file, "utf8"));
}
