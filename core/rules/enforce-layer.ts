/**
 * Re-check a generated locale layer against the token-level `must` rules and repair what is safe to repair.
 *
 * - Script-dependent tokens (JA heading/body leading, heading tracking, Japanese font stack) are fixed in place.
 * - Brand colours are never changed; low-contrast brand pairs only produce warnings.
 * The returned layer is a copy; the input is not mutated.
 */
import { JA_FONT_STACK, calibrateEnToJa, type CalibrationInput, type CalibrationPriors } from "../calibrate/en-to-ja.js";
import { hasJapaneseFamily } from "../check/rules/ja-typography-b.js";
import { thresholdsFromPriors, type PriorsForChecks, type Thresholds } from "../check/thresholds.js";
import { AA_NORMAL_TEXT, contrastRatio } from "../model/contrast.js";
import type { LayerOverride, LocaleLayer, TokenValue } from "../model/locale-layer.js";
import { classifyTokenPath } from "../model/token-classes.js";

export interface EnforcementFix {
  path: string;
  rule: string;
  guardrail_id: string;
  from: TokenValue;
  to: TokenValue;
}

export interface EnforcementWarning {
  code: "low-contrast" | "not-script-dependent";
  path: string;
  message: string;
}

export interface EnforceContext {
  thresholds: Thresholds;
  /** Japanese font stack the output will use when the layer has no font-family override. */
  jaStack?: readonly string[];
  /** Brand colours by name as hex; used only for contrast warnings. */
  brandColors?: Record<string, string>;
}

export interface EnforceResult {
  layer: LocaleLayer;
  fixes: EnforcementFix[];
  warnings: EnforcementWarning[];
}

const HEADING_LH = "font.lineHeight.heading";
const BODY_LH = "font.lineHeight.body";
const HEADING_TRACKING = "font.letterSpacing.heading";
const FONT_FAMILY_PREFIX = "font.family.";
const FONT_FAMILY_FALLBACK_PATH = "font.family.sans";

const isNumber = (v: TokenValue): v is number => typeof v === "number";
const isDimension = (v: TokenValue): v is { value: number; unit: "px" | "rem" | "em" | "ch" | "%" } =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const isStack = (v: TokenValue): v is Array<string | number> => Array.isArray(v);

/** Same tolerance as the checker: em tracking within -trackingToleranceEm is left alone; other units have no font size to scale by. */
const tooTightFor = (tol: number) => (d: { value: number; unit: string }): boolean => (d.unit === "em" ? d.value < -tol : d.value < 0);

/** Japanese families to add: those from the stock stack, placed before any trailing generic family. */
export function withJapaneseFamilies(stack: ReadonlyArray<string | number>): string[] {
  const names = stack.map(String);
  if (hasJapaneseFamily(names)) return names;
  const generic = /^(sans-serif|serif|system-ui|monospace)$/i;
  const tail = names.filter((n) => generic.test(n));
  const head = names.filter((n) => !generic.test(n));
  const stock = JA_FONT_STACK.filter((f) => !generic.test(f) && !head.includes(f));
  return [...head, ...stock, ...(tail.length ? tail : ["sans-serif"])];
}

const hexToRgb = (hex: string): [number, number, number] | undefined => {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return undefined;
  const h = m[1].length === 3 ? m[1].split("").map((c) => c + c).join("") : m[1];
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number];
};

