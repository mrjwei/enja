---
id: "cjk-two-weight-ceiling-and-no-faux-italic"
title: "Cap CJK font weights at 400/700, ban faux italic, and provide cross-OS fallback stacks"
title_ja: "和文フォントウェイトは400/700の2種に制限し、擬似イタリック禁止とOS別フォールバックを設定する"
category: "typography-and-cjk"
severity: "must"
surface_scope: "both"
check_type: "automated-css"
ui_archetypes:
  - "data-intensive-console"
  - "complex-form-workflow"
  - "editorial-content"
  - "consumer-mobile-first"
  - "marketing-brand-system"
scripts:
  - "cjk-ja"
  - "cjk-zh"
cjk_override: true
automation:
  tool: "stylelint"
  rule_id: "declaration-property-value-disallowed-list"
summary_en: "Restrict CJK webfonts to Regular (400) and Bold (700), forbid italic/oblique styling on CJK glyphs, and declare cross-OS Japanese gothic stacks."
summary_ja: "日本語Webフォントは400/700の2ウェイトに抑え、漢字の擬似斜体を禁止し、macOS/Windows/Android共通のゴシック体フォールバックを定義します。"
keywords_ja:
  - "フォントウェイト"
  - "擬似イタリック禁止"
  - "フォントスタック"
  - "和文Webフォント"
sources:
  - title: "Local Empirical EN↔JA CSS Token Priors (locales/en-ja-token-priors.json)"
    type: "empirical-priors"
  - title: "W3C Requirements for Japanese Text Layout (JLREQ)"
    type: "w3c-note-or-guide"
    url: "https://www.w3.org/TR/jlreq/?lang=en"
---

# Cap CJK font weights at 400/700, ban faux italic, and provide cross-OS fallback stacks

## Rule

Limit CJK font loading to two weights—`400` (Regular) and `700` (Bold)—paired with complete cross-OS Japanese gothic fallback stacks and subsetted/system font delivery. Never apply `font-style: italic` or `oblique` to `:lang(ja)` or CJK text; style `<em>` and `<cite>` explicitly with weight, color contrast, or corner brackets (`「」`).

## Do / Don't

- **Do:** Pair a Latin font with system/subsetted Japanese gothic fallbacks (`"Inter", "Hiragino Kaku Gothic ProN", "Hiragino Sans", "BIZ UDPGothic", "Noto Sans JP", "Yu Gothic UI", sans-serif`).
- **Do:** Reset `:lang(ja) :is(em, i, cite)` to `font-style: normal; font-weight: 700;` or use `「鉤括弧」` for quoted emphasis.
- **Don't:** Load `300`, `500`, `600`, and `800` CJK weights—multi-megabyte Japanese font files stall first paint and mid-weights blur complex kanji strokes on standard DPI displays.
- **Don't:** Allow browser-synthesized faux slanting on kanji or kana glyphs.

## Exceptions & CJK Notes

Empirical data in `locales/en-ja-token-priors.json` (`scope: "public-web-css"`, `n = 758`) confirms Japanese interfaces reduce `n_weights` from a median of `3` (EN) to `2` (JA, `d = -0.572`) and rely heavily on CDN/subsetted or system gothic fonts (`88.1%` JA vs. `9.8%` EN). Editorial serif (`Mincho`) publications (`Cluster 3`) are an intentional exception for display typography when dynamically subsetted to two weights, yet still require `font-style: normal` because Japanese typography lacks true italic glyph forms.

## Verification Check

Run Stylelint to flag `font-style: italic` or `oblique` inside `:lang(ja)` rules, inspect font-family declarations for cross-OS Japanese fallbacks, and verify network payloads load at most two CJK font weights.
