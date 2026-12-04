---
id: "error-prevention-and-safe-defaults"
title: "Prevent user slips with constrained inputs, safe defaults, and pre-commit review summaries"
title_ja: "入力制約・安全な初期値・送信前確認画面によりユーザーの操作ミスを未然に防ぐ"
category: "usability-and-feedback"
severity: "should"
surface_scope: "web-app"
check_type: "interaction-review"
ui_archetypes:
  - "complex-form-workflow"
  - "data-intensive-console"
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
  wcag_sc:
    - "3.3.4"
summary_en: "Prevent avoidable input and workflow errors using constrained pickers, non-destructive defaults, live format previews, and pre-commit review steps."
summary_ja: "日付ピッカーや数値制約、安全なデフォルト値、入力内容のリアルタイム確認表示、送信前の最終確認ステップによって誤入力・誤送信を防止します。"
keywords_ja:
  - "エラー予防"
  - "安全な初期値"
  - "送信前確認"
  - "WCAG3.3.4"
sources:
  - title: "ISO 9241-110:2020 Ergonomics of human-system interaction — Part 110: Interaction principles"
    type: "normative-standard"
  - title: "W3C WCAG 2.2 / ISO/IEC 40500:2025"
    type: "normative-standard"
    url: "https://www.w3.org/TR/WCAG22/"
  - title: "Jakob Nielsen, 10 Usability Heuristics for User Interface Design"
    type: "hci-literature"
    url: "https://www.nngroup.com/articles/ten-usability-heuristics/"
---

# Prevent user slips with constrained inputs, safe defaults, and pre-commit review summaries

## Rule

Design workflows to prevent avoidable errors before validation runs (ISO 9241-110 error tolerance, WCAG 2.2 SC 3.3.4, and Nielsen's usability heuristics). Constrain bounded choices to structured selectors or constrained numeric inputs, keep initial defaults non-destructive and privacy-preserving, and include a clear review-and-edit summary prior to committing financial, medical, legal, or bulk actions.

## Do / Don't

- **Do:** Set sensible mobile `inputmode` attributes (`numeric`, `decimal`, `email`, `tel`), validate date ranges interactively (preventing end dates earlier than start dates), and show live formatted previews for large currency amounts or schedules.
- **Do:** Provide a dedicated confirmation summary screen (`確認画面`) with direct `Edit` links back to specific sections before final submission on multi-step applications.
- **Don't:** Pre-check opt-in marketing boxes, auto-select irreversible billing upgrades, or rely on free-text fields where enumerated options exist.
- **Don't:** Force users to manually calculate totals, tax rates, or cross-field dependencies that the UI can compute live.

## Exceptions & CJK Notes

Single-field quick edits (such as renaming a draft note) should favor instant save + Undo over multi-step review screens. In Japanese financial and civic forms, displaying both `西暦` and `和暦` inline (`2026年（令和8年）`) plus tax-inclusive totals (`税込金額`) and comma-formatted yen previews catches off-by-one-digit and era-conversion slips before users click submit.

## Verification Check

Test high-stakes forms and settings pages to verify defaults are safe and non-destructive, constrained controls prevent impossible ranges, and multi-step submissions offer a review summary with non-destructive editing.
