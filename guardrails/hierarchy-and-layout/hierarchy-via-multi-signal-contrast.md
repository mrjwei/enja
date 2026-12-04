---
id: "hierarchy-via-multi-signal-contrast"
title: "Establish visual hierarchy using contrast, weight, and spacing rather than size alone"
title_ja: "文字サイズだけでなくコントラスト・ウェイト・余白を組み合わせて視覚階層を構築する"
category: "hierarchy-and-layout"
severity: "should"
surface_scope: "both"
check_type: "visual-review"
ui_archetypes:
  - "data-intensive-console"
  - "complex-form-workflow"
  - "editorial-content"
  - "marketing-brand-system"
  - "ai-native-workspace"
scripts:
  - "latin"
  - "cjk-ja"
  - "cjk-zh"
cjk_override: true
automation:
  tool: "manual"
summary_en: "Combine weight, text contrast tiers, surface separation, and spacing to signal hierarchy rather than scaling font size alone, especially under compressed JA scales."
summary_ja: "見出しの拡大だけに頼らず、文字ウェイト・コントラスト階層・サーフェス差・余白を組み合わせて情報の優先度を示し、日本語UIでの過度なジャンプ率を抑えます。"
keywords_ja:
  - "視覚階層"
  - "ジャンプ率"
  - "コントラスト階層"
  - "情報設計"
sources:
  - title: "ISO 9241-110:2020 Ergonomics of human-system interaction — Part 110: Interaction principles"
    type: "normative-standard"
  - title: "Local Empirical EN↔JA CSS Token Priors (locales/en-ja-token-priors.json)"
    type: "empirical-priors"
  - title: "W3C WCAG 2.2 / ISO/IEC 40500:2025"
    type: "normative-standard"
    url: "https://www.w3.org/TR/WCAG22/"
---

# Establish visual hierarchy using contrast, weight, and spacing rather than size alone

## Rule

Signal content priority through coordinated combinations of font weight, foreground contrast tiers (primary vs. muted metadata), background surface differentiation, and spatial separation rather than relying solely on oversized heading jumps. Every hierarchy tier must remain readable while clearly distinguishing primary headings, section labels, body copy, and secondary metadata.

## Do / Don't

- **Do:** Pair a modest type scale step (`1.25x–2.0x` inside apps) with bold (`700`) weight, high-contrast primary ink, and clear top margin before sections, while rendering timestamps or helper metadata in a slightly softer accessible ink tier.
- **Do:** Maintain at least `4.5:1` contrast on secondary text tiers so muted labels never fail readability.
- **Don't:** Inflate headings to `48px+` inside functional dashboards to compensate for weak spacing or uniform flat text styling.
- **Don't:** Stack three or more similar font sizes with identical weight and color in the same panel.

## Exceptions & CJK Notes

Empirical measurements in `locales/en-ja-token-priors.json` (`scope: "public-web-css"`, `n = 758`) show Japanese interfaces compress `scale_ratio` from `3.0x–4.0x` (EN) down to `2.0x–2.5x` (JA) and reduce `head_max_px` from `48–64px` to `32–38px`. Because full-width kanji look optically denser than lowercase Latin at identical pixel sizes and CJK fonts are capped at two weights (`400` and `700`), size-only hierarchy breaks down quickly on `:lang(ja)` views. Use clean neutral surface separation and crisp vertical rhythm to compensate for smaller scale steps.

## Verification Check

Inspect key screens at `100%` zoom in both English and Japanese with color-desaturation or grayscale mode enabled; confirm section headings, primary values, and secondary metadata remain immediately distinguishable without oversized display headings.
