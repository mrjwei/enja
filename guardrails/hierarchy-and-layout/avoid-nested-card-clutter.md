---
id: "avoid-nested-card-clutter"
title: "Avoid nesting bordered or shadowed cards inside other cards"
title_ja: "枠線や影付きカードの中にさらにカードを入れ子にする構造を避ける"
category: "hierarchy-and-layout"
severity: "avoid"
surface_scope: "web-app"
check_type: "visual-review"
ui_archetypes:
  - "data-intensive-console"
  - "complex-form-workflow"
  - "ai-native-workspace"
  - "consumer-mobile-first"
scripts:
  - "latin"
  - "cjk-ja"
  - "cjk-zh"
  - "multilingual-rtl"
cjk_override: false
automation:
  tool: "manual"
summary_en: "Limit framed containers to one level of nesting; use whitespace, hairline dividers, or subtle tonal shifts for internal grouping instead of nested cards."
summary_ja: "枠線やシャドウを持つコンテナの入れ子を1階層までに抑え、内部のグルーピングには余白・区切り線・淡い背景色を用いて視認性と横幅を確保します。"
keywords_ja:
  - "カードUI"
  - "入れ子禁止"
  - "情報整理"
  - "コンテナ階層"
sources:
  - title: "ISO 9241-110:2020 Ergonomics of human-system interaction — Part 110: Interaction principles"
    type: "normative-standard"
  - title: "Digital Agency Design System (DADS)"
    type: "government-guideline"
    url: "https://design.digital.go.jp/dads/"
---

# Avoid nesting bordered or shadowed cards inside other cards

## Rule

Keep bordered or elevated container framing to a maximum depth of one level per content panel. When a card or drawer contains multiple sub-sections, separate them using vertical spacing, `1px` hairline dividers, or subtle background surface tints instead of wrapping inner blocks in additional bordered or shadowed cards.

## Do / Don't

- **Do:** Use clean spacing (`16–24px`) and subtle dividers inside a parent panel to structure summary metrics, form groups, or detail lists.
- **Do:** Reserve card borders and shadows for genuinely independent peer items in a grid or selectable list.
- **Don't:** Wrap an inner list, status box, or form section inside a card that itself sits inside another bordered card on a tinted page background.
- **Don't:** Stack multiple drop-shadow elevations that create visual noise and shrink usable line width.

## Exceptions & CJK Notes

An embedded callout banner (such as an inline validation alert or destructive warning box) may sit inside a parent form card when semantic separation is required, provided it uses a flat tonal fill rather than heavy outer framing. Avoiding nested cards is especially important on `375px` mobile viewports and Japanese multi-column forms: repeated `16px` horizontal padding inside nested boxes severely narrows line measure, forcing awkward line breaks across full-width kanji labels and compound nouns.

## Verification Check

Inspect major dashboard, settings, and detail pages at desktop (`1280px`) and mobile (`375px`) widths and verify no bordered or shadowed card contains another bordered or shadowed card.
