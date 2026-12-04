---
id: "never-convey-state-by-color-alone"
title: "Never convey status, errors, or interactive meaning by color alone"
title_ja: "エラーやステータス、リンク等の意味を色のみに依存して伝達しない"
category: "color-and-contrast"
severity: "must"
surface_scope: "both"
check_type: "visual-review"
ui_archetypes:
  - "data-intensive-console"
  - "complex-form-workflow"
  - "consumer-mobile-first"
  - "ai-native-workspace"
  - "editorial-content"
scripts:
  - "latin"
  - "cjk-ja"
  - "cjk-zh"
  - "multilingual-rtl"
cjk_override: false
automation:
  tool: "manual"
  wcag_sc:
    - "1.4.1"
summary_en: "Pair every color-coded state—errors, badges, chart series, inline links, and active tabs—with text, icons, patterns, or underlines per WCAG 2.2 SC 1.4.1."
summary_ja: "エラー表示、ステータスバッジ、グラフ系列、本文内リンクなど色分けされた状態には、必ずテキスト・アイコン・下線・形状など色以外の視覚手がかりを併用します。"
keywords_ja:
  - "色覚多様性"
  - "色のみに依存しない"
  - "WCAG1.4.1"
  - "状態表示"
sources:
  - title: "W3C WCAG 2.2 / ISO/IEC 40500:2025"
    type: "normative-standard"
    url: "https://www.w3.org/TR/WCAG22/"
  - title: "Digital Agency of Japan — Web Accessibility Introduction Guidebook"
    type: "government-guideline"
    url: "https://www.digital.go.jp/resources/introduction-to-web-accessibility-guidebook"
---

# Never convey status, errors, or interactive meaning by color alone

## Rule

Satisfy WCAG 2.2 SC 1.4.1 (Use of Color) across every component: whenever color indicates an error, warning, trend direction, required field, active tab, chart series, or inline text link, pair that color with at least one non-color visual cue such as explicit text, a distinct icon shape, underline, border weight, or pattern fill.

## Do / Don't

- **Do:** Pair red error borders with an explicit error icon and descriptive message below the field, and underline inline text links unless contrasted by `>= 3:1` against surrounding text plus a non-color hover/focus indicator.
- **Do:** Differentiate chart lines and status badges using distinct dash styles, symbols, and text labels (`Up +12%` / `完了` / `エラー`).
- **Don't:** Indicate required fields solely with a red asterisk or red label without text (`Required` / `必須`).
- **Don't:** Use unlabelled green/yellow/red traffic-light dots in status columns or table cells.

## Exceptions & CJK Notes

No functional exception permits color-only state signaling on interactive or informational UI. For Japanese interfaces—consistent with the Digital Agency of Japan accessibility guidebook (PDL 1.0, no endorsement implied)—concise two-character status tags (`必須`, `任意`, `完了`, `注意`, `停止`) with distinct icons communicate status cleanly without relying on red/green hue perception.

## Verification Check

View core user flows, forms, and charts under a grayscale or deuteranopia filter during review and confirm every state, error, link, and trend remains unambiguous without hue differences.
