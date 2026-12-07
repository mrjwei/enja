import type { EmpiricalSector, LayerOverride, LocaleLayer, SurfaceScope } from "../model/locale-layer.js";

/** Subset of a sector entry in locales/en-ja-token-priors.json that calibration reads. */
export interface SectorPriors {
  en_head_lh: number;
  jp_head_lh: number;
  en_body_lh: number;
  jp_body_lh: number;
  en_scale: number;
  jp_scale: number;
}

export interface CalibrationPriors<S extends SectorPriors = SectorPriors> {
  sector_medians: Record<string, S>;
}

export interface CalibrationInput {
  surface_scope: SurfaceScope;
  empirical_sector: EmpiricalSector;
}

/** Cross-OS Japanese gothic fallback stack paired with Latin UI metrics. */
export const JA_FONT_STACK: readonly string[] = [
  "Inter",
  "Hiragino Kaku Gothic ProN",
  "Hiragino Sans",
  "BIZ UDPGothic",
  "Noto Sans JP",
  "Yu Gothic UI",
  "sans-serif",
];

export const LATIN_FONT_STACK: readonly string[] = [
  "Inter",
  "system-ui",
  "-apple-system",
  "BlinkMacSystemFont",
  "sans-serif",
];

export function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

export function computeCalibratedMetrics<S extends SectorPriors>(
  input: CalibrationInput,
  priors: CalibrationPriors<S>
) {
  const sector = priors.sector_medians[input.empirical_sector];
  if (!sector) {
    throw new Error(`Missing empirical sector "${input.empirical_sector}" in priors.`);
  }
  const marketing = input.surface_scope === "marketing";

  const jaHeadLh = round3(Math.max(1.35, Math.min(1.5, sector.jp_head_lh)));
  const jaBodyProseLh = round3(Math.max(1.6, sector.jp_body_lh));
  const jaBodyDenseLh = 1.5;
  const enHeadLh = round3(Math.max(1.15, Math.min(1.25, sector.en_head_lh)));
  const enBodyLh = round3(Math.max(1.5, sector.en_body_lh));

  const jaScaleRatio = marketing ? round3(Math.max(2.0, Math.min(2.5, sector.jp_scale))) : 1.75;
  const enScaleRatio = marketing ? round3(Math.max(2.5, Math.min(3.5, sector.en_scale))) : 2.0;

  const jaMaxDisplayPx = marketing ? 36 : 28;
  const enMaxDisplayPx = marketing ? 48 : 32;

  return {
    sector,
    jaHeadLh,
    jaBodyProseLh,
    jaBodyDenseLh,
    enHeadLh,
    enBodyLh,
    jaScaleRatio,
    enScaleRatio,
    jaMaxDisplayPx,
    enMaxDisplayPx,
  };
}

/**
 * Calibrate an EN-based system for Japanese. Returns the overrides the `ja`
 * mode applies on top of the base system. Control radius is deliberately not
 * overridden: it stays whatever the base system says.
 */
export function calibrateEnToJa(input: CalibrationInput, priors: CalibrationPriors): LocaleLayer {
  const m = computeCalibratedMetrics(input, priors);
  const px = (value: number) => ({ value, unit: "px" as const });
  const overrides: LayerOverride[] = [
    {
      path: "font.size.heading",
      base_value: px(m.enMaxDisplayPx),
      target_value: px(m.jaMaxDisplayPx),
      class: "script-dependent",
      evidence: { source: "priors", key: "tier1_invariant_shifts.head_max_px" },
    },
    {
      path: "font.lineHeight.heading",
      base_value: m.enHeadLh,
      target_value: m.jaHeadLh,
      class: "script-dependent",
      evidence: { source: "priors", key: `sector_medians.${input.empirical_sector}.jp_head_lh` },
    },
    {
      path: "font.lineHeight.body",
      base_value: m.enBodyLh,
      target_value: m.jaBodyProseLh,
      class: "script-dependent",
      evidence: { source: "priors", key: `sector_medians.${input.empirical_sector}.jp_body_lh` },
    },
    {
      path: "font.letterSpacing.heading",
      base_value: { value: -0.02, unit: "rem" },
      target_value: { value: 0, unit: "rem" },
      class: "script-dependent",
      evidence: { source: "guardrail", key: "cjk-heading-leading-and-zero-negative-tracking" },
    },
    {
      path: "font.scaleRatio",
      base_value: m.enScaleRatio,
      target_value: m.jaScaleRatio,
      class: "script-dependent",
      evidence: { source: "priors", key: `sector_medians.${input.empirical_sector}.jp_scale` },
    },
  ];
  return {
    base_locale: "en",
    target_locale: "ja",
    surface_scope: input.surface_scope,
    sector: input.empirical_sector,
    overrides,
  };
}
