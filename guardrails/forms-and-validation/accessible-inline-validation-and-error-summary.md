---
id: "accessible-inline-validation-and-error-summary"
title: "Pair accessible inline validation with a focus-receiving error summary that preserves input"
title_ja: "入力内容を保持したまま、フォーカス移動するエラーサマリーと項目別エラー表示を併用する"
category: "forms-and-validation"
severity: "must"
surface_scope: "both"
check_type: "interaction-review"
ui_archetypes:
  - "complex-form-workflow"
  - "data-intensive-console"
  - "consumer-mobile-first"
scripts:
  - "latin"
  - "cjk-ja"
  - "cjk-zh"
  - "multilingual-rtl"
cjk_override: false
automation:
  tool: "playwright"
  rule_id: "form-error-summary-focus"
  wcag_sc:
    - "3.3.1"
    - "3.3.3"
summary_en: "Render a focusable top-of-form error summary linking to invalid fields, attach aria-invalid and aria-describedby hints, and preserve all user input."
summary_ja: "送信エラー時は入力値を保持したまま先頭のエラーサマリーへフォーカスを移し、各入力欄にaria-invalidと具体的な修正案内を紐付けます。"
keywords_ja:
  - "バリデーション"
  - "エラーサマリー"
  - "入力保持"
  - "WCAG3.3.1"
sources:
  - title: "W3C WCAG 2.2 / ISO/IEC 40500:2025"
    type: "normative-standard"
    url: "https://www.w3.org/TR/WCAG22/"
  - title: "W3C WAI-ARIA Authoring Practices Guide (APG)"
    type: "w3c-note-or-guide"
    url: "https://www.w3.org/WAI/ARIA/apg/"
  - title: "Digital Agency Design System (DADS)"
    type: "government-guideline"
    url: "https://design.digital.go.jp/dads/"
---

# Pair accessible inline validation with a focus-receiving error summary that preserves input

## Rule

When form validation fails, preserve every user-entered value, display a top-of-form error summary banner that receives programmatic focus (`tabindex="-1"` + `.focus()`) and links directly to each invalid control, and attach `aria-invalid="true"` plus `aria-describedby` pointing to specific corrective guidance directly beside the field (WCAG 2.2 SC 3.3.1 and SC 3.3.3).

## Do / Don't

- **Do:** Validate on submit (and optionally on blur once touched) with actionable suggestions (`Enter 7 digits without spaces, e.g. 1500001` / `ハイフンなしの7桁で入力してください（例: 1500001）`).
- **Do:** Move focus cleanly to the error summary container on failed submission so keyboard and screen-reader users immediately hear what failed and jump straight to each field.
- **Don't:** Clear invalid passwords or form fields on validation failure, or fire aggressive red error messages on every keystroke before the user finishes typing.
- **Don't:** Output vague messages like `Invalid input` or `入力エラーです`.

## Exceptions & CJK Notes

Asynchronous uniqueness checks (such as username availability) may validate debounced after pause, provided they never run mid-IME composition (`compositionstart` through `compositionend`). In Japanese forms, polite `です・ます調` error phrasing explaining both the problem and expected format prevents user frustration, while preserving half-width/full-width input lets automatic normalization run cleanly on blur. Verify APG alert/summary patterns with real screen readers since APG guidance is informative.

## Verification Check

Run Playwright tests submitting an invalid form and assert: all user values remain populated, focus moves to the error summary heading, anchor links jump to invalid fields, and `aria-invalid="true"` + `aria-describedby` resolve properly.
