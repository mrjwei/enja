import { cssName } from "../emitters/css-vars-common.js";
import { classifyTokenPath } from "../model/token-classes.js";
import type { LayerOverride, TokenValue } from "../model/locale-layer.js";
import type { Token, TokenJson, TokenSet } from "../model/token-set.js";
import {
  computeCalibratedMetrics,
  round3,
  type CalibrationInput,
  type CalibrationPriors,
  type SectorPriors,
} from "./en-to-ja.js";

/** Japanese heading leading never goes below this; a project value at or above it is kept. */
export const JA_HEAD_LH_FLOOR = 1.35;
/** Japanese body leading never goes below this; a project value at or above it is kept. */
export const JA_BODY_LH_FLOOR = 1.6;
/** CJK text keeps at most this many distinct font weights (regular and bold). */
export const JA_MAX_WEIGHTS = 2;

const TWO_WEIGHT_GUARDRAIL = "cjk-two-weight-ceiling-and-no-faux-italic";
const TRACKING_GUARDRAIL = "cjk-heading-leading-and-zero-negative-tracking";

export interface ProjectCalibration {
  /** Every proposed override: script-dependent ones the layer applies, and `review` ones it only reports. */
  overrides: LayerOverride[];
  /** The `ja` value for each overridden path the layer applies (script-dependent only). */
  ja_values: Map<string, TokenJson>;
  /** Tokens added because the project defines nothing at that path; their base value is the English prior. */
  added: Token[];
  /** Paths found for each type role, for previews that need to bind to the project's own tokens. */
  roles: ProjectTypeRoles;
}

export interface ProjectTypeRoles {
  heading_line_height?: string;
  body_line_height?: string;
  heading_size?: string;
  body_size?: string;
  heading_tracking?: string;
}

type Role = "heading" | "body" | undefined;

// A property name may be its own path segment (`font.lineHeight.body`) or the end of a role name in a per-role
// type scale (`typeScale.ui-h1-line-height`), so `-` and `_` count as boundaries too.
const LINE_HEIGHT = /(^|[.\-_])(lineHeight|line-height|leading)([.\-_]|$)/i;
const LETTER_SPACING = /(^|[.\-_])(letterSpacing|letter-spacing|tracking)([.\-_]|$)/i;
const FONT_SIZE = /^font\.size(\.|$)|(^|[.\-_])(fontSize|font-size)([.\-_]|$)/i;
const FONT_WEIGHT = /^font\.weight(\.|$)|(^|[.\-_])(fontWeight|font-weight)([.\-_]|$)/i;

const HEADING_WORDS = new Set(["heading", "headline", "title", "display", "hero", "h1", "h2", "h3", "h4", "h5", "h6", "tight"]);
const HEADING_SIZE_WORDS = new Set(["heading", "headline", "title", "display", "hero", "h1", "h2", "h3", "h4", "h5", "h6"]);
const BODY_WORDS = new Set(["body", "base", "prose", "paragraph", "copy", "text", "normal"]);
/** Leading for single-line or dense UI is not prose leading. */
const DENSE_WORDS = new Set(["dense", "compact", "label", "caption", "button", "input", "code", "mono"]);
const EMPHASIS_WORDS = new Set(["em", "emphasis", "italic"]);

/** Lower-case words of a dotted path, splitting camelCase and `-` / `_`. */
function words(path: string): string[] {
  return path
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .toLowerCase()
    .split(/[.\-_]+/)
    .filter(Boolean);
}

function lineHeightRole(path: string): Role {
  const w = words(path);
  if (w.some((x) => DENSE_WORDS.has(x))) return undefined;
  if (w.some((x) => HEADING_WORDS.has(x))) return "heading";
  if (w.some((x) => BODY_WORDS.has(x))) return "body";
  return undefined;
}

const isNumber = (v: TokenJson): v is number => typeof v === "number" && Number.isFinite(v);
const isDimension = (v: TokenJson): v is { value: number; unit: string } =>
  !!v && typeof v === "object" && !Array.isArray(v) && typeof (v as { value?: unknown }).value === "number" && typeof (v as { unit?: unknown }).unit === "string";

const toPx = (d: { value: number; unit: string }): number | undefined =>
  d.unit === "px" ? d.value : d.unit === "rem" ? d.value * 16 : undefined;

const px = (value: number) => ({ value, unit: "px" as const });

