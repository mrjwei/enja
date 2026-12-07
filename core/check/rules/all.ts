import type { PairRule, Rule } from "./index.js";
import { localeParityDrift, textExpansionOverflow } from "./paired.js";
import {
  jaBodyLeadingTooTight,
  jaFauxItalic,
  jaHeadingLeadingTooTight,
  jaHeadingNegativeTracking,
  jaNegativeTracking,
  jaTooManyWeights,
} from "./ja-typography-a.js";
import {
  jaBreakAll,
  jaLatinOnlyFontStack,
  jaMeasureTooLong,
  jaMissingStrictLineBreak,
  jaPaltOnProse,
  tabularNumsMissing,
} from "./ja-typography-b.js";

/** Every shipped rule. Later phases append their rule files here. */
export const ALL_RULES: Rule[] = [
  jaHeadingNegativeTracking,
  jaNegativeTracking,
  jaHeadingLeadingTooTight,
  jaBodyLeadingTooTight,
  jaFauxItalic,
  jaTooManyWeights,
  jaBreakAll,
  jaMissingStrictLineBreak,
  jaPaltOnProse,
  jaLatinOnlyFontStack,
  jaMeasureTooLong,
  tabularNumsMissing,
];

export const ALL_PAIR_RULES: PairRule[] = [localeParityDrift, textExpansionOverflow];
