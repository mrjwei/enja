---
id: "explicit-persistent-form-labels"
title: "Bind every form control to a visible persistent label and avoid redundant entry"
title_ja: "すべてのフォーム入力に常時表示のラベルを紐付け、重複入力を回避する"
category: "forms-and-validation"
severity: "must"
surface_scope: "both"
check_type: "a11y-audit"
ui_archetypes:
  - "complex-form-workflow"
  - "data-intensive-console"
  - "consumer-mobile-first"
  - "ai-native-workspace"
scripts:
  - "latin"
  - "cjk-ja"
  - "cjk-zh"
  - "multilingual-rtl"
cjk_override: false
automation:
  tool: "axe-core"
  rule_id: "label"
  wcag_sc:
    - "1.3.1"
    - "3.3.2"
    - "3.3.7"
summary_en: "Provide visible programmatic <label> elements (never placeholder-only labels), persistent format hints outside inputs, and reuse across multi-step flows."
summary_ja: "プレースホルダーをラベル代わりにせず常時可視のlabel要素を紐付け、入力形式の補助説明や重複入力の自動補完・再利用を備えます。"
keywords_ja:
  - "フォームラベル"
  - "重複入力防止"
  - "入力補助"
  - "WCAG3.3.7"
sources:
  - title: "W3C WCAG 2.2 / ISO/IEC 40500:2025"
    type: "normative-standard"
    url: "https://www.w3.org/TR/WCAG22/"
  - title: "Digital Agency Design System (DADS)"
    type: "government-guideline"
    url: "https://design.digital.go.jp/dads/"
---

# Bind every form control to a visible persistent label and avoid redundant entry

## Rule

Associate every input, select, checkbox group, and textarea with a permanently visible `<label for="...">` (or `<fieldset>`/`<legend>` for groups) per WCAG 2.2 SC 1.3.1 and SC 3.3.2. Place required/optional markers and format instructions outside the input box so they remain visible while typing, and satisfy WCAG 2.2 SC 3.3.7 (Redundant Entry) by auto-populating or allowing single-click reuse of previously submitted information within the same process.

## Do / Don't

- **Do:** Keep labels, `必須`/`任意` badges, and format examples (`例: 2026-12-04`) visibly rendered above the control and linked via `aria-describedby`.
- **Do:** Carry forward addresses, contact names, or account details across multi-step checkout or application flows.
- **Don't:** Use `placeholder` text as a replacement for `<label>`, because placeholders vanish on focus and strain short-term memory.
- **Don't:** Force users to re-type already entered values across wizard steps unless re-authentication is legally required.

## Exceptions & CJK Notes

Essential security re-entry (such as password confirmation during password reset) is exempt under WCAG 2.2 SC 3.3.7. On Japanese forms, label every required field explicitly with a crisp `必須` tag (or mark optional fields cleanly when most fields are mandatory) instead of relying solely on `*`, and verify that Digital Agency Design System (DADS) form templates are paired with complete page-level validation copy.

## Verification Check

Run `@axe-core/playwright` (`label` rule) on all form states and manually walk multi-step flows to confirm persistent labels, visible hints, and zero redundant re-entry prompts.
