import { classifyTokenPath } from "../model/token-classes.js";
import { contrastRatio, colorValueToRgb, AA_NORMAL_TEXT } from "../model/contrast.js";
import type { LayerOverride } from "../model/locale-layer.js";
import type { ImportWarning, Token, TokenJson, TokenSet } from "../model/token-set.js";

export const NO_BRAND_MESSAGE = "No brand tokens supplied; using neutral placeholder palette.";

/** Guardrail that backs the proposed Japanese font fallback override. */
export const JA_FALLBACK_GUARDRAIL_ID = "cjk-two-weight-ceiling-and-no-faux-italic";

export interface BrandInput {
  colors?: Record<string, string>;
  fonts?: { latin?: string[]; ja?: string[] };
}

export interface ResolvedBrand {
  /** True when a primary color was found; otherwise the exporter keeps its neutral placeholder palette. */
  has_palette: boolean;
  primary_hex?: string;
  hover_hex?: string;
  /** Extra named colors (secondary, accent, ...) as hex, sorted by name. */
  extra_colors: Record<string, string>;
  latin_stack: string[];
  ja_stack: string[];
  /** Set when `brand.fonts.ja` was missing and the stock Japanese stack is proposed instead. */
  ja_fallback_override?: LayerOverride;
  source_format?: TokenSet["source_format"] | "manifest";
  messages: string[];
  warnings: ImportWarning[];
}

const PRIMARY_PATHS = ["color.primary", "color.brand.primary", "color.primary.base", "color.action", "color.brand.500"];
const HOVER_PATHS = ["color.primary.hover", "color.primary-hover", "color.action.hover", "color.brand.600"];
const LATIN_FONT_PATHS = ["font.family.latin", "font.family.sans", "font.family.body"];
const JA_FONT_PATHS = ["font.family.ja", "font.family.jp"];

const toHexByte = (n: number) =>
  Math.round(Math.min(1, Math.max(0, n)) * 255)
    .toString(16)
    .padStart(2, "0");

/** Hex for any sRGB/OKLCH color token value; undefined for unsupported spaces. */
export function colorTokenToHex(value: TokenJson): string | undefined {
  const rgb = colorValueToRgb(value);
  return rgb ? `#${rgb.map(toHexByte).join("")}` : undefined;
}

function firstToken(set: TokenSet | undefined, paths: string[]): Token | undefined {
  if (!set) return undefined;
  const byPath = new Map(set.tokens.map((t) => [t.path, t]));
  for (const p of paths) {
    const t = byPath.get(p);
    if (t) return t;
  }
  return undefined;
}

function fontStack(set: TokenSet | undefined, paths: string[]): string[] | undefined {
  const t = firstToken(set, paths);
  return t && Array.isArray(t.value) && t.value.every((v) => typeof v === "string") ? (t.value as string[]) : undefined;
}

/**
 * Combine explicit manifest brand inputs with an imported token set into what the exporter needs.
 * Explicit `brand.colors` / `brand.fonts` win over the token file. Brand colors are never modified.
 */
export function resolveBrand(
  input: BrandInput | undefined,
  tokenSet: TokenSet | undefined,
  options: { locale_mode: "en" | "ja" | "bilingual-en-ja"; latin_default: readonly string[]; ja_default: readonly string[] }
): ResolvedBrand {
  const messages: string[] = [];
  const warnings: ImportWarning[] = [...(tokenSet?.warnings ?? [])];
  const explicit = input?.colors ?? {};

  const primaryHex =
    explicit.primary?.toLowerCase() ??
    (() => {
      const t = firstToken(tokenSet, PRIMARY_PATHS);
      return t ? colorTokenToHex(t.value) : undefined;
    })();
  const hoverHex =
    (explicit.hover ?? explicit["primary-hover"])?.toLowerCase() ??
    (() => {
      const t = firstToken(tokenSet, HOVER_PATHS);
      return t ? colorTokenToHex(t.value) : undefined;
    })();

  const extra: Record<string, string> = {};
  for (const name of Object.keys(explicit).sort()) {
    if (["primary", "hover", "primary-hover"].includes(name)) continue;
    extra[name] = explicit[name].toLowerCase();
  }

  if (primaryHex) {
    if (!hoverHex) {
      messages.push("No brand hover color supplied; the primary color is reused for hover states.");
    }
    const primaryRgb = [1, 3, 5].map((i) => parseInt(primaryHex.slice(i, i + 2), 16) / 255) as [number, number, number];
    const ratio = contrastRatio(primaryRgb, [1, 1, 1]);
    if (ratio < AA_NORMAL_TEXT) {
      warnings.push({
        code: "low-contrast",
        path: "color.primary",
        message: `Primary ${primaryHex} with white text is ${ratio.toFixed(2)}:1; WCAG AA needs ${AA_NORMAL_TEXT}:1 for primary buttons`,
      });
    }
  } else {
    messages.push(NO_BRAND_MESSAGE);
  }

  const latin = input?.fonts?.latin ?? fontStack(tokenSet, LATIN_FONT_PATHS) ?? [...options.latin_default];
  let ja = input?.fonts?.ja ?? fontStack(tokenSet, JA_FONT_PATHS);
  let override: LayerOverride | undefined;
  if (!ja) {
    ja = [...options.ja_default];
    if (options.locale_mode !== "en") {
      messages.push(
        `No Japanese font stack in brand.fonts.ja; proposing the fallback stack: ${ja.join(", ")}.`
      );
      override = {
        path: "font.family.sans",
        base_value: latin,
        target_value: ja,
        class: classifyTokenPath("font.family.sans"),
        evidence: { source: "guardrail", key: JA_FALLBACK_GUARDRAIL_ID },
      };
    }
  }

  return {
    has_palette: !!primaryHex,
    primary_hex: primaryHex,
    hover_hex: hoverHex,
    extra_colors: extra,
    latin_stack: latin,
    ja_stack: ja,
    ja_fallback_override: override,
    source_format: tokenSet?.source_format ?? (input?.colors ? "manifest" : undefined),
    messages,
    warnings,
  };
}
