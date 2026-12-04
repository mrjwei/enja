---
id: "token-only-color-declarations"
title: "Reference semantic color tokens only and ban raw hex or RGB literals in components"
title_ja: "コンポーネント実装での生16進数・RGB直書きを禁止し、セマンティックトークンを参照する"
category: "color-and-contrast"
severity: "must"
surface_scope: "both"
check_type: "automated-css"
ui_archetypes:
  - "data-intensive-console"
  - "complex-form-workflow"
  - "consumer-mobile-first"
  - "editorial-content"
  - "marketing-brand-system"
  - "ai-native-workspace"
scripts:
  - "latin"
  - "cjk-ja"
  - "cjk-zh"
  - "multilingual-rtl"
cjk_override: false
automation:
  tool: "stylelint"
  rule_id: "color-no-hex"
summary_en: "Disallow raw hex, RGB, and HSL literals outside central W3C DTCG token definitions; reference semantic surface, text, and border tokens everywhere."
summary_ja: "トークン定義ファイル以外での生の16進数カラーやRGB値の直書きを禁止し、W3C DTCG準拠のセマンティックトークン経由で配色を一元管理します。"
keywords_ja:
  - "デザイントークン"
  - "W3C DTCG"
  - "セマンティックカラー"
  - "Stylelint"
sources:
  - title: "W3C Design Tokens Community Group Specification 2025.10"
    type: "community-spec"
    url: "https://www.designtokens.org/tr/2025.10/"
  - title: "Digital Agency Design System (DADS)"
    type: "government-guideline"
    url: "https://design.digital.go.jp/dads/"
---

# Reference semantic color tokens only and ban raw hex or RGB literals in components

## Rule

Ban hardcoded hex (`#...`), `rgb()`, `rgba()`, and `hsl()` literals inside component stylesheets, utility overrides, and UI templates. Define primitive and semantic color tokens centrally using W3C Design Tokens Community Group (DTCG) 2025.10 structure, and reference semantic custom properties (`--color-surface-default`, `--color-text-primary`, `--color-border-focus`) across all components.

## Do / Don't

- **Do:** Separate primitive palette tokens (`color.neutral.900`) from semantic intent tokens (`color.text.primary`, `color.status.danger-bg`) so contrast and theme updates propagate safely.
- **Do:** Enforce `color-no-hex` and `function-disallowed-list` in Stylelint across component CSS while exempting only the generated token definition file.
- **Don't:** Scatter ad-hoc hex values like `#666`, `#f5f5f5`, or `rgba(0, 0, 0, 0.4)` inside individual component styles.
- **Don't:** Bind semantic UI slots directly to brand marketing gradients that bypass contrast verification.

## Exceptions & CJK Notes

Central token definitions (`tokens.dtcg.json` and generated CSS custom-property files) and external brand/partner logotype SVGs are the sole exemptions. Tokenized semantic surfaces also simplify bilingual EN↔JA calibration: adjusting neutral surface lightness or lowering background chromaticity for `:lang(ja)` consoles requires editing one semantic surface token rather than hunting down dozens of hardcoded hex values. Note W3C DTCG 2025.10 is a community specification rather than a W3C Standards Track recommendation.

## Verification Check

Run Stylelint (`color-no-hex`) across component CSS/SCSS files excluding token definition outputs and confirm zero raw color literal violations remain.