/** The font-size path that pairs with a per-role line-height path, e.g. `typeScale.ui-h1-line-height` -> `…-font-size`. */
function siblingSizePath(path: string): string | undefined {
  const out = path.replace(/lineHeight|line-height|leading/i, (m) => (m === "lineHeight" ? "fontSize" : "font-size"));
  return out === path ? undefined : out;
}

/**
 * Calibrate a project's own type tokens for Japanese. Every rule reads the project's value first and falls
 * back to the priors only where the project has nothing at that path:
 *  - heading and body leading are raised to the Japanese floor only where the project is below it; a per-role
 *    leading in px (`typeScale.ui-h1-line-height`) is compared with its role's size as a ratio;
 *  - negative tracking becomes 0;
 *  - the largest heading size is compressed by the priors' Japanese/English display ratio, and smaller ones in
 *    proportion to their distance from the body size, so the scale keeps its order and stays above the body size;
 *  - weights stay as they are when they meet the two-weight limit; otherwise the changes are `review` overrides.
 */
export function calibrateProjectTokens(
  set: TokenSet,
  input: CalibrationInput,
  priors: CalibrationPriors<SectorPriors>,
): ProjectCalibration {
  const m = computeCalibratedMetrics(input, priors);
  const overrides: LayerOverride[] = [];
  const ja_values = new Map<string, TokenJson>();
  const added: Token[] = [];
  const roles: ProjectTypeRoles = {};
  const have = new Set(set.tokens.map((t) => t.path));

  // The layer only ever writes script-dependent paths; a token the classifier calls invariant is left as the project has it
  // and the change is reported as a `review` override instead of being dropped silently.
  const apply = (o: LayerOverride, ja: TokenJson) => {
    if (classifyTokenPath(o.path) !== "script-dependent") {
      overrides.push({ ...o, class: "review" });
      return;
    }
    overrides.push(o);
    ja_values.set(o.path, ja);
  };

  // Heading scale.
  const sizes = set.tokens.filter((t) => FONT_SIZE.test(t.path) && isDimension(t.value));
  const bodySize = sizes.find((t) => words(t.path).some((x) => x === "body" || x === "base"));
  const bodyPx = (bodySize && isDimension(bodySize.value) ? toPx(bodySize.value) : undefined) ?? 16;
  if (bodySize) roles.body_size = bodySize.path;
  const ratio = m.jaMaxDisplayPx / m.enMaxDisplayPx;
  const headingSizes = sizes.filter((t) => words(t.path).some((x) => HEADING_SIZE_WORDS.has(x)) && isDimension(t.value));
  // The priors ratio is for the largest heading. Smaller headings are compressed in proportion to how far they sit
  // above the body size, so the scale keeps its order and no heading drops to the body size.
  const maxPx = Math.max(0, ...headingSizes.map((t) => toPx(t.value as { value: number; unit: string }) ?? 0));
  const maxTarget = Math.max(bodyPx, Math.round(maxPx * ratio));
  const squeeze = maxPx > bodyPx ? (maxTarget - bodyPx) / (maxPx - bodyPx) : 1;
  for (const t of headingSizes) {
    if (!isDimension(t.value)) continue;
    roles.heading_size ??= t.path;
    const size = toPx(t.value);
    if (size === undefined || size <= bodyPx) continue;
    const target = Math.round(bodyPx + (size - bodyPx) * squeeze);
    if (target >= size) continue;
    const ja = t.value.unit === "rem" ? { value: round3(target / 16), unit: "rem" } : { value: target, unit: "px" };
    apply(
      {
        path: t.path,
        base_value: t.value as TokenValue,
        target_value: ja as TokenValue,
        class: "script-dependent",
        evidence: { source: "priors", key: "tier1_invariant_shifts.head_max_px" },
      },
      ja,
    );
  }

  // Leading.
  let hasHeadingLh = false;
  let hasBodyLh = false;
  for (const t of set.tokens) {
    if (!LINE_HEIGHT.test(t.path)) continue;
    const role = lineHeightRole(t.path);
    if (!role) continue;
    // Only a path the layer can write counts as defining this role; otherwise the prior still fills the role in.
    const writable = classifyTokenPath(t.path) === "script-dependent";
    if (role === "heading") {
      hasHeadingLh ||= writable;
      roles.heading_line_height ??= t.path;
    } else {
      hasBodyLh ||= writable;
      roles.body_line_height ??= t.path;
    }
    const floor = role === "heading" ? JA_HEAD_LH_FLOOR : JA_BODY_LH_FLOOR;
    const evidence = {
      source: "priors" as const,
      key: role === "heading" ? "tier1_invariant_shifts.head_lh" : "tier1_invariant_shifts.blh_ge16_and_body_lh",
    };
    if (isDimension(t.value)) {
      // A per-role leading in px pairs with that role's size: compare the ratio, against the Japanese size when it was compressed.
      const sizePath = siblingSizePath(t.path);
      const sizeTok = sizePath ? set.tokens.find((x) => x.path === sizePath) : undefined;
      const jaSize = sizePath ? ja_values.get(sizePath) : undefined;
      const sizeVal = jaSize !== undefined && isDimension(jaSize) ? jaSize : sizeTok && isDimension(sizeTok.value) ? sizeTok.value : undefined;
      const sizePx = sizeVal ? toPx(sizeVal) : undefined;
      const lhPx = toPx(t.value);
      if (sizePx === undefined || lhPx === undefined || lhPx >= sizePx * floor) continue;
      const targetPx = Math.ceil(sizePx * floor);
      const ja = t.value.unit === "rem" ? { value: round3(targetPx / 16), unit: "rem" } : px(targetPx);
      apply({ path: t.path, base_value: t.value as TokenValue, target_value: ja as TokenValue, class: "script-dependent", evidence }, ja);
      continue;
    }
    if (!isNumber(t.value)) continue;
    if (t.value >= floor) continue;
    apply(
      {
        path: t.path,
        base_value: t.value,
        target_value: floor,
        class: "script-dependent",
        evidence,
      },
      floor,
    );
  }
  // The priors fill in only the paths the project does not define.
  for (const [role, present, path, en, ja, key] of [
    ["heading", hasHeadingLh, "font.lineHeight.heading", m.enHeadLh, m.jaHeadLh, "jp_head_lh"],
    ["body", hasBodyLh, "font.lineHeight.body", m.enBodyLh, m.jaBodyProseLh, "jp_body_lh"],
  ] as const) {
    if (present || have.has(path)) continue;
    // A fill must never take a CSS name the project already declares: bind the role to that token and skip the fill.
    const declared = set.tokens.find((x) => x.origin === `--${cssName(path)}`);
    if (declared) {
      if (role === "heading") roles.heading_line_height ??= declared.path;
      else roles.body_line_height ??= declared.path;
      continue;
    }
    added.push({ path, type: "number", value: en, description: `No ${role} line-height in the project tokens; English prior.` });
    if (role === "heading") roles.heading_line_height = path;
    else roles.body_line_height = path;
    apply(
      {
        path,
        base_value: en,
        target_value: ja,
        class: "script-dependent",
        evidence: { source: "priors", key: `sector_medians.${input.empirical_sector}.${key}` },
      },
      ja,
    );
  }

  // Tracking.
  for (const t of set.tokens) {
    if (!LETTER_SPACING.test(t.path) || !isDimension(t.value)) continue;
    const role = lineHeightRole(t.path);
    if (role === "heading") roles.heading_tracking ??= t.path;
    if (t.value.value >= 0) continue;
    roles.heading_tracking ??= t.path;
    apply(
      {
        path: t.path,
        base_value: t.value as TokenValue,
        target_value: { value: 0, unit: t.value.unit as "px" },
        class: "script-dependent",
        evidence: { source: "guardrail", key: TRACKING_GUARDRAIL },
      },
      { value: 0, unit: t.value.unit },
    );
  }

  // Weights: a project inside the two-weight limit is left alone; otherwise propose, never apply.
  const weights = set.tokens.filter((t) => FONT_WEIGHT.test(t.path) && isNumber(t.value));
  const distinct = new Set(weights.map((t) => t.value as number));
  if (distinct.size > JA_MAX_WEIGHTS) {
    for (const t of weights) {
      const w = t.value as number;
      const wd = words(t.path);
      const emphasis = wd.some((x) => EMPHASIS_WORDS.has(x));
      const heading = wd.some((x) => HEADING_WORDS.has(x));
      const target = emphasis || heading || w >= 600 ? 700 : 400;
      if (w === target || w === 400 || w === 700) continue;
      overrides.push({
        path: t.path,
        base_value: w,
        target_value: target,
        class: "review",
        evidence: { source: "guardrail", key: TWO_WEIGHT_GUARDRAIL },
      });
    }
  }

  return { overrides, ja_values, added, roles };
}
