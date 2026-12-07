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
  /** Maximum distinct font weights on JA text. */
  jaMaxWeights: number;
  /** Allowed relative drift between paired EN and JA values. */
  parityTolerance: number;
}

export function thresholdsFromPriors(priors: PriorsForChecks): Thresholds {
  const t1 = priors.tier1_invariant_shifts;
  return {
    jaHeadingLineHeightMin: t1.head_lh.jp_ci.mid,
    jaBodyLineHeightMin: t1.blh_ge16_and_body_lh.body_lh_jp_ci.mid,
    jaMaxWeights: t1.n_weights.jp_median,
    parityTolerance: 0.05,
  };
}
