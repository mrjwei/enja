---
id: "readable-measure-and-body-line-height"
title: "Maintain readable line measure and calibrated body line-height across EN and JA prose"
title_ja: "英語・日本語それぞれの本文行長と実証データに基づく適切な行間を維持する"
category: "typography-and-cjk"
severity: "must"
surface_scope: "both"
check_type: "automated-css"
ui_archetypes:
  - "editorial-content"
  - "complex-form-workflow"
  - "data-intensive-console"
  - "consumer-mobile-first"
  - "marketing-brand-system"
scripts:
  - "latin"
  - "cjk-ja"
  - "cjk-zh"
cjk_override: true
automation:
  tool: "stylelint"
  rule_id: "enja/body-line-height"
  wcag_sc:
    - "1.4.8"
    - "1.4.12"
summary_en: "Set English body prose to 1.5-1.6 line-height (55-75ch) and raise :lang(ja) prose to 1.65-1.80 (30-40em), reserving 1.45-1.50 for dense data tables."
summary_ja: "英語本文は行間1.5–1.6（55–75ch）、日本語本文は行間1.65–1.80（30–40em）を確保し、高密度テーブルのみ1.45–1.50を許容します。"
keywords_ja:
  - "行間"
  - "行長"
  - "日本語組版"
  - "可読性"
sources:
  - title: "W3C WCAG 2.2 / ISO/IEC 40500:2025"
    type: "normative-standard"
    url: "https://www.w3.org/TR/WCAG22/"
  - title: "W3C Requirements for Japanese Text Layout (JLREQ)"
    type: "w3c-note-or-guide"
    url: "https://www.w3.org/TR/jlreq/?lang=en"
  - title: "Local Empirical EN↔JA CSS Token Priors (locales/en-ja-token-priors.json)"
    type: "empirical-priors"
---

# Maintain readable line measure and calibrated body line-height across EN and JA prose

## Rule

Constrain paragraph measure (`max-width`) and assign language-aware unitless `line-height` tokens to all body prose. Keep Latin prose between `1.5` and `1.6` line-height across `55–75ch`, and raise `:lang(ja)` prose to `1.65–1.80` across `30–40em` (~35–40 full-width characters), while ensuring layouts remain resilient under WCAG 2.2 SC 1.4.12 text-spacing overrides.

## Do / Don't

- **Do:** Define separate tokens (`--lh-body-prose: 1.7` for `:lang(ja)` vs. `1.5` for `:lang(en)`) and cap prose containers with `max-inline-size` in `ch` or `em`.
- **Do:** Test paragraphs with user-overridden `line-height: 1.5` and `letter-spacing: 0.12em` (WCAG 2.2 SC 1.4.12) to guarantee zero clipped lines.
- **Don't:** Let prose span full `1200px+` wide viewports or lock containers with fixed pixel heights.
- **Don't:** Leave `:lang(ja)` multi-line explanations at `1.35–1.45` leading where dense kanji lines merge vertically.

## Exceptions & CJK Notes

In `locales/en-ja-token-priors.json` (`scope: "public-web-css"`, `n = 758`), `55.9%` of Japanese sites use `body_lh >= 1.60` versus `39.3%` in English (`health` median `1.80`, `media` `1.71`, `tech` `1.70`). Dense financial ledgers, B2B data grids, and single-line controls are explicit exceptions: `finance` sector data tables converge on `1.45–1.50` line-height in both languages so multi-row comparison stays scannable without excessive vertical scrolling.

## Verification Check

Run Stylelint against stylesheet tokens to verify `:lang(ja)` body prose rules declare `line-height >= 1.60` and inspect rendered prose blocks at desktop widths to confirm comfortable line measure.
