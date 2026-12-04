---
id: "single-primary-action-per-region"
title: "Limit each decision region to one primary action button"
title_ja: "1つの操作領域におけるプライマリアクションボタンは原則1つに制限する"
category: "hierarchy-and-layout"
severity: "should"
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
summary_en: "Restrict each toolbar, form footer, or dialog to at most one visually dominant primary CTA, demoting secondary and destructive actions."
summary_ja: "フォームフッターやモーダル、ツールバー等の操作領域では強調ボタンを最大1つに絞り、補助操作や削除操作は明確に階層を下げて誤操作を防ぎます。"
keywords_ja:
  - "プライマリボタン"
  - "アクション階層"
  - "誤操作防止"
  - "CTA設計"
sources:
  - title: "ISO 9241-110:2020 Ergonomics of human-system interaction — Part 110: Interaction principles"
    type: "normative-standard"
  - title: "Digital Agency Design System (DADS)"
    type: "government-guideline"
    url: "https://design.digital.go.jp/dads/"
---

# Limit each decision region to one primary action button

## Rule

Present at most one high-emphasis primary action button within any discrete decision region—such as a page header, card footer, form step, toolbar, or modal dialog. Render secondary actions (cancel, save draft, export) as outlined or ghost buttons, and visually differentiate destructive actions so users immediately identify the intended forward path.

## Do / Don't

- **Do:** Pair one solid primary CTA (`Submit` / `送信する`) with lower-emphasis secondary controls (`Back` / `戻る`, `Save draft` / `下書き保存`).
- **Do:** Keep button labels concise and action-oriented so primary controls never wrap across multiple lines.
- **Don't:** Place two or more solid primary-colored buttons side by side in the same footer or toolbar.
- **Don't:** Style a destructive action (`Delete` / `削除する`) as the default primary button inside a confirmation dialog.

## Exceptions & CJK Notes

Genuinely equal peer choices—such as a segmented view switcher or a split-workflow chooser (`Import CSV` vs. `Create manually`)—may share equal medium emphasis when neither is preferred. In Japanese interfaces, concise verb phrases (`確定する`, `次へ進む`, `一時保存`) prevent bloated button widths while clearly separating primary completion from secondary navigation. Verify that Digital Agency Design System (DADS) pattern references reflect your product's task flow rather than assuming default visual styling alone ensures task clarity.

## Verification Check

Review every page header, modal footer, and form step during UI inspection and confirm no single action group contains competing high-emphasis primary buttons.