export function enforceLayer(layer: LocaleLayer, ctx: EnforceContext): EnforceResult {
  const fixes: EnforcementFix[] = [];
  const warnings: EnforcementWarning[] = [];
  const overrides: LayerOverride[] = layer.overrides.map((o) => ({ ...o }));
  const tooTight = tooTightFor(ctx.thresholds.trackingToleranceEm);

  /** Only script-dependent tokens may be rewritten; anything else is reported instead. */
  const fixable = (o: LayerOverride): boolean => {
    if (o.class === "script-dependent" && classifyTokenPath(o.path) === "script-dependent") return true;
    warnings.push({ code: "not-script-dependent", path: o.path, message: `${o.path} breaks a must rule but is not script-dependent; left unchanged.` });
    return false;
  };

  for (const o of overrides) {
    if (o.path === HEADING_LH && isNumber(o.target_value) && o.target_value < ctx.thresholds.jaHeadingLineHeightFloor && fixable(o)) {
      fixes.push({ path: o.path, rule: "ja-heading-leading-too-tight", guardrail_id: "cjk-heading-leading-and-zero-negative-tracking", from: o.target_value, to: ctx.thresholds.jaHeadingLineHeightMin });
      o.target_value = ctx.thresholds.jaHeadingLineHeightMin;
    } else if (o.path === BODY_LH && isNumber(o.target_value) && o.target_value < ctx.thresholds.jaBodyLineHeightFloor && fixable(o)) {
      fixes.push({ path: o.path, rule: "ja-body-leading-too-tight", guardrail_id: "readable-measure-and-body-line-height", from: o.target_value, to: ctx.thresholds.jaBodyLineHeightMin });
      o.target_value = ctx.thresholds.jaBodyLineHeightMin;
    } else if (o.path === HEADING_TRACKING && isDimension(o.target_value) && tooTight(o.target_value) && fixable(o)) {
      fixes.push({ path: o.path, rule: "ja-heading-negative-tracking", guardrail_id: "cjk-heading-leading-and-zero-negative-tracking", from: o.target_value, to: { ...o.target_value, value: 0 } });
      o.target_value = { ...o.target_value, value: 0 };
    } else if (o.path.startsWith(FONT_FAMILY_PREFIX) && isStack(o.target_value) && !hasJapaneseFamily(o.target_value.map(String)) && fixable(o)) {
      const to = withJapaneseFamilies(o.target_value);
      fixes.push({ path: o.path, rule: "ja-latin-only-font-stack", guardrail_id: "cjk-kinsoku-line-breaking-and-scoped-palt", from: o.target_value, to });
      o.target_value = to;
    }
  }

  // No font-family override at all: the output would use ctx.jaStack, so check that stack instead.
  if (ctx.jaStack && !overrides.some((o) => o.path.startsWith(FONT_FAMILY_PREFIX)) && !hasJapaneseFamily(ctx.jaStack)) {
    const to = withJapaneseFamilies(ctx.jaStack);
    fixes.push({ path: FONT_FAMILY_FALLBACK_PATH, rule: "ja-latin-only-font-stack", guardrail_id: "cjk-kinsoku-line-breaking-and-scoped-palt", from: [...ctx.jaStack], to });
    overrides.push({
      path: FONT_FAMILY_FALLBACK_PATH,
      base_value: [...ctx.jaStack],
      target_value: to,
      class: "script-dependent",
      evidence: { source: "guardrail", key: "cjk-kinsoku-line-breaking-and-scoped-palt" },
    });
  }

  // Brand colours: warn only, never change.
  const white: [number, number, number] = [1, 1, 1];
  for (const [name, hex] of Object.entries(ctx.brandColors ?? {})) {
    const rgb = hexToRgb(hex);
    if (!rgb) continue;
    const ratio = contrastRatio(rgb, white);
    if (["primary", "hover", "primary-hover"].includes(name) && ratio < AA_NORMAL_TEXT) {
      warnings.push({ code: "low-contrast", path: `color.${name}`, message: `Brand ${name} ${hex} with white text is ${ratio.toFixed(2)}:1; WCAG AA needs ${AA_NORMAL_TEXT}:1. The brand colour was not changed.` });
    }
  }

  return { layer: { ...layer, overrides }, fixes, warnings };
}

/** Generate the ja layer from priors and enforce the token-level must rules on it in one step. */
export function generateJaLayer(
  input: CalibrationInput,
  priors: CalibrationPriors & PriorsForChecks,
  ctx: Omit<EnforceContext, "thresholds"> = {},
): EnforceResult {
  return enforceLayer(calibrateEnToJa(input, priors), { ...ctx, thresholds: thresholdsFromPriors(priors) });
}
