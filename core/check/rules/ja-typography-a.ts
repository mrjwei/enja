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

/**
 * Page-level: reports once per snapshot. Weights are ranked by first appearance; those past the
 * ceiling are excess, and the finding sits on the first element that uses one of them.
 */
export const jaTooManyWeights: Rule = {
  id: "ja-too-many-weights",
  guardrailId: "cjk-two-weight-ceiling-and-no-faux-italic",
  description: "JA text may use at most the priors-derived number of distinct weights.",
  run: (snap, ctx) => {
    const ja = snap.elements.filter(isJa);
    const order: number[] = [];
    for (const e of ja) if (!order.includes(e.fontWeight)) order.push(e.fontWeight);
    if (order.length <= ctx.thresholds.jaMaxWeights) return [];
    const excess = new Set(order.slice(ctx.thresholds.jaMaxWeights));
    const users = ja.filter((e) => excess.has(e.fontWeight));
    return [
      {
        element: users[0],
        message: `Japanese text uses more than ${ctx.thresholds.jaMaxWeights} distinct font weights.`,
        observed: [...order].sort((a, b) => a - b).join(", "),
        expected: `<= ${ctx.thresholds.jaMaxWeights} weights`,
        affected: users.length,
        samples: users.slice(0, 3).map((e) => e.selector),
      },
    ];
  },
};
