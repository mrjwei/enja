/**
 * Re-scope the emitted `tokens.css` to one container so previewing it cannot restyle the page.
 * `:root` rules become the container itself; `:lang(ja)` rules apply to descendants of the container.
 * With `withJaLayer` false the `:lang(ja)` rules are dropped, which is the "Before" view.
 * Anything else is discarded: unknown selectors, selector-list parts outside the two families, and
 * rules nested in at-rules (the emitter has none today; dropping them is safer than flattening them).
 */
/** Split a selector list on top-level commas only, so `:is(h1, h2)` stays whole. */
function splitSelectorList(selector: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i < selector.length; i++) {
    if (selector[i] === "(") depth++;
    else if (selector[i] === ")") depth--;
    else if (selector[i] === "," && depth === 0) {
      parts.push(selector.slice(from, i).trim());
      from = i + 1;
    }
  }
  parts.push(selector.slice(from).trim());
  return parts;
}

const SAFE_PROPERTY = /^(--[\w-]+|font-[\w-]+|letter-spacing|line-break|word-break|overflow-wrap)$/;
const UNSAFE_VALUE = /url\(|@import|expression\(|image-set\(|[<\\{}]/i;

/** Split on `;` outside quotes, so a font name such as "A;B" stays in one declaration. */
function splitDeclarations(body: string): string[] {
  const out: string[] = [];
  let quote = "";
  let from = 0;
  for (let i = 0; i < body.length; i++) {
    const c = body[i];
    if (quote) {
      if (c === "\\") i++;
      else if (c === quote || c === "\n") quote = "";
    } else if (c === '"' || c === "'") quote = c;
    else if (c === ";") {
      out.push(body.slice(from, i));
      from = i + 1;
    }
  }
  out.push(body.slice(from));
  return out;
}

/** Keep only custom properties and the few typographic properties the emitter writes; no URLs or escapes. */
function sanitizeBody(body: string): string {
  return splitDeclarations(body)
    .map((d) => d.trim())
    .filter((d) => {
      const colon = d.indexOf(":");
      if (colon === -1) return false;
      return SAFE_PROPERTY.test(d.slice(0, colon).trim()) && !UNSAFE_VALUE.test(d.slice(colon + 1));
    })
    .map((d) => `${d};`)
    .join("\n");
}

export function scopeTokensCss(css: string, scope: string, withJaLayer: boolean): string {
  const bare = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const roots: string[] = [];
  const rules: string[] = [];
  let depth = 0;
  let start = 0;
  let selector = "";
  let nested = false;
  let quote = "";
  for (let i = 0; i < bare.length; i++) {
    const ch = bare[i];
    if (quote) {
      if (ch === "\\") i++; // skip the escaped character
      else if (ch === quote || ch === "\n") quote = ""; // CSS strings cannot span lines
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === "{") {
      if (depth === 0) {
        selector = bare.slice(start, i).trim();
        start = i + 1;
        nested = false;
      } else nested = true;
      depth++;
    } else if (ch === "}" && depth === 0) {
      start = i + 1; // stray brace: do not let it leak into the next selector
    } else if (ch === "}") {
      depth--;
      if (depth === 0) {
        const body = sanitizeBody(bare.slice(start, i));
        start = i + 1;
        if (!nested && !selector.startsWith("@")) {
          const parts = splitSelectorList(selector);
          const scoped = parts.flatMap((p) => {
            if (p === ":root") return [scope];
            if (withJaLayer && /^:lang\(ja\)(\s|$)/.test(p)) return [`${scope} ${p}`];
            return [];
          });
          if (scoped.length === parts.length) {
            if (selector === ":root") roots.push(body);
            else rules.push(`${scoped.join(", ")} {\n${body}\n}`);
          }
        }
      }
    }
  }
  const base = roots.length ? `${scope} {\n${roots.join("\n")}\n}` : "";
  // On <html> the :root and :lang(ja) rules hit one element, so aliases re-resolve after the JA overrides.
  // Here the JA element is a descendant, so replay the base declarations on it once, before the JA rules.
  const replay = roots.length && rules.length ? `${scope} :lang(ja) {\n${roots.join("\n")}\n}` : "";
  return [base, replay, ...rules].filter(Boolean).join("\n");
}
