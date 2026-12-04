---
id: "recognition-over-recall-and-explicit-affordances"
title: "Signal active context and interactive affordances visibly rather than relying on user recall"
title_ja: "操作可能な要素と現在の状態・選択コンテキストを視覚的に明示し、記憶への依存を減らす"
category: "usability-and-feedback"
severity: "should"
surface_scope: "both"
check_type: "visual-review"
ui_archetypes:
  - "data-intensive-console"
  - "complex-form-workflow"
  - "ai-native-workspace"
  - "consumer-mobile-first"
  - "editorial-content"
scripts:
  - "latin"
  - "cjk-ja"
  - "cjk-zh"
  - "multilingual-rtl"
cjk_override: false
automation:
  tool: "manual"
summary_en: "Keep active filters, selection counts, step context, and clickable affordances visibly rendered in place; avoid hover-only controls or unlabelled mystery icons."
summary_ja: "適用中フィルター、選択件数、現在のステップ、クリック可能なアフォーダンスを画面内に明示し、ホバー限定操作やラベルなしアイコンを避けます。"
keywords_ja:
  - "アフォーダンス"
  - "認知負荷軽減"
  - "コンテキスト明示"
  - "アイコンラベル"
sources:
  - title: "ISO 9241-110:2020 Ergonomics of human-system interaction — Part 110: Interaction principles"
    type: "normative-standard"
  - title: "Jakob Nielsen, 10 Usability Heuristics for User Interface Design"
    type: "hci-literature"
    url: "https://www.nngroup.com/articles/ten-usability-heuristics/"
---

# Signal active context and interactive affordances visibly rather than relying on user recall

## Rule

Minimize working-memory load (ISO 9241-110 suitability for the user's task and self-descriptiveness; Nielsen's usability heuristics) by keeping active filters, selected-item counts, current workflow step, and interactive affordances visibly exposed in context. Never hide critical actions behind undocumented keyboard shortcuts, hover-only reveals, or ambiguous unlabelled icons.

## Do / Don't

- **Do:** Display active filter chips (`Status: Active ×`), step indicators (`Step 2 of 4`), and selected row counts directly above affected tables or lists.
- **Do:** Pair toolbar icons with concise text labels whenever space allows, or provide an accessible name plus focus-triggered tooltip for universally recognized icons (`Search`, `Close`, `Settings`).
- **Don't:** Hide primary row actions (`Edit`, `Delete`, `Copy`) exclusively inside `:hover` states that are invisible on touch devices and hard to discover via keyboard.
- **Don't:** Force users to remember comparison values or rules from a previous wizard step when reviewing or editing later steps.

## Exceptions & CJK Notes

Dense data-grid toolbars may group secondary row operations inside a permanently visible `More actions` (`その他`) menu button so rows stay clean without hiding actions on hover. When labeling compact icons in Japanese, avoid overly terse single-kanji abbreviations that can carry multiple meanings; use clear two-to-four character labels (`編集`, `複製`, `詳細`, `絞り込み`) alongside icons so recognition is immediate for first-time and returning users alike.

## Verification Check

Inspect workflows without prior product knowledge or mouse hover; verify every interactive control looks clickable/focusable, icon meanings are explicit, and active filters or selection states remain visible.
