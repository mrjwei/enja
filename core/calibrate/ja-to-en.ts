import type { LayerOverride, LocaleLayer } from "../model/locale-layer.js";
import {
  computeCalibratedMetrics,
  round3,
  type CalibrationInput,
  type CalibrationPriors,
  type SectorPriors,
} from "./en-to-ja.js";

/**
 * JA-only requirements an EN layer may relax. They are product requirements,
 * not tokens, so they are listed here instead of in the layer's overrides.
 */
export const JA_ONLY_REQUIREMENTS_RELAXED_FOR_EN = [
  "furigana",
  "seven-digit-postal-autofill",
  "wareki-seireki-dates",
] as const;

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

/**
 * Reverse calibration for JA-first projects (SKILL.md section 3, "Reverse
 * Adaptation"): returns the overrides an `en` mode applies on top of a JA base.
 * Medium/semibold weights come back, display leading tightens to 1.15-1.25 and
 * prose leading to 1.50-1.60.
 */
export function calibrateJaToEn<S extends SectorPriors>(
  input: CalibrationInput,
  priors: CalibrationPriors<S>
): LocaleLayer {
  const m = computeCalibratedMetrics(input, priors);
  const enHeadLh = round3(clamp(m.sector.en_head_lh, 1.15, 1.25));
  const enBodyLh = round3(clamp(m.sector.en_body_lh, 1.5, 1.6));

  const overrides: LayerOverride[] = [
    {
      path: "font.weight.heading",
      base_value: 700,
      target_value: 600,
      class: "script-dependent",
      evidence: { source: "guardrail", key: "cjk-two-weight-ceiling-and-no-faux-italic" },
    },
    {
      path: "font.weight.control",
      base_value: 400,
      target_value: 500,
      class: "script-dependent",
      evidence: { source: "guardrail", key: "cjk-two-weight-ceiling-and-no-faux-italic" },
    },
    {
      path: "font.lineHeight.heading",
      base_value: m.jaHeadLh,
      target_value: enHeadLh,
      class: "script-dependent",
      evidence: { source: "priors", key: `sector_medians.${input.empirical_sector}.en_head_lh` },
    },
    {
      path: "font.lineHeight.body",
      base_value: m.jaBodyProseLh,
      target_value: enBodyLh,
      class: "script-dependent",
      evidence: { source: "priors", key: `sector_medians.${input.empirical_sector}.en_body_lh` },
    },
  ];

  return {
    base_locale: "ja",
    target_locale: "en",
    surface_scope: input.surface_scope,
    sector: input.empirical_sector,
    overrides,
  };
}
