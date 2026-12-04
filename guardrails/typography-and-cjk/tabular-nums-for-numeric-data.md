---
id: "tabular-nums-for-numeric-data"
title: "Apply tabular-nums and consistent alignment to numeric tables and live counters"
title_ja: "数値テーブルやリアルタイム指標にtabular-nums（等幅数字）と右揃えを適用する"
category: "typography-and-cjk"
severity: "must"
surface_scope: "web-app"
check_type: "automated-css"
ui_archetypes:
  - "data-intensive-console"
  - "complex-form-workflow"
  - "ai-native-workspace"
scripts:
  - "latin"
  - "cjk-ja"
  - "cjk-zh"
  - "multilingual-rtl"
cjk_override: false
automation:
  tool: "grep"
  rule_id: "tabular-nums"
summary_en: "Set font-variant-numeric: tabular-nums (with right-alignment for comparable columns) on financial data, timestamps, and counters to prevent column jitter."
summary_ja: "金額・日時・KPI・ページ番号など比較可能な数値には tabular-nums と右揃えを適用し、桁位置のズレや更新時のガタつきを防止します。"
keywords_ja:
  - "等幅数字"
  - "tabular-nums"
  - "数値テーブル"
  - "右揃え"
sources:
  - title: "ISO 9241-110:2020 Ergonomics of human-system interaction — Part 110: Interaction principles"
    type: "normative-standard"
  - title: "Digital Agency Design System (DADS)"
    type: "government-guideline"
    url: "https://design.digital.go.jp/dads/"
---

# Apply tabular-nums and consistent alignment to numeric tables and live counters

## Rule

Apply `font-variant-numeric: tabular-nums;` to all numeric table columns, monetary amounts, progress counters, timestamps, and live metrics, and right-align comparable numeric cells within tables. Uniform character advance widths keep decimal points, currency symbols, and digits vertically aligned across rows and prevent horizontal layout jitter when values update dynamically.

## Do / Don't

- **Do:** Create a dedicated utility or component rule (e.g., `.tabular-nums { font-variant-numeric: tabular-nums; }`) for financial ledgers, invoice rows, timers, and KPI cards.
- **Do:** Right-align currency and quantity columns alongside their numeric column headers so magnitude differences scan instantaneously.
- **Don't:** Leave proportional (`pnum`) or OpenType `palt` spacing active inside numeric table cells, which narrows `1` relative to `8` and breaks vertical decimal alignment.
- **Don't:** Render full-width Japanese digits (`０１２３`) inside data tables or calculation summaries.

## Exceptions & CJK Notes

Inline prose figures (such as `2026年12月` or `3件の通知` inside a sentence) may keep proportional numerals for natural reading flow. In Japanese interfaces, verify that proportional kana kerning (`font-feature-settings: "palt" 1;`) is never inherited by numeric table cells or currency inputs, and normalize full-width digits (`０-９`) to half-width ASCII digits before rendering so `tabular-nums` alignment applies consistently across OS fonts.

## Verification Check

Grep table, metric, and numeric input styles for `tabular-nums` and inspect live-updating counters and multi-row financial columns to confirm digits align cleanly without horizontal shifting.
