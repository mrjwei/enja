---
id: "proximity-spacing-scale-and-surface-density"
title: "Use a 4px/8px proximity spacing scale and separate web-app density from marketing scales"
title_ja: "4px/8px基準の近接スペーシングを適用し、業務アプリとマーケティングWebの密度を分離する"
category: "hierarchy-and-layout"
severity: "should"
surface_scope: "both"
check_type: "visual-review"
ui_archetypes:
  - "data-intensive-console"
  - "complex-form-workflow"
  - "consumer-mobile-first"
  - "editorial-content"
  - "marketing-brand-system"
scripts:
  - "latin"
  - "cjk-ja"
cjk_override: true
automation:
  tool: "manual"
summary_en: "Apply a 4px/8px spatial scale that groups related elements tightly and keeps compact web-app console density separate from public marketing CSS scales."
summary_ja: "4px/8px単位のスペーシングで関連要素の近接関係を明示し、公開Web向けの余白・角丸スケールを認証後の業務アプリへそのまま持ち込まないようにします。"
keywords_ja:
  - "スペーシング"
  - "情報密度"
  - "近接の原則"
  - "業務コンソール"
sources:
  - title: "ISO 9241-110:2020 Ergonomics of human-system interaction — Part 110: Interaction principles"
    type: "normative-standard"
  - title: "Local Empirical EN↔JA CSS Token Priors (locales/en-ja-token-priors.json)"
    type: "empirical-priors"
  - title: "W3C Design Tokens Community Group Specification 2025.10"
    type: "community-spec"
    url: "https://www.designtokens.org/tr/2025.10/"
---

# Use a 4px/8px proximity spacing scale and separate web-app density from marketing scales

## Rule

Derive all padding, margins, and layout gaps from a tokenized `4px`/`8px` spacing progression so intra-group spacing is noticeably tighter than inter-group spacing. Enforce strict separation between `web-app` functional density and `marketing` editorial cadence instead of sharing one global spacing and radius scale across both surfaces.

## Do / Don't

- **Do:** Keep form label-to-input gaps tight (`4–8px`), related control groups compact (`8–12px`), and distinct sections separated (`16–24px` in consoles; `32–64px` on marketing sections).
- **Do:** Target Cluster 1 (`convergent-functional`) proportions inside bilingual apps (`1.43x–2.0x` scale ratio, `4–8px` control radius).
- **Don't:** Import Cluster 8 (`en-dominant-trap`) public-web hero spacing, `48–64px` display headers, or `38px+` pill radii into data tables and toolbars.
- **Don't:** Use arbitrary one-off pixel values outside the defined spacing token scale.

## Exceptions & CJK Notes

Token priors in `locales/en-ja-token-priors.json` (`scope: "public-web-css"`, `n = 758`) capture public marketing and documentation CSS snapshots rather than authenticated enterprise workflows. Applying marketing-scale spacing or pill-heavy Cluster 8 button radii (`38.1px` mean) to `:lang(ja)` consoles reduces visible table rows and causes cramped button wrapping. Use `4px` median control radii (`0–2px` sharp or `4–8px` subtle) for Japanese B2B and civic tools while keeping `>= 16px` breathing room between unrelated form blocks.

## Verification Check

Audit component spacing tokens against the `4px`/`8px` scale and verify that authenticated `web-app` views do not inherit public-web hero spacing or oversized pill radii.
