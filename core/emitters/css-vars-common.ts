/** Shared helpers for emitters that turn a DTCG token object into CSS custom properties. */

export const MODES_KEY = "dev.enja.modes";
/** Key used before the rename to enja; still read so older token files keep their ja values. */
export const LEGACY_MODES_KEY = "dev.dsb.modes";

/** The ja/mode extension of a token, from the current key or the pre-rename one. */
export function jaModes(extensions: Record<string, any> | undefined): Record<string, any> | undefined {
  return extensions?.[MODES_KEY] ?? extensions?.[LEGACY_MODES_KEY];
}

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

/** Maps a dotted DTCG path to a CSS custom property name (no `--`), or undefined to skip the token. */
export type NameFor = (dotted: string) => string | undefined;

function formatFamily(families: string[]): string {
  return families.map((f) => (/[\s]/.test(f) ? `"${f}"` : f)).join(", ");
}

/** Format one DTCG $value as CSS; `{a.b}` references become `var(--a-b)`. Returns undefined for composites we skip. */
export function formatValue(type: string | undefined, value: any, nameFor: NameFor = cssName): string | undefined {
  if (typeof value === "string") {
    return value.replace(/\{([^}]+)\}/g, (_m, p: string) => `var(--${nameFor(p) ?? cssName(p)})`);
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
export function flattenTokens(tokens: Json, nameFor: NameFor = cssName): FlatToken[] {
  const out: FlatToken[] = [];
  const walk = (node: Json, prefix: string) => {
    for (const [key, child] of Object.entries(node)) {
      if (key.startsWith("$") || !child || typeof child !== "object") continue;
      const path = prefix ? `${prefix}.${key}` : key;
      if ("$value" in child) {
        const name = nameFor(path);
        const base = name === undefined ? undefined : formatValue(child.$type, child.$value, nameFor);
        if (name === undefined || base === undefined) continue;
        const jaRaw = jaModes(child.$extensions)?.ja;
        const ja = jaRaw === undefined ? undefined : formatValue(child.$type, jaRaw, nameFor);
        out.push({ path, name, base, ...(ja !== undefined && ja !== base ? { ja } : {}) });
      } else {
        walk(child, path);
      }
    }
  };
  walk(tokens, "");
  return out;
}
