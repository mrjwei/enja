import { withContrastWarnings } from "../model/contrast.js";
import {
  parseDimension,
  parseHexColor,
  sortTokens,
  type ImportWarning,
  type Token,
  type TokenJson,
  type TokenSet,
  type TokenSourceFormat,
} from "../model/token-set.js";

/** A CSS custom property mapped onto a normalized token path. */
export interface CssTokenEntry {
  /** Custom property name including the leading `--`. */
  name: string;
  path: string;
  type?: string;
  /** Raw CSS value text. */
  value: string;
}

export function stripCssComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}

/** Return the bodies of every block whose prelude matches `prelude` (e.g. `/^@theme\b/`). Nested blocks are removed. */
export function extractBlocks(css: string, prelude: RegExp): string[] {
  const src = stripCssComments(css);
  const bodies: string[] = [];
  let i = 0;
  while (i < src.length) {
    const open = src.indexOf("{", i);
    if (open === -1) break;
    // Prelude = text since the previous `;`, `{` or `}`.
    const start = Math.max(src.lastIndexOf(";", open), src.lastIndexOf("}", open), src.lastIndexOf("{", open - 1)) + 1;
    const head = src.slice(start, open).trim();
    let depth = 1;
    let j = open + 1;
    while (j < src.length && depth > 0) {
      if (src[j] === "{") depth++;
      else if (src[j] === "}") depth--;
      j++;
    }
    const inner = src.slice(open + 1, j - 1);
    if (prelude.test(head)) {
      bodies.push(removeNestedBlocks(inner));
      i = j;
    } else {
      // Descend into non-matching blocks (e.g. @layer, @media) to find nested matches.
      i = open + 1;
    }
  }
  return bodies;
}

