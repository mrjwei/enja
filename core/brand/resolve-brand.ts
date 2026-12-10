import { hasJapaneseFamily } from "../check/rules/ja-typography-b.js";
import { classifyTokenPath } from "../model/token-classes.js";
import { contrastRatio, colorValueToRgb, AA_NORMAL_TEXT } from "../model/contrast.js";
import type { BrandRole } from "../layer/types.js";
import type { LayerOverride } from "../model/locale-layer.js";
import type { ImportWarning, Token, TokenJson, TokenSet } from "../model/token-set.js";

export const NO_BRAND_MESSAGE = "No brand tokens supplied; using neutral placeholder palette.";

/** Guardrail that backs the proposed Japanese font fallback override. */
export const JA_FALLBACK_GUARDRAIL_ID = "cjk-two-weight-ceiling-and-no-faux-italic";

export interface BrandInput {
  /** Brand role -> token path, from `brand.roles`. */
  roles?: Partial<Record<BrandRole, string>>;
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
  /** The imported token set, passed through unchanged as the base of the layer. */
  token_set?: TokenSet;
  /** Path of the token the Latin font role resolved to, when it came from the token file. */
  latin_font_path?: string;
  /** Where each role came from, for example `primary: "brand.roles.primary -> color-light.solid.9"`. */
  role_sources: Record<string, string>;
  /** Set when a token file was supplied but no primary colour could be resolved from it. */
  unresolved_primary?: { searched: string[]; example_path?: string };
  messages: string[];
  warnings: ImportWarning[];
}

const PRIMARY_PATHS = ["color.primary", "color.brand.primary", "color.primary.base", "color.action", "color.brand.500"];
const HOVER_PATHS = ["color.primary.hover", "color.primary-hover", "color.action.hover", "color.brand.600"];
const LATIN_FONT_PATHS = ["font.family.latin", "font.family.sans", "font.family.body"];
const JA_FONT_PATHS = ["font.family.ja", "font.family.jp"];

/** Naming heuristics, in priority order. A token matches when one of its path segments equals the keyword. */
export const PRIMARY_KEYWORDS = ["primary", "brand", "accent", "solid", "action"] as const;
const LATIN_FONT_NAMES = ["latin", "sans", "body", "base", "text", "default"];
const JA_FONT_NAMES = ["ja", "jp", "japanese", "sans-ja", "ja-sans", "sans-jp", "jp-sans"];
/** Last segments that are not the base value of a colour. */
const NOT_BASE = /^(hover|active|pressed|focus|disabled|subtle|muted|border|contrast|on|foreground|fg|text|inverse|ring)$/i;
/** Preferred last segments when several tokens share a keyword group (for example a numbered scale). */
const BASE_NAMES = ["base", "default", "main", "9", "500", "600"];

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

const stackValue = (t: Token | undefined): string[] | undefined =>
  t && Array.isArray(t.value) && t.value.length > 0 && t.value.every((v) => typeof v === "string") ? (t.value as string[]) : undefined;

const isColor = (t: Token) => t.type === "color" || colorTokenToHex(t.value) !== undefined;
const segs = (path: string) => path.toLowerCase().split(".");
const isDarkMode = (path: string) => segs(path).some((s) => /dark/.test(s));

/** Rank by position of the last segment in `order`; unknown last segments rank after, then shortest path, then ASCII. */
function pickBest(tokens: Token[], order: readonly string[]): Token | undefined {
  const rank = (t: Token) => {
    const i = order.indexOf(segs(t.path).at(-1)!);
    return i === -1 ? order.length : i;
  };
  return [...tokens].sort((a, b) => rank(a) - rank(b) || a.path.length - b.path.length || (a.path < b.path ? -1 : 1))[0];
}

/** Naming-heuristic search for the primary colour token. */
function heuristicPrimary(set: TokenSet): Token | undefined {
  const colors = set.tokens.filter((t) => isColor(t) && !isDarkMode(t.path));
  for (const kw of PRIMARY_KEYWORDS) {
    const hits = colors.filter((t) => {
      const s = segs(t.path);
      return s.includes(kw) && !NOT_BASE.test(s.at(-1)!);
    });
    const best = pickBest(hits, [kw, ...BASE_NAMES]);
    if (best) return best;
  }
  return undefined;
}

function heuristicHover(set: TokenSet, primary: Token | undefined): Token | undefined {
  const hovers = set.tokens.filter((t) => isColor(t) && !isDarkMode(t.path) && segs(t.path).some((s) => /hover/.test(s)));
  if (hovers.length === 0) return undefined;
  if (primary) {
    const parent = primary.path.split(".").slice(0, -1).join(".");
    const kin = hovers.filter((t) => (parent && t.path.startsWith(parent + ".")) || PRIMARY_KEYWORDS.some((k) => segs(t.path).includes(k) && segs(primary.path).includes(k)));
    if (kin.length) return pickBest(kin, ["hover"]);
  }
  return undefined;
}

