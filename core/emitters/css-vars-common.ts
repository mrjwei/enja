/** Shared helpers for emitters that turn a DTCG token object into CSS custom properties. */

export const MODES_KEY = "dev.enja.modes";
/** Key used before the rename to enja; still read so older token files keep their ja values. */
export const LEGACY_MODES_KEY = "dev.dsb.modes";

/** The ja/mode extension of a token, from the current key or the pre-rename one. */
export function jaModes(extensions: Record<string, any> | undefined): Record<string, any> | undefined {
  return extensions?.[MODES_KEY] ?? extensions?.[LEGACY_MODES_KEY];
}

/** Extension that records the custom property a token was imported under, so emitters can write it back. */
export const SOURCE_KEY = "dev.enja.source";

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
  /** True when the token was imported from a custom property the project itself declares. */
  declared?: boolean;
}

const kebab = (s: string): string => s.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

export const cssName = (dotted: string): string => dotted.split(".").map(kebab).join("-");

/** Maps a dotted DTCG path to a CSS custom property name (no `--`), or undefined to skip the token. */
export type NameFor = (dotted: string) => string | undefined;

function formatFamily(families: string[]): string {
  return families.map((f) => (/[\s]/.test(f) ? `"${f}"` : f)).join(", ");
}

/** CSS text for a DTCG color value: hex for sRGB, `oklch()` / `color()` for other spaces, raw strings as written. */
export function colorCss(value: any): string | undefined {
  if (typeof value === "string") return value;
  if (!value || typeof value !== "object") return undefined;
  const alpha = typeof value.alpha === "number" && value.alpha < 1 ? value.alpha : undefined;
  // Alpha is appended only to a 6-digit hex; any other hex length is either already #rrggbbaa or needs the components form.
  if (value.hex && (alpha === undefined || /^#[0-9a-f]{6}$/i.test(value.hex))) {
    return alpha === undefined ? value.hex : `${value.hex}${Math.round(alpha * 255).toString(16).padStart(2, "0")}`;
  }
  const c: number[] = value.components ?? [];
  const a = alpha === undefined ? "" : ` / ${alpha}`;
  if (value.colorSpace === "oklch" && c.length >= 3) return `oklch(${c[0]} ${c[1]} ${c[2]}${a})`;
  if (c.length >= 3) return `color(${value.colorSpace} ${c.slice(0, 3).join(" ")}${a})`;
  return value.hex ?? undefined;
}

/** Format one DTCG $value as CSS; `{a.b}` references become `var(--a-b)`. Returns undefined for composites we skip. */
export function formatValue(type: string | undefined, value: any, nameFor: NameFor = cssName): string | undefined {
  if (typeof value === "string") {
    return value.replace(/\{([^}]+)\}/g, (_m, p: string) => `var(--${nameFor(p) ?? cssName(p)})`);
  }
  switch (type) {
    case "color":
      return colorCss(value);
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

/** Custom property names (no `--`) that imported tokens were declared under, keyed by dotted DTCG path. */
export function sourceNames(tokens: Json): Map<string, string> {
  const out = new Map<string, string>();
  const walk = (node: Json, prefix: string) => {
    for (const [key, child] of Object.entries(node)) {
      if (!child || typeof child !== "object" || (key.startsWith("$") && key !== "$root")) continue;
      const path = key === "$root" ? prefix : prefix ? `${prefix}.${key}` : key;
      if ("$value" in child) {
        const name = child.$extensions?.[SOURCE_KEY]?.name;
        if (typeof name === "string" && name.startsWith("--")) out.set(path, name.slice(2));
      } else {
        walk(child, path);
      }
    }
  };
  walk(tokens, "");
  return out;
}

/**
 * Flatten a DTCG object into tokens in document order (insertion order of the source object).
 * A token imported from CSS keeps the custom property it was declared under; a group's `$root` token
 * takes the group's own path.
 */
export function flattenTokens(tokens: Json, defaultNameFor: NameFor = cssName): FlatToken[] {
  const source = sourceNames(tokens);
  const nameFor: NameFor = (dotted) => source.get(dotted) ?? defaultNameFor(dotted);
  const out: FlatToken[] = [];
  const walk = (node: Json, prefix: string) => {
    for (const [key, child] of Object.entries(node)) {
      if (!child || typeof child !== "object" || (key.startsWith("$") && key !== "$root")) continue;
      const path = key === "$root" ? prefix : prefix ? `${prefix}.${key}` : key;
      if ("$value" in child) {
        const name = nameFor(path);
        const base = name === undefined ? undefined : formatValue(child.$type, child.$value, nameFor);
        if (name === undefined || base === undefined) continue;
        const jaRaw = jaModes(child.$extensions)?.ja;
        const ja = jaRaw === undefined ? undefined : formatValue(child.$type, jaRaw, nameFor);
        out.push({
          path,
          name,
          base,
          ...(ja !== undefined && ja !== base ? { ja } : {}),
          ...(source.has(path) ? { declared: true } : {}),
        });
      } else {
        walk(child, path);
      }
    }
  };
  walk(tokens, "");
  return out;
}
