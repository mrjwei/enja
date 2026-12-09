/**
 * Normalized, DTCG-shaped token model. Every importer in core/importers/ targets this shape so
 * downstream calibration and export code never needs to know the source format.
 */

export type TokenJson = string | number | boolean | null | TokenJson[] | { [key: string]: TokenJson };

export type TokenSourceFormat = "dtcg" | "figma-modes" | "tailwind-v4" | "css-vars" | "design-md";

export interface SrgbColor {
  colorSpace: string;
  components: number[];
  alpha?: number;
  hex?: string;
}

export interface Dimension {
  value: number;
  unit: string;
}

export interface Token {
  /** Dot-joined path, e.g. `color.brand.primary`. Matches the paths used by token-classes. */
  path: string;
  /** DTCG `$type`, inherited from the nearest group or the alias target when not set explicitly. */
  type?: string;
  /** Fully resolved value for the default mode (aliases already followed). */
  value: TokenJson;
  /** Original alias target path when the source value was a `{reference}`. */
  alias_of?: string;
  /**
   * Import provenance: the custom property a CSS source declared it under (`--font-sans`).
   * Absent for DTCG and DESIGN.md sources, where `path` is already the original DTCG path.
   */
  origin?: string;
  description?: string;
  extensions?: Record<string, TokenJson>;
  /** Per-mode values, present only when the value differs between modes. Keys are mode names. */
  modes?: Record<string, TokenJson>;
}

export type ImportWarningCode =
  | "unresolved-alias"
  | "alias-cycle"
  | "missing-type"
  | "invalid-value"
  | "unsupported-value"
  | "mode-mismatch"
  | "low-contrast"
  | "unresolved-role";

export interface ImportWarning {
  code: ImportWarningCode;
  path?: string;
  message: string;
}

export interface TokenSet {
  source_format: TokenSourceFormat;
  /** Mode names, default mode first. Single-mode sources use `["default"]`. */
  modes: string[];
  /** Tokens sorted by path (ASCII order) so output is deterministic. */
  tokens: Token[];
  warnings: ImportWarning[];
}

const HEX_RE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const DIMENSION_RE = /^(-?\d*\.?\d+)(px|rem|em|ch|%)$/;

const round3 = (n: number): number => Math.round(n * 1000) / 1000;

/** Parse `#rgb`, `#rgba`, `#rrggbb` or `#rrggbbaa` into a DTCG 2025.10 sRGB color object. */
export function parseHexColor(input: string): SrgbColor | undefined {
  const m = HEX_RE.exec(input.trim());
  if (!m) return undefined;
  let h = m[1].toLowerCase();
  if (h.length <= 4) {
    h = h
      .split("")
      .map((c) => c + c)
      .join("");
  }
  const channel = (i: number) => parseInt(h.slice(i, i + 2), 16) / 255;
  const color: SrgbColor = {
    colorSpace: "srgb",
    components: [round3(channel(0)), round3(channel(2)), round3(channel(4))],
    hex: `#${h.slice(0, 6)}`,
  };
  if (h.length === 8) {
    color.alpha = round3(channel(6));
  }
  return color;
}

/** Parse `16px` / `1.5rem` into a DTCG 2025.10 dimension object. */
export function parseDimension(input: string): Dimension | undefined {
  const m = DIMENSION_RE.exec(input.trim());
  return m ? { value: Number(m[1]), unit: m[2] } : undefined;
}

/** Render an sRGB color object as lowercase `#rrggbb`, or undefined for other color spaces. */
export function colorToHex(color: SrgbColor): string | undefined {
  if (color.hex) return color.hex.toLowerCase();
  if (color.colorSpace !== "srgb" || color.components.length < 3) return undefined;
  const to = (n: number) =>
    Math.round(Math.min(1, Math.max(0, n)) * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${to(color.components[0])}${to(color.components[1])}${to(color.components[2])}`;
}

export function sortTokens(tokens: Token[]): Token[] {
  return [...tokens].sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
}
