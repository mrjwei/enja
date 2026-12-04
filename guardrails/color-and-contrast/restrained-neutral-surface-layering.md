---
id: "restrained-neutral-surface-layering"
title: "Use restrained low-chroma neutral surfaces so dense UI and kanji strokes breathe"
title_ja: "低彩度のニュートラル背景階層を保ち、高密度UIや漢字の視認性を確保する"
category: "color-and-contrast"
severity: "should"
surface_scope: "both"
check_type: "visual-review"
ui_archetypes:
  - "data-intensive-console"
  - "complex-form-workflow"
  - "editorial-content"
  - "ai-native-workspace"
scripts:
  - "cjk-ja"
  - "latin"
  - "cjk-zh"
cjk_override: true
automation:
  tool: "manual"
summary_en: "Build functional interfaces on 2-3 low-chroma neutral surface layers and reserve saturated hues for accents and status, matching lower JA chromaticity priors."
summary_ja: "業務UIや情報画面の背景は2〜3段階の低彩度ニュートラル色を基調とし、高彩度カラーは主要アクションや警告に限定して日本語の視認性を保ちます。"
keywords_ja:
  - "ニュートラル配色"
  - "低彩度"
  - "背景サーフェス"
  - "視覚的ノイズ抑制"
sources:
  - title: "Local Empirical EN↔JA CSS Token Priors (locales/en-ja-token-priors.json)"
    type: "empirical-priors"
  - title: "W3C Design Tokens Community Group Specification 2025.10"
    type: "community-spec"
    url: "https://www.designtokens.org/tr/2025.10/"
  - title: "ISO 9241-110:2020 Ergonomics of human-system interaction — Part 110: Interaction principles"
    type: "normative-standard"
---

# Use restrained low-chroma neutral surfaces so dense UI and kanji strokes breathe

## Rule

Anchor functional layouts on two to three subtle, low-chroma neutral surface steps (canvas, elevated panel, subtle hover/header tint) and reserve high-chroma brand or semantic hues strictly for primary actions, active selections, badges, and status alerts. Keep light neutral defaults for enterprise, civic, and healthcare tools unless dark mode is explicitly user-selected.

## Do / Don't

- **Do:** Pair crisp off-white or pale warm/cool gray canvases (`#f7f5f5`–`#f8fafc` range in token definitions) with clean white (`#ffffff`) form cards and high-contrast ink.
- **Do:** Keep saturated brand hues below `~10–15%` of total viewport area inside operational consoles.
- **Don't:** Flood table headers, sidebars, and summary cards simultaneously with saturated brand fills that compete with status alerts.
- **Don't:** Assume Japanese users prefer dark mode by default across business applications.

## Exceptions & CJK Notes

In `locales/en-ja-token-priors.json` (`scope: "public-web-css"`, `n = 758`), Japanese sites exhibit lower `chromatic_share` (`0.298` vs. `0.388` EN, `d = -0.532`) and lower `mean_chroma` (`0.188` vs. `0.242` EN, `d = -0.503`). Dense multi-stroke kanji require clean neutral whitespace to stay legible. Furthermore, the Tier-2 `dark` tendency (`21.4%` matched JP vs. `7.4%` EN) reverses in the same-pipeline control (`3.9%` JP vs. `6.6%` EN), confirming dark-mode prominence is a creative-showcase artifact rather than a functional preference; light-neutral Cluster 1 palettes remain the safer baseline.

## Verification Check

Inspect primary application screens for background surface restraint: verify no more than 3 neutral surface tiers appear and chromatic fills remain limited to focal controls and semantic states.
