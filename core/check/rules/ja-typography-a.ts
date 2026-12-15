import type { TextElementSnapshot } from "../snapshot.js";
import { isJa, isJaScript, type Rule, type RuleContext } from "./index.js";

/** True when letter-spacing is negative by more than the tolerance (in em of the element's own size). */
const tooTight = (e: TextElementSnapshot, ctx: RuleContext): boolean => e.letterSpacingPx < -ctx.thresholds.trackingToleranceEm * e.fontSizePx;

/** Negative tracking on JA headings makes adjacent kanji collide. */
export const jaHeadingNegativeTracking: Rule = {
  id: "ja-heading-negative-tracking",
  guardrailId: "cjk-heading-leading-and-zero-negative-tracking",
  description: "JA headings must not use negative letter-spacing.",
  inherits: "letterSpacing",
  run: (snap, ctx) =>
    snap.elements
      .filter((e) => isJaScript(e) && e.role === "heading" && tooTight(e, ctx))
      .map((element) => ({
        element,
        message: "Negative letter-spacing on a Japanese heading.",
        observed: `${element.letterSpacingPx}px`,
        expected: `>= -${ctx.thresholds.trackingToleranceEm}em`,
      })),
};

/** Body, control and table text: the heading rule stays heading-scoped; this covers everything else. */
export const jaNegativeTracking: Rule = {
  id: "ja-negative-tracking",
  guardrailId: "cjk-heading-leading-and-zero-negative-tracking",
  description: "JA body, control and table text must not use negative letter-spacing.",
  inherits: "letterSpacing",
  run: (snap, ctx) =>
    snap.elements
      .filter((e) => isJaScript(e) && e.role !== "heading" && tooTight(e, ctx))
      .map((element) => ({
        element,
        message: "Negative letter-spacing on Japanese body or control text.",
        observed: `${element.letterSpacingPx}px`,
        expected: `>= -${ctx.thresholds.trackingToleranceEm}em`,
      })),
};

export const jaHeadingLeadingTooTight: Rule = {
  id: "ja-heading-leading-too-tight",
  guardrailId: "cjk-heading-leading-and-zero-negative-tracking",
  description: "JA heading line-height must stay at or above the priors-derived floor.",
  inherits: "lineHeight",
  run: (snap, ctx) =>
    snap.elements
      .filter(
        (e) => isJaScript(e) && e.role === "heading" && e.lineHeightRatio !== null && e.lineHeightRatio < ctx.thresholds.jaHeadingLineHeightFloor,
      )
      .map((element) => ({
        element,
        message: "Japanese heading line-height is tighter than the JA floor.",
        observed: element.lineHeightRatio!,
        expected: ctx.thresholds.jaHeadingLineHeightFloor,
      })),
};

/** Prose only: table cells, controls and headings are excluded by role. */
export const jaBodyLeadingTooTight: Rule = {
  id: "ja-body-leading-too-tight",
  guardrailId: "readable-measure-and-body-line-height",
  description: "JA prose line-height must stay at or above the priors-derived floor.",
  inherits: "lineHeight",
  run: (snap, ctx) =>
    snap.elements
      .filter(
        (e) => isJaScript(e) && e.role === "body" && e.lineHeightRatio !== null && e.lineHeightRatio < ctx.thresholds.jaBodyLineHeightFloor,
      )
      .map((element) => ({
        element,
        message: "Japanese prose line-height is tighter than the JA body floor.",
        observed: element.lineHeightRatio!,
        expected: ctx.thresholds.jaBodyLineHeightFloor,
      })),
};

/** CJK families ship no true italic, so italic/oblique is synthesized slant. */
export const jaFauxItalic: Rule = {
  id: "ja-faux-italic",
  guardrailId: "cjk-two-weight-ceiling-and-no-faux-italic",
  description: "JA text must not be italic or oblique.",
  inherits: "fontStyle",
  run: (snap) =>
    snap.elements
      .filter((e) => isJa(e) && /^(italic|oblique)/.test(e.fontStyle))
      .map((element) => ({
        element,
        message: "Italic or oblique style on Japanese text produces a synthesized slant.",
        observed: element.fontStyle,
        expected: "normal",
      })),
};

const HEADING_TAG = /^h[1-6]$/;

/** "strong ×3, b" style list of the tags that set a weight, most used first. */
function tagSummary(els: Array<{ tag: string }>): string {
  const counts = new Map<string, number>();
  for (const e of els) counts.set(e.tag, (counts.get(e.tag) ?? 0) + 1);
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([tag, n]) => (n > 1 ? `${tag} ×${n}` : tag))
    .join(", ");
}

/**
 * Page-level: reports once per snapshot. The weights to keep are the most-used one, then the heading weights
 * (a brand choice), then the rest by use; the others are the outliers, which are usually emphasis. The message names
 * every weight and the elements that set it, and points at the outlier rather than at the headings.
 */
export const jaTooManyWeights: Rule = {
  id: "ja-too-many-weights",
  guardrailId: "cjk-two-weight-ceiling-and-no-faux-italic",
  description: "JA text may use at most the priors-derived number of distinct weights.",
  run: (snap, ctx) => {
    const max = ctx.thresholds.jaMaxWeights;
    const ja = snap.elements.filter(isJa);
    const byWeight = new Map<number, typeof ja>();
    for (const e of ja) {
      const list = byWeight.get(e.fontWeight);
      if (list) list.push(e);
      else byWeight.set(e.fontWeight, [e]);
    }
    if (byWeight.size <= max) return [];
    const first = [...byWeight.keys()]; // first appearance breaks ties
    const used = (w: number) => (byWeight.get(w) as typeof ja).length;
    const isHeading = (w: number) => (byWeight.get(w) as typeof ja).some((e) => HEADING_TAG.test(e.tag) || e.role === "heading");
    const byUse = [...first].sort((a, b) => used(b) - used(a));
    const priority = [byUse[0], ...byUse.filter((w) => isHeading(w) && w !== byUse[0]), ...byUse.filter((w) => !isHeading(w) && w !== byUse[0])];
    const keep = new Set(priority.slice(0, max));
    const excess = new Set(first.filter((w) => !keep.has(w)));
    const users = ja.filter((e) => excess.has(e.fontWeight));
    const sorted = [...first].sort((a, b) => a - b);
    const inUse = sorted.map((w) => `${w} on ${tagSummary(byWeight.get(w) as typeof ja)}`).join("; ");
    const outliers = [...excess]
      .sort((a, b) => a - b)
      .map((w) => `${w} on ${tagSummary(byWeight.get(w) as typeof ja)}`)
      .join("; ");
    return [
      {
        element: users[0],
        message:
          `Japanese text uses ${byWeight.size} distinct font weights, more than ${max} (${inUse}). ` +
          `Move the outlier onto a weight already in use: ${outliers}. ` +
          ([...excess].some(isHeading)
            ? `Headings themselves use more than one weight; settle them on one brand weight rather than raising every heading, or waive the rule with a reason.`
            : `Do not change heading or other brand weights to clear this; change the outlier elements, or waive the rule with a reason.`),
        observed: sorted.join(", "),
        expected: `<= ${max} weights`,
        affected: users.length,
        samples: users.slice(0, 3).map((e) => e.selector),
      },
    ];
  },
};