const ROOT_SELECTOR = /^(?::root|html|:host)$/;
const MODE_HEAD = /\.dark\b|\[data-theme\b/;
const CONDITIONAL_HEAD = /^@(?:media|supports|container)\b/;

/** Split a selector list on top-level commas (not inside `[]` or `()`). */
function splitSelectors(head: string): string[] {
  const out: string[] = [];
  let cur = "";
  let depth = 0;
  for (const ch of head) {
    if (ch === "[" || ch === "(") depth++;
    else if (ch === "]" || ch === ")") depth = Math.max(0, depth - 1);
    if (ch === "," && depth === 0) {
      out.push(cur.trim());
      cur = "";
    } else cur += ch;
  }
  out.push(cur.trim());
  return out;
}

/** A rule whose selector list includes a bare `:root` / `html` / `:host` applies to the root unconditionally. */
const isRootHead = (head: string): boolean => !head.startsWith("@") && splitSelectors(head).some((s) => ROOT_SELECTOR.test(s));

/**
 * Collect the base `:root` blocks of a stylesheet. Only top-level `:root` (optionally inside `@layer`, and also in a
 * selector list such as `:root, .light`) counts as base; `:root` inside `@media`/`@supports`/`@container` and theme-mode selectors
 * (`.dark`, `[data-theme]`) are skipped and reported in `skipped`.
 */
export function extractRootBlocks(css: string): { bodies: string[]; skipped: string[] } {
  const src = stripCssComments(css);
  const bodies: string[] = [];
  const skipped: string[] = [];
  const walk = (text: string, conditional: string | null): void => {
    let i = 0;
    while (i < text.length) {
      const open = text.indexOf("{", i);
      if (open === -1) break;
      const start = Math.max(text.lastIndexOf(";", open), text.lastIndexOf("}", open)) + 1;
      const head = text.slice(start, open).trim().replace(/\s+/g, " ");
      let depth = 1;
      let j = open + 1;
      while (j < text.length && depth > 0) {
        if (text[j] === "{") depth++;
        else if (text[j] === "}") depth--;
        j++;
      }
      const inner = text.slice(open + 1, j - 1);
      if (/^@layer\b/.test(head)) {
        walk(inner, conditional);
      } else if (CONDITIONAL_HEAD.test(head)) {
        walk(inner, conditional ?? head);
      } else if (isRootHead(head) && !conditional) {
        // `:root, [data-theme="light"]` is still base: the declarations reach the root with no theme set.
        bodies.push(removeNestedBlocks(inner));
      } else if (conditional && (isRootHead(head) || MODE_HEAD.test(head))) {
        if (parseCustomProperties(removeNestedBlocks(inner)).length > 0) skipped.push(`${conditional} { ${head} }`);
      } else if (MODE_HEAD.test(head)) {
        if (parseCustomProperties(removeNestedBlocks(inner)).length > 0) skipped.push(head);
      }
      i = j;
    }
  };
  walk(src, null);
  return { bodies, skipped };
}

function removeNestedBlocks(body: string): string {
  let out = "";
  let depth = 0;
  for (const ch of body) {
    if (ch === "{") {
      if (depth === 0) out = out.slice(0, out.lastIndexOf(";") + 1); // drop the nested block's prelude
      depth++;
    } else if (ch === "}") {
      depth = Math.max(0, depth - 1);
    } else if (depth === 0) {
      out += ch;
    }
  }
  return out;
}

/** Split declarations on `;` outside parentheses/quotes and return custom properties only. */
export function parseCustomProperties(body: string): Array<{ name: string; value: string }> {
  const decls: string[] = [];
  let cur = "";
  let paren = 0;
  let quote: string | null = null;
  for (const ch of body) {
    if (quote) {
      cur += ch;
      if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      cur += ch;
    } else if (ch === "(") {
      paren++;
      cur += ch;
    } else if (ch === ")") {
      paren = Math.max(0, paren - 1);
      cur += ch;
    } else if (ch === ";" && paren === 0) {
      decls.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) decls.push(cur);

  const props: Array<{ name: string; value: string }> = [];
  for (const d of decls) {
    const colon = d.indexOf(":");
    if (colon === -1) continue;
    const name = d.slice(0, colon).trim();
    if (!name.startsWith("--")) continue;
    props.push({ name, value: d.slice(colon + 1).trim().replace(/\s*!important$/, "") });
  }
  return props;
}

const OKLCH_RE =
  /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?\s*(?:\/\s*([\d.]+)(%?))?\s*\)$/i;

const round4 = (n: number): number => Math.round(n * 10000) / 10000;

/** Parse hex and `oklch()` into DTCG 2025.10 color objects. */
export function parseCssColor(value: string): TokenJson | undefined {
  const hex = parseHexColor(value);
  if (hex) return hex as unknown as TokenJson;
  const m = OKLCH_RE.exec(value.trim());
  if (!m) return undefined;
  const l = m[2] === "%" ? Number(m[1]) / 100 : Number(m[1]);
  const color: Record<string, TokenJson> = {
    colorSpace: "oklch",
    components: [round4(l), round4(Number(m[3])), round4(Number(m[4]))],
  };
  if (m[5] !== undefined) {
    color.alpha = round4(m[6] === "%" ? Number(m[5]) / 100 : Number(m[5]));
  }
  return color;
}

/** Parse a comma-separated font stack into a family list, dropping quotes. */
export function parseFontFamilies(value: string): string[] {
  const parts: string[] = [];
  let cur = "";
  let quote: string | null = null;
  for (const ch of value) {
    if (quote) {
      if (ch === quote) quote = null;
      else cur += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === ",") {
      parts.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  parts.push(cur.trim());
  return parts.filter(Boolean);
}

const VAR_RE = /^var\(\s*(--[\w-]+)\s*(?:,[^)]*)?\)$/;

export function parseCssValue(type: string | undefined, value: string): TokenJson | undefined {
  switch (type) {
    case "color":
      return parseCssColor(value);
    case "dimension": {
      if (/^-?0$/.test(value)) return { value: 0, unit: "px" };
      return parseDimension(value) as TokenJson | undefined;
    }
    case "fontFamily":
      return parseFontFamilies(value);
    case "fontWeight":
    case "number": {
      const n = Number(value);
      return value !== "" && Number.isFinite(n) ? n : undefined;
    }
    default:
      return value;
  }
}

/**
 * Turn mapped custom properties into a TokenSet. Whole-value `var(--x)` references become aliases
 * (resolved, with `alias_of` set); anything the parser cannot read is kept as a raw string and warned.
 */
export function buildCssTokenSet(
  entries: CssTokenEntry[],
  format: TokenSourceFormat,
  initialWarnings: ImportWarning[] = [],
  /** Custom properties that are not tokens themselves (e.g. Tailwind v4 `:root` vars) but can satisfy `var()` references. */
  context: Array<{ name: string; value: string }> = []
): TokenSet {
  const warnings = [...initialWarnings];
  // Later declarations of the same property win, as in the cascade.
  const byName = new Map<string, CssTokenEntry>();
  for (const e of entries) byName.set(e.name, e);

  const ctxByName = new Map<string, string>();
  for (const c of context) ctxByName.set(c.name, c.value);

  const resolveEntry = (e: CssTokenEntry, stack: string[]): { type?: string; value: TokenJson; alias_of?: string } => {
    const ref = VAR_RE.exec(e.value);
    if (ref) {
      let target = byName.get(ref[1]);
      if (!target && ctxByName.has(ref[1])) {
        // Not a token: inline the context value (following further var() hops) without setting alias_of.
        const ctx: CssTokenEntry = { name: ref[1], path: e.path, type: e.type, value: ctxByName.get(ref[1]) as string };
        if (stack.includes(ctx.name)) {
          warnings.push({ code: "alias-cycle", path: e.path, message: `Alias cycle: ${[...stack, ctx.name].join(" -> ")}` });
          return { type: e.type, value: e.value };
        }
        const inner = resolveEntry(ctx, [...stack, ctx.name]);
        return { type: e.type ?? inner.type, value: inner.value };
      }
      if (!target) {
        warnings.push({ code: "unresolved-alias", path: e.path, message: `var(${ref[1]}) has no matching token` });
        return { type: e.type, value: e.value };
      }
      if (stack.includes(target.name)) {
        warnings.push({ code: "alias-cycle", path: e.path, message: `Alias cycle: ${[...stack, target.name].join(" -> ")}` });
        return { type: e.type, value: e.value };
      }
      const inner = resolveEntry({ ...target, type: e.type ?? target.type }, [...stack, target.name]);
      return { type: e.type ?? inner.type, value: inner.value, alias_of: target.path };
    }
    const parsed = parseCssValue(e.type, e.value);
    if (parsed === undefined) {
      warnings.push({
        code: "unsupported-value",
        path: e.path,
        message: `Could not read ${e.type ?? "value"} "${e.value}"; kept as raw string`,
      });
      return { type: e.type, value: e.value };
    }
    return { type: e.type, value: parsed };
  };

  const tokens: Token[] = [];
  for (const e of byName.values()) {
    const r = resolveEntry(e, [e.name]);
    const token: Token = { path: e.path, value: r.value };
    if (r.type) token.type = r.type;
    if (r.alias_of) token.alias_of = r.alias_of;
    token.origin = e.name;
    tokens.push(token);
  }
  return withContrastWarnings({ source_format: format, modes: ["default"], tokens: sortTokens(tokens), warnings });
}