function heuristicFont(set: TokenSet, names: readonly string[], exclude: RegExp): Token | undefined {
  const fonts = set.tokens.filter((t) => stackValue(t) && (t.type === "fontFamily" || /font/i.test(t.path)));
  const hits = fonts.filter((t) => {
    const last = segs(t.path).at(-1)!;
    return names.includes(last) && !exclude.test(t.path);
  });
  return pickBest(hits, names);
}

/** Split a font stack into its Japanese families and everything else (Latin families and generics). */
export function splitFontStack(stack: readonly string[]): { latin: string[]; ja: string[]; mixed: boolean } {
  const ja = stack.filter((f) => hasJapaneseFamily([f]));
  return { latin: stack.filter((f) => !hasJapaneseFamily([f])), ja, mixed: ja.length > 0 };
}

/**
 * Combine explicit manifest brand inputs with an imported token set into what the exporter needs.
 * Order per role: explicit `brand.colors` / `brand.fonts`, then `brand.roles` (a path into the token file),
 * then naming heuristics, then the fixed conventional paths. Brand colors are never modified.
 */
export function resolveBrand(
  input: BrandInput | undefined,
  tokenSet: TokenSet | undefined,
  options: {
    locale_mode: "en" | "ja" | "bilingual-en-ja";
    latin_default: readonly string[];
    ja_default: readonly string[];
    /** Name of the token file, for messages. */
    token_source?: string;
  }
): ResolvedBrand {
  const messages: string[] = [];
  const warnings: ImportWarning[] = [...(tokenSet?.warnings ?? [])];
  const explicit = input?.colors ?? {};
  const roles = input?.roles ?? {};
  const sources: Record<string, string> = {};
  const byPath = new Map((tokenSet?.tokens ?? []).map((t) => [t.path, t]));

  /** Token declared under brand.roles; warns when the path is not in the token file. */
  const declared = (role: BrandRole): Token | undefined => {
    const p = roles[role];
    if (!p) return undefined;
    const t = byPath.get(p);
    if (t) sources[role] = `brand.roles.${role} -> ${p}`;
    else if (tokenSet) {
      warnings.push({ code: "unresolved-role", path: p, message: `brand.roles.${role} points to "${p}", which is not in the token file; falling back to naming heuristics.` });
    }
    return t;
  };

  // Primary colour.
  let primaryToken: Token | undefined;
  let primaryHex: string | undefined = explicit.primary?.toLowerCase();
  if (primaryHex) sources.primary = "brand.colors.primary";
  else {
    primaryToken = declared("primary");
    if (primaryToken && colorTokenToHex(primaryToken.value) === undefined) {
      warnings.push({ code: "unresolved-role", path: primaryToken.path, message: `brand.roles.primary resolves to ${primaryToken.path}, which is not a colour in a supported colour space.` });
      primaryToken = undefined;
      delete sources.primary;
    }
    if (!primaryToken && tokenSet) {
      primaryToken = heuristicPrimary(tokenSet) ?? firstToken(tokenSet, PRIMARY_PATHS);
      if (primaryToken && colorTokenToHex(primaryToken.value) === undefined) primaryToken = undefined;
      if (primaryToken) sources.primary = `naming heuristic -> ${primaryToken.path}`;
    }
    primaryHex = primaryToken ? colorTokenToHex(primaryToken.value) : undefined;
  }

  // Hover colour.
  let hoverHex: string | undefined = (explicit.hover ?? explicit["primary-hover"])?.toLowerCase();
  if (hoverHex) sources["primary-hover"] = "brand.colors.hover";
  else {
    let t = declared("primary-hover");
    if (!t && tokenSet) {
      t = heuristicHover(tokenSet, primaryToken) ?? firstToken(tokenSet, HOVER_PATHS);
      if (t) sources["primary-hover"] = `naming heuristic -> ${t.path}`;
    }
    hoverHex = t ? colorTokenToHex(t.value) : undefined;
  }
  // text and surface are read for validation only: a wrong path should be reported, not silently ignored.
  declared("text");
  declared("surface");

  const extra: Record<string, string> = {};
  for (const name of Object.keys(explicit).sort()) {
    if (["primary", "hover", "primary-hover"].includes(name)) continue;
    extra[name] = explicit[name].toLowerCase();
  }

  let unresolved: ResolvedBrand["unresolved_primary"];
  if (primaryHex) {
    if (!hoverHex) {
      messages.push("No brand hover color supplied; the primary color is reused for hover states.");
    }
    const primaryRgb = [1, 3, 5].map((i) => parseInt(primaryHex!.slice(i, i + 2), 16) / 255) as [number, number, number];
    const ratio = contrastRatio(primaryRgb, [1, 1, 1]);
    if (ratio < AA_NORMAL_TEXT) {
      warnings.push({
        code: "low-contrast",
        path: "color.primary",
        message: `Primary ${primaryHex} with white text is ${ratio.toFixed(2)}:1; WCAG AA needs ${AA_NORMAL_TEXT}:1 for primary buttons`,
      });
    }
  } else if (tokenSet) {
    const searched = [
      ...(roles.primary ? [`brand.roles.primary (${roles.primary})`] : ["brand.roles.primary (not set)"]),
      `naming heuristics: tokens named ${PRIMARY_KEYWORDS.join(", ")}`,
      ...PRIMARY_PATHS,
    ];
    const example = tokenSet.tokens.find((t) => isColor(t) && !isDarkMode(t.path))?.path;
    unresolved = { searched, example_path: example };
    const warning = unresolvedPrimaryMessage(options.token_source, unresolved);
    warnings.push({ code: "unresolved-role", path: "primary", message: warning });
  } else {
    messages.push(NO_BRAND_MESSAGE);
  }

  // Fonts. A mixed stack (Latin + Japanese families) is split; the Japanese part is kept for the JA output.
  const latinRoleToken = declared("font-latin") ?? (tokenSet ? heuristicFont(tokenSet, LATIN_FONT_NAMES, /(^|\.)(ja|jp|japanese|mono|serif|display|heading|code)(\.|$)/i) ?? firstToken(tokenSet, LATIN_FONT_PATHS) : undefined);
  const fromToken = stackValue(latinRoleToken);
  if (input?.fonts?.latin) sources["font-latin"] = "brand.fonts.latin";
  else if (fromToken && latinRoleToken) sources["font-latin"] = roles["font-latin"] ? `brand.roles.font-latin -> ${latinRoleToken.path}` : `naming heuristic -> ${latinRoleToken.path}`;
  const latinSource = input?.fonts?.latin ?? fromToken;
  const split = latinSource ? splitFontStack(latinSource) : undefined;
  const latin = split ? (split.latin.length ? split.latin : [...options.latin_default]) : [...options.latin_default];

  const jaToken = declared("font-ja") ?? (tokenSet ? heuristicFont(tokenSet, JA_FONT_NAMES, /mono|serif/i) ?? firstToken(tokenSet, JA_FONT_PATHS) : undefined);
  let ja = input?.fonts?.ja ?? stackValue(jaToken);
  if (input?.fonts?.ja) sources["font-ja"] = "brand.fonts.ja";
  else if (ja && jaToken) sources["font-ja"] = roles["font-ja"] ? `brand.roles.font-ja -> ${jaToken.path}` : `naming heuristic -> ${jaToken.path}`;
  if (!ja && split?.mixed && latinSource) {
    ja = [...latinSource];
    sources["font-ja"] = "Japanese families in the Latin stack";
    messages.push(`The font stack ${latinSource.join(", ")} already names a Japanese family (${split.ja.join(", ")}); it is kept for Japanese text.`);
  }
  let override: LayerOverride | undefined;
  if (!ja) {
    ja = [...options.ja_default];
    if (options.locale_mode !== "en") {
      messages.push(
        `No Japanese font family in brand.fonts.ja, brand.roles.font-ja or the Latin stack; proposing the fallback stack: ${ja.join(", ")}.`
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
    token_set: tokenSet,
    latin_font_path: !input?.fonts?.latin && fromToken && latinRoleToken ? latinRoleToken.path : undefined,
    role_sources: sources,
    unresolved_primary: unresolved,
    messages,
    warnings,
  };
}

/** The message shared by the warning (layer, `init --yes`) and the `init` error. */
export function unresolvedPrimaryMessage(tokenSource: string | undefined, u: NonNullable<ResolvedBrand["unresolved_primary"]>): string {
  return [
    `No primary brand colour could be resolved from ${tokenSource ?? "the token file"}, so the neutral placeholder palette is used.`,
    `Searched: ${u.searched.join("; ")}.`,
    `Declare the role in project-guardrails.yaml, for example:`,
    `  brand:`,
    `    roles:`,
    `      primary: "${u.example_path ?? "color.brand.main"}"`,
  ].join("\n");
}
