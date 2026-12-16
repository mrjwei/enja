import {
  buildCssTokenSet,
  extractRootBlocks,
  parseCssColor,
  parseCustomProperties,
  type CssTokenEntry,
} from "./css-tokens.js";
import type { ImportWarning, TokenSet } from "../model/token-set.js";

interface Group {
  base: string[];
  type: string;
}

const COLOR: Group = { base: ["color"], type: "color" };
const FAMILY: Group = { base: ["font", "family"], type: "fontFamily" };
const WEIGHT: Group = { base: ["font", "weight"], type: "fontWeight" };
const SIZE: Group = { base: ["font", "size"], type: "dimension" };
const LEADING: Group = { base: ["font", "lineHeight"], type: "number" };
const TRACKING: Group = { base: ["font", "letterSpacing"], type: "dimension" };
const RADIUS: Group = { base: ["radius"], type: "dimension" };
const SPACE: Group = { base: ["space"], type: "dimension" };

/** Keyword → group, matched against the leading name segment(s). Multi-segment keys are tried first. */
const KEYWORDS: Array<{ words: string[]; group: Group | "font" }> = [
  // `--font-line-height-*` and friends carry a number or dimension, never a family: match them before bare `font`.
  { words: ["font", "line", "height"], group: LEADING },
  { words: ["font", "leading"], group: LEADING },
  { words: ["font", "letter", "spacing"], group: TRACKING },
  { words: ["font", "tracking"], group: TRACKING },
  { words: ["line", "height"], group: LEADING },
  { words: ["letter", "spacing"], group: TRACKING },
  { words: ["font", "weight"], group: WEIGHT },
  { words: ["font", "size"], group: SIZE },
  { words: ["font", "family"], group: FAMILY },
  { words: ["color"], group: COLOR },
  { words: ["colour"], group: COLOR },
  { words: ["leading"], group: LEADING },
  { words: ["tracking"], group: TRACKING },
  { words: ["radius"], group: RADIUS },
  { words: ["rounded"], group: RADIUS },
  { words: ["spacing"], group: SPACE },
  { words: ["space"], group: SPACE },
  { words: ["font"], group: "font" },
];

/** A bare `--font-*` property could be a family, weight or size; decide from its value. */
function fontGroupFromValue(value: string): Group | undefined {
  const v = value.trim();
  if (/^\d{3}$/.test(v)) return WEIGHT;
  if (/^-?\d*\.?\d+(px|rem|em|%)$/.test(v)) return SIZE;
  // A unitless number is never a font family; without a clearer name it cannot be classified.
  if (/^-?\d*\.?\d+$/.test(v)) return undefined;
  return FAMILY;
}

function classify(name: string, value: string): { path: string; type: string } | undefined {
  const segments = name.slice(2).toLowerCase().split("-").filter(Boolean);
  // Allow one namespace prefix such as `--ds-color-primary`.
  for (let offset = 0; offset <= 1 && offset < segments.length; offset++) {
    for (const kw of KEYWORDS) {
      const head = segments.slice(offset, offset + kw.words.length);
      if (head.join("-") !== kw.words.join("-")) continue;
      const rest = segments.slice(offset + kw.words.length);
      const group = kw.group === "font" ? fontGroupFromValue(value) : kw.group;
      if (!group) return undefined;
      const tail = rest.length > 0 ? rest : ["base"];
      return { path: [...group.base, ...tail].join("."), type: group.type };
    }
  }
  // Fall back to the value: a bare color literal is still a color token.
  if (parseCssColor(value) !== undefined) {
    return { path: ["color", ...segments].join("."), type: "color" };
  }
  return undefined;
}

/** Import tokens from custom properties declared on `:root` / `html` / `:host`, grouped heuristically by name. */
export function importCssVars(css: string): TokenSet {
  const warnings: ImportWarning[] = [];
  const { bodies, skipped } = extractRootBlocks(css);
  if (bodies.length === 0) {
    warnings.push({ code: "invalid-value", message: "No :root block found" });
  }
  for (const block of skipped) {
    warnings.push({
      code: "mode-mismatch",
      message: `Skipped ${block}: only top-level :root declarations are imported as base tokens`,
    });
  }
  const entries: CssTokenEntry[] = [];
  for (const body of bodies) {
    for (const { name, value } of parseCustomProperties(body)) {
      const mapped = classify(name, value);
      if (!mapped) {
        warnings.push({
          code: "unsupported-value",
          path: name,
          message: `${name} did not match a known token group (color, font, leading, tracking, radius, space) and was skipped`,
        });
        continue;
      }
      entries.push({ name, value, ...mapped });
    }
  }
  return buildCssTokenSet(entries, "css-vars", warnings);
}

