---
id: "consistent-terminology-and-japanese-microcopy"
title: "Maintain consistent domain terminology and polite, orthographic-consistent Japanese microcopy"
title_ja: "ドメイン用語を統一し、日本語UIでは「です・ます調」と表記ゆれの排除を徹底する"
category: "usability-and-feedback"
severity: "should"
surface_scope: "both"
check_type: "visual-review"
ui_archetypes:
  - "complex-form-workflow"
  - "data-intensive-console"
  - "consumer-mobile-first"
  - "editorial-content"
  - "ai-native-workspace"
scripts:
  - "cjk-ja"
  - "latin"
cjk_override: true
automation:
  tool: "grep"
  rule_id: "terminology-consistency"
summary_en: "Use one canonical term per concept across UI copy; in Japanese interfaces, standardize explanations in polite desu/masu tone and eliminate spelling variants (hyoki-yure)."
summary_ja: "画面間で概念ごとの用語を統一し、日本語UIでは説明文・エラー文を「です・ます調」に揃え、カタカナ長音や送り仮名などの表記ゆれを排除します。"
keywords_ja:
  - "です・ます調"
  - "表記ゆれ"
  - "UXライティング"
  - "用語統一"
sources:
  - title: "ISO 9241-110:2020 Ergonomics of human-system interaction — Part 110: Interaction principles"
    type: "normative-standard"
  - title: "Digital Agency of Japan — Web Accessibility Introduction Guidebook"
    type: "government-guideline"
    url: "https://www.digital.go.jp/resources/introduction-to-web-accessibility-guidebook"
  - title: "Digital Agency Design System (DADS)"
    type: "government-guideline"
    url: "https://design.digital.go.jp/dads/"
  - title: "Jakob Nielsen, 10 Usability Heuristics for User Interface Design"
    type: "hci-literature"
    url: "https://www.nngroup.com/articles/ten-usability-heuristics/"
---

# Maintain consistent domain terminology and polite, orthographic-consistent Japanese microcopy

## Rule

Enforce a single canonical term for every user-facing object, status, and action across navigation, buttons, tooltips, and error messages (ISO 9241-110 conformity with user expectations; Nielsen's usability heuristics). In Japanese UI copy, write helper text, confirmations, and error guidance in clear `です・ます調`, use concise verb/noun action labels (`保存する`, `キャンセル`), and eliminate `表記ゆれ` across katakana, okurigana, and kanji/hiragana choices.

## Do / Don't

- **Do:** Maintain a project glossary locking one canonical Japanese spelling per term (e.g., choose `ユーザー` consistently rather than mixing `ユーザ`; pick either `サインイン` or `ログイン`; standardize `お申し込み` vs. `お申込み`).
- **Do:** State errors constructively without blaming the user (`メールアドレスの形式が正しくありません。@を含む形式で入力してください。`).
- **Don't:** Mix `だ・である調` headings or warnings arbitrarily with `です・ます調` body copy inside the same flow.
- **Don't:** Translate English UI idioms literally into stiff katakana or ambiguous passive constructions.

## Exceptions & CJK Notes

Short button labels, column headers, and status tags naturally use compact noun or dictionary verb forms (`保存`, `削除する`, `入力必須`) instead of full `です・ます調` sentences. Reference Digital Agency Design System (DADS) and accessibility guidebook writing conventions under PDL 1.0 accurately without implying government endorsement.

## Verification Check

Grep localization files and UI copy for known `表記ゆれ` pairs (`ユーザ`/`ユーザー`, `サーバ`/`サーバー`, mixed `サインイン`/`ログイン`) and review Japanese helper/error strings for consistent `です・ます調`.
