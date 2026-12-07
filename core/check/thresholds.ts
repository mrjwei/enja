/** Rule thresholds derived from locales/en-ja-token-priors.json (never literals in rules). */

export interface PriorsForChecks {
  tier1_invariant_shifts: {
    head_lh: { en_ci: { mid: number }; jp_ci: { mid: number } };
    blh_ge16_and_body_lh: { body_lh_en_ci: { mid: number }; body_lh_jp_ci: { mid: number } };
    n_weights: { jp_median: number };
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export interface Thresholds {
  /** Minimum JA heading line-height ratio (the empirical JA median). */
  jaHeadingLineHeightMin: number;
  /** Minimum JA body line-height ratio. */
  jaBodyLineHeightMin: number;
  /** Below this JA heading line-height ratio collisions are likely (median minus one tolerance step). */
  jaHeadingLineHeightFloor: number;
  /** Below this JA prose line-height ratio the text reads as cramped (JA body median). */
  jaBodyLineHeightFloor: number;
  /** Maximum JA measure in em (1em is one full-width character). */
  jaMeasureMaxEm: number;
  /** Maximum distinct font weights on JA text. */
  jaMaxWeights: number;
  /** Allowed relative drift between paired EN and JA values. */
  parityTolerance: number;
}

/** readable-measure-and-body-line-height caps JA prose at 40em; allow a 5em tolerance before flagging. */
const JA_MEASURE_MAX_EM = 45;
const LH_TOLERANCE = 0.1;
const round = (n: number) => Math.round(n * 100) / 100;

export function thresholdsFromPriors(priors: PriorsForChecks): Thresholds {
  const t1 = priors.tier1_invariant_shifts;
  return {
    jaHeadingLineHeightMin: t1.head_lh.jp_ci.mid,
    jaBodyLineHeightMin: t1.blh_ge16_and_body_lh.body_lh_jp_ci.mid,
    jaHeadingLineHeightFloor: round(t1.head_lh.jp_ci.mid - LH_TOLERANCE),
    jaBodyLineHeightFloor: t1.blh_ge16_and_body_lh.body_lh_jp_ci.mid,
    jaMeasureMaxEm: JA_MEASURE_MAX_EM,
    jaMaxWeights: t1.n_weights.jp_median,
    parityTolerance: 0.05,
  };
}
