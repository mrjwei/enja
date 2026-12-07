import type { ImportWarning, SrgbColor, TokenJson, TokenSet } from "./token-set.js";
import { colorToHex } from "./token-set.js";

/** WCAG 2.2 AA (SC 1.4.3): minimum contrast for normal-size text. */
export const AA_NORMAL_TEXT = 4.5;
/** WCAG 2.2 AA (SC 1.4.3 / 1.4.11): large text and UI components. */
export const AA_LARGE_TEXT = 3;
/** WCAG 2.2 AAA (SC 1.4.6). */
export const AAA_NORMAL_TEXT = 7;

export type Rgb = [number, number, number];

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** WCAG relative luminance of an sRGB color given as 0-1 channels. */
export function relativeLuminance([r, g, b]: Rgb): number {
  const lin = (c: number) => {
    const v = clamp01(c);
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** WCAG contrast ratio (1 to 21) between two sRGB colors; order does not matter. */
export function contrastRatio(a: Rgb, b: Rgb): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const [hi, lo] = la >= lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

export type WcagLevel = "AAA" | "AA" | "AA-large" | "fail";

/** Highest level a normal-size text pair reaches; `AA-large` means it only suits large text. */
export function wcagLevel(ratio: number): WcagLevel {
  if (ratio >= AAA_NORMAL_TEXT) return "AAA";
  if (ratio >= AA_NORMAL_TEXT) return "AA";
  if (ratio >= AA_LARGE_TEXT) return "AA-large";
  return "fail";
}

/** Convert an OKLCH color (L 0-1, C, H degrees) to gamut-clipped sRGB channels. */
export function oklchToRgb(l: number, c: number, hDeg: number): Rgb {
  const h = (hDeg * Math.PI) / 180;
  const a = c * Math.cos(h);
  const b = c * Math.sin(h);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const linear: Rgb = [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ];
  const gamma = (v: number) => {
    const x = clamp01(v);
    return x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
  };
  return [gamma(linear[0]), gamma(linear[1]), gamma(linear[2])];
}

/** Read a normalized color token value as sRGB channels; undefined for other spaces or non-colors. */
export function colorValueToRgb(value: TokenJson): Rgb | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const color = value as unknown as SrgbColor;
  if (!Array.isArray(color.components) || color.components.length < 3) return undefined;
  const [x, y, z] = color.components;
  if (color.colorSpace === "srgb") return [x, y, z];
  if (color.colorSpace === "oklch") return oklchToRgb(x, y, z);
  return undefined;
}

const FOREGROUND_SEGMENTS = new Set(["text", "ink", "foreground", "fg"]);
const BACKGROUND_SEGMENTS = new Set(["surface", "background", "bg"]);

const segments = (p: string) => p.split(".");
const isForeground = (p: string) => segments(p).some((s) => FOREGROUND_SEGMENTS.has(s) || s.startsWith("on-"));
const isBackground = (p: string) =>
  !isForeground(p) && segments(p).some((s) => BACKGROUND_SEGMENTS.has(s));

/**
 * Check text-like color tokens against surface-like color tokens (matched by path segment, e.g.
 * `color.text.body` vs `color.surface.base`) in every mode, and report pairs below AA for normal text.
 * Pure: returns warnings only and never alters or suggests changes to a brand color.
 */
export function checkTextContrast(set: TokenSet, minimum = AA_NORMAL_TEXT): ImportWarning[] {
  const colors = set.tokens.filter((t) => t.type === "color");
  const fgs = colors.filter((t) => isForeground(t.path));
  const bgs = colors.filter((t) => isBackground(t.path));
  const warnings: ImportWarning[] = [];

  for (const mode of set.modes) {
    const isDefault = mode === set.modes[0];
    for (const fg of fgs) {
      const fgValue = (!isDefault && fg.modes?.[mode]) || fg.value;
      const fgRgb = colorValueToRgb(fgValue);
      if (!fgRgb || (fgValue as unknown as SrgbColor).alpha !== undefined) continue;
      for (const bg of bgs) {
        const bgValue = (!isDefault && bg.modes?.[mode]) || bg.value;
        const bgRgb = colorValueToRgb(bgValue);
        if (!bgRgb || (bgValue as unknown as SrgbColor).alpha !== undefined) continue;
        const ratio = contrastRatio(fgRgb, bgRgb);
        if (ratio < minimum) {
          const label = (v: TokenJson) => (v && typeof v === "object" ? colorToHex(v as unknown as SrgbColor) : undefined);
          warnings.push({
            code: "low-contrast",
            path: fg.path,
            message: `${fg.path}${label(fgValue) ? ` (${label(fgValue)})` : ""} on ${bg.path}${label(bgValue) ? ` (${label(bgValue)})` : ""} is ${ratio.toFixed(2)}:1 in mode "${mode}"; WCAG AA needs ${minimum}:1 (${wcagLevel(ratio)})`,
          });
        }
      }
    }
  }
  return warnings;
}

/** Return a copy of the set with contrast warnings (re)computed; tokens are untouched and calling twice is safe. */
export function withContrastWarnings(set: TokenSet, minimum = AA_NORMAL_TEXT): TokenSet {
  const others = set.warnings.filter((w) => w.code !== "low-contrast");
  return { ...set, warnings: [...others, ...checkTextContrast(set, minimum)] };
}
