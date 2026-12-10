import { scanLiteralTypeValues, type LiteralFinding } from "../doctor/css-literals.js";
import type { Token, TokenSet } from "../model/token-set.js";

export interface BindingFinding extends LiteralFinding {
  file: string;
  /** What to do about it, naming the project's own custom property when one already holds this value. */
  fix: string;
}

const GROUP: Record<LiteralFinding["property"], { match: RegExp; example: string }> = {
  "line-height": { match: /(^|\.)(lineHeight|line-height|leading)(\.|$)/i, example: "--leading-body" },
  "letter-spacing": { match: /(^|\.)(letterSpacing|letter-spacing|tracking)(\.|$)/i, example: "--tracking-heading" },
  "font-size": { match: /^font\.size(\.|$)|(^|\.)(fontSize|font-size)(\.|$)/i, example: "--font-size-heading" },
};

const tokenName = (t: Token): string => (t.origin?.startsWith("--") ? t.origin : `--${t.path.replace(/\./g, "-")}`);

/** CSS text of a token's value, for comparing with a literal in component CSS. */
function valueText(t: Token): string | undefined {
  const v = t.value;
  if (typeof v === "number") return String(v);
  if (v && typeof v === "object" && !Array.isArray(v) && "unit" in v) return `${(v as { value: number }).value}${(v as { unit: string }).unit}`;
  return undefined;
}

/**
 * Script-dependent values the project hard-codes in component CSS. The layer changes custom properties,
 * so these literals are out of its reach; each finding says how to expose the value as a property.
 */
export function buildBindingReport(files: Array<{ path: string; text: string }>, tokens?: TokenSet): BindingFinding[] {
  const out: BindingFinding[] = [];
  for (const f of files) {
    for (const hit of scanLiteralTypeValues(f.text)) {
      const group = GROUP[hit.property];
      const same = tokens?.tokens.find((t) => group.match.test(t.path) && valueText(t) === hit.value.trim());
      const fix = same
        ? `use var(${tokenName(same)}), which already holds ${hit.value}, so the :lang(ja) layer can override it where Japanese needs a different value`
        : `expose it as a custom property (for example ${group.example}) in your token file and write ${hit.property}: var(${group.example})`;
      out.push({ ...hit, file: f.path, fix });
    }
  }
  return out;
}

/** Plain-text report, one finding per line, grouped by file. */
export function formatBindingReport(findings: BindingFinding[]): string {
  if (findings.length === 0) return "Binding report: no hard-coded script-dependent values found in component CSS.";
  const lines = [`Binding report: ${findings.length} hard-coded script-dependent value${findings.length === 1 ? "" : "s"} the layer cannot reach`];
  let file = "";
  for (const f of findings) {
    if (f.file !== file) {
      file = f.file;
      lines.push("", file);
    }
    lines.push(`  ${f.line}  ${f.selector} { ${f.property}: ${f.value} }`, `      fix: ${f.fix}`);
  }
  return lines.join("\n");
}
