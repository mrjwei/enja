/** Shared helpers for emitters that turn a DTCG token object into CSS custom properties. */

export const MODES_KEY = "dev.dsb.modes";

type Json = Record<string, any>;

export interface FlatToken {
  /** Dotted DTCG path, e.g. `font.lineHeight.body`. */
  path: string;
  /** CSS custom property name without the `--` prefix, e.g. `font-line-height-body`. */
  name: string;
  /** CSS value for the base (EN/default) mode. */
  base: string;
  /** CSS value for the ja mode, only when the token carries a ja override. */
  ja?: string;
}

const kebab = (s: string): string => s.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

export const cssName = (dotted: string): string => dotted.split(".").map(kebab).join("-");

function formatFamily(families: string[]): string {
  return families.map((f) => (/[\s]/.test(f) ? `"${f}"` : f)).join(", ");
}

/** Format one DTCG $value as CSS; `{a.b}` references become `var(--a-b)`. Returns undefined for composites we skip. */
export function formatValue(type: string | undefined, value: any): string | undefined {
  if (typeof value === "string") {
    return value.replace(/\{([^}]+)\}/g, (_m, p: string) => `var(--${cssName(p)})`);
  }
  switch (type) {
    case "color":
      return value.hex;
    case "dimension":
    case "duration":
      return `${value.value}${value.unit}`;
    case "fontFamily":
      return formatFamily(value);
    case "fontWeight":
    case "number":
      return String(value);
    case "shadow":
      return [value.offsetX, value.offsetY, value.blur, value.spread]
        .map((d: any) => `${d.value}${d.unit}`)
        .concat(value.color.hex)
        .join(" ");
    default:
      return undefined; // typography composites have no single-property CSS form
  }
}

/** Flatten a DTCG object into tokens in document order (insertion order of the source object). */
export function flattenTokens(tokens: Json): FlatToken[] {
  const out: FlatToken[] = [];
  const walk = (node: Json, prefix: string) => {
    for (const [key, child] of Object.entries(node)) {
      if (key.startsWith("$") || !child || typeof child !== "object") continue;
      const path = prefix ? `${prefix}.${key}` : key;
      if ("$value" in child) {
        const base = formatValue(child.$type, child.$value);
        if (base === undefined) continue;
        const jaRaw = child.$extensions?.[MODES_KEY]?.ja;
        const ja = jaRaw === undefined ? undefined : formatValue(child.$type, jaRaw);
        out.push({ path, name: cssName(path), base, ...(ja !== undefined && ja !== base ? { ja } : {}) });
      } else {
        walk(child, path);
      }
    }
  };
  walk(tokens, "");
  return out;
}
