---
id: "cjk-heading-leading-and-zero-negative-tracking"
title: "Raise :lang(ja) heading line-height to ~1.40 and forbid negative letter-spacing"
title_ja: "日本語見出しの行間を約1.40へ引き上げ、ネガティブなletter-spacingを禁止する"
category: "typography-and-cjk"
severity: "must"
surface_scope: "both"
check_type: "automated-css"
ui_archetypes:
  - "marketing-brand-system"
  - "editorial-content"
  - "data-intensive-console"
  - "complex-form-workflow"
  - "consumer-mobile-first"
scripts:
  - "cjk-ja"
  - "cjk-zh"
  - "latin"
cjk_override: true
automation:
  tool: "stylelint"
  rule_id: "declaration-property-value-disallowed-list"
summary_en: "Increase :lang(ja) heading line-height from Latin ~1.20 to 1.35-1.45 and strip all negative letter-spacing on CJK headings."
summary_ja: "日本語見出しでは欧文基準の行間1.20を1.35–1.45へ広げ、漢字同士が衝突するネガティブな字間（マイナスtracking）を全面禁止します。"
keywords_ja:
  - "見出し行間"
  - "字間"
  - "ネガティブトラッキング禁止"
  - "和文見出し"
sources:
  - title: "Local Empirical EN↔JA CSS Token Priors (locales/en-ja-token-priors.json)"
    type: "empirical-priors"
  - title: "W3C Requirements for Japanese Text Layout (JLREQ)"
    type: "w3c-note-or-guide"
    url: "https://www.w3.org/TR/jlreq/?lang=en"
  - title: "Digital Agency Design System (DADS)"
    type: "government-guideline"
    url: "https://design.digital.go.jp/dads/"
---

# Raise :lang(ja) heading line-height to ~1.40 and forbid negative letter-spacing

## Rule

Override Latin display defaults whenever rendering `:lang(ja)` or CJK headings: raise heading `line-height` from `1.10–1.20` to `1.35–1.45` (`1.40` empirical median) and prohibit negative `letter-spacing` values on CJK headings. Default `:lang(ja)` heading tracking to `0em` for functional interfaces, or `0.02em–0.05em` for editorial and civic titles.

## Do / Don't

- **Do:** Define `:lang(ja) :is(h1, h2, h3, h4)` with `line-height: 1.4` and `letter-spacing: 0em` (or `+0.02em–0.04em` on airy editorial titles).
- **Do:** Keep negative heading tracking (`-0.01em` to `-0.04em`) strictly scoped to `:lang(en)` or Latin-only display styles.
- **Don't:** Copy Western Cluster 8 hero CSS (`head_lh: 1.12`, `head_ls: -0.014em`) directly onto Japanese titles, which jams complex kanji glyphs together horizontally and vertically.
- **Don't:** Apply heavy positive tracking (`>= 0.06em`) to UI headings containing frequent English product names or numbers.

## Exceptions & CJK Notes

In `locales/en-ja-token-priors.json` (`scope: "public-web-css"`, `n = 758`), `44.2%` of English headings use negative `letter-spacing` compared to only `3.6%` in Japanese (`d = +0.996`), while heading `line-height` jumps from `1.20` (EN) to `1.40` (JA, `d = +1.081`, confirmed identically in `same_pipeline`). Note a critical mixed-script caveat: positive tracking (`+0.02em–0.05em`) eases pure kanji density on editorial/civic headlines, but excessive tracking visually fragments embedded Latin acronyms and numerals.

## Verification Check

Configure Stylelint to reject negative `letter-spacing` declarations inside `:lang(ja)` selectors and verify rendered multi-line Japanese `h1`–`h3` headings maintain `1.35–1.45` line-height without glyph collisions.
