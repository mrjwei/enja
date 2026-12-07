import type { Rule } from "./index.js";
import {
  jaBodyLeadingTooTight,
  jaFauxItalic,
  jaHeadingLeadingTooTight,
  jaHeadingNegativeTracking,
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
