import { stripCssComments } from "../importers/css-tokens.js";

export interface LiteralFinding {
  selector: string;
  property: "line-height" | "letter-spacing" | "font-size";
  value: string;
  line: number;
}

const PROPS = new Set(["line-height", "letter-spacing", "font-size"]);
/** Selectors and at-rules that define tokens rather than style components. */
const TOKEN_PRELUDE = /^(?:@theme|@property|@font-face|:root|html|:host|\*)\b|^(?:html|:root)\s*(?:[:\[].*)?$/i;
const KEYWORD = /^(?:normal|inherit|initial|unset|revert|revert-layer|0|0?\.0+|0(?:px|rem|em|%))$/i;
const SIZE_KEYWORD = /^(?:xx-small|x-small|small|medium|large|x-large|xx-large|xxx-large|smaller|larger|inherit|initial|unset|revert|revert-layer)$/i;

/** True when the value is a literal number or length rather than a token reference. */
export function isLiteralValue(prop: string, value: string): boolean {
  const v = value.replace(/\s*!important$/i, "").trim();
  if (!v || /var\(/i.test(v) || /\btheme\(/i.test(v)) return false;
  if (KEYWORD.test(v)) return false;
  if (prop === "font-size" && SIZE_KEYWORD.test(v)) return false;
  return /\d/.test(v);
}

/**
 * Literal line-height, letter-spacing and font-size declarations in component rules of one stylesheet.
 * Rules inside `:root`, `html`, `@theme`, `@property` and `@font-face` define tokens and are skipped.
 */
export function scanLiteralTypeValues(css: string): LiteralFinding[] {
  const src = stripCssComments(css);
  const out: LiteralFinding[] = [];
  const lineAt = (idx: number) => src.slice(0, idx).split("\n").length;

  const walk = (start: number, end: number, skip: boolean) => {
    let i = start;
    let declStart = start;
    while (i < end) {
      const ch = src[i];
      if (ch === ";" ) {
        declStart = i + 1;
      } else if (ch === "}") {
        declStart = i + 1;
      } else if (ch === "{") {
        const head = src.slice(declStart, i).trim();
        let depth = 1;
        let j = i + 1;
        while (j < end && depth > 0) {
          if (src[j] === "{") depth++;
          else if (src[j] === "}") depth--;
          j++;
        }
        const isAt = head.startsWith("@");
        const tokenBlock = TOKEN_PRELUDE.test(head);
        if (isAt && !tokenBlock) {
          // @media, @layer, @supports ...: descend with the same skip state
          walk(i + 1, j - 1, skip);
        } else {
          const inner = src.slice(i + 1, j - 1);
          if (!skip && !tokenBlock) scanBody(head, inner, i + 1);
          // nested rules (CSS nesting) are scanned as their own blocks
          if (/[{]/.test(inner)) walkNested(head, i + 1, j - 1, skip || tokenBlock);
        }
        i = j;
        declStart = i;
        continue;
      }
      i++;
    }
  };

  const walkNested = (parent: string, start: number, end: number, skip: boolean) => {
    // Re-walk the inner text so nested selectors are seen; declarations of the parent were handled by scanBody.
    walk(start, end, skip);
    void parent;
  };

  const scanBody = (selector: string, body: string, offset: number) => {
    // Only the top-level declarations of this block.
    let depth = 0;
    let cur = "";
    let curStart = 0;
    const flush = (at: number) => {
      const m = /^\s*([a-zA-Z-]+)\s*:\s*([^]*?)\s*$/.exec(cur);
      if (m && PROPS.has(m[1].toLowerCase()) && isLiteralValue(m[1].toLowerCase(), m[2])) {
        out.push({ selector: selector.replace(/\s+/g, " "), property: m[1].toLowerCase() as LiteralFinding["property"], value: m[2].trim(), line: lineAt(offset + curStart + at) });
      }
      cur = "";
    };
    for (let k = 0; k < body.length; k++) {
      const c = body[k];
      if (c === "{") depth++;
      if (depth === 0) {
        if (c === ";") {
          flush(0);
          curStart = k + 1;
          continue;
        }
        if (cur === "") curStart = k;
        cur += c;
      }
      if (c === "}") depth = Math.max(0, depth - 1);
    }
    flush(0);
  };

  walk(0, src.length, false);
  return out;
}
