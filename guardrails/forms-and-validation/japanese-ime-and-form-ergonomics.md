---
id: "japanese-ime-and-form-ergonomics"
title: "Guard IME Enter composition and support Japanese form normalization, furigana, postal lookup, and era clarity"
title_ja: "IME変換確定Enterの誤送信を防ぎ、全角/半角変換・ふりがな・郵便番号自動入力・和暦/西暦に対応する"
category: "forms-and-validation"
severity: "must"
surface_scope: "both"
check_type: "interaction-review"
ui_archetypes:
  - "complex-form-workflow"
  - "data-intensive-console"
  - "ai-native-workspace"
  - "consumer-mobile-first"
scripts:
  - "cjk-ja"
  - "cjk-zh"
cjk_override: true
automation:
  tool: "playwright"
  rule_id: "ime-composition-enter-guard"
summary_en: "Prevent premature Enter submit during IME composition, normalize full-width/half-width input on blur, and support furigana, postal lookup, and wareki/seireki clarity."
summary_ja: "IME変換確定Enterでの誤送信を防止し、全角/半角変換の自動正規化、ふりがな、郵便番号自動入力、和暦/西暦の併用確認を実装します。"
keywords_ja:
  - "IME対応"
  - "全角/半角変換"
  - "ふりがな"
  - "郵便番号自動入力"
  - "和暦/西暦"
sources:
  - title: "Digital Agency Design System (DADS)"
    type: "government-guideline"
    url: "https://design.digital.go.jp/dads/"
  - title: "Digital Agency of Japan — Web Accessibility Introduction Guidebook"
    type: "government-guideline"
    url: "https://www.digital.go.jp/resources/introduction-to-web-accessibility-guidebook"
  - title: "ISO 9241-110:2020 Ergonomics of human-system interaction — Part 110: Interaction principles"
    type: "normative-standard"
---

# Guard IME Enter composition and support Japanese form normalization, furigana, postal lookup, and era clarity

## Rule

Every Japanese text input must protect against IME conversion interruption and normalize local formatting quirks automatically:
1. Ignore `Enter` submission when `event.isComposing` (or `compositionstart`–`compositionend` state / `keyCode === 229`) is active.
2. Perform `全角/半角変換` normalization on blur for digits, hyphens, postal codes, and emails rather than rejecting full-width input.
3. Provide explicit `ふりがな`, non-destructive 7-digit `郵便番号自動入力`, and unambiguous `和暦/西暦` date confirmation.

## Do / Don't

- **Do:** Auto-convert full-width digits (`０-９`), hyphens (`ー`/`−`/`‐`), and spaces via NFKC normalization on `onBlur` while preserving cursor integrity during composition.
- **Do:** Accept both `ひらがな` and `カタカナ` in `ふりがな` fields (converting programmatically if banking/Zengin requires katakana), populate `都道府県`/`市区町村` from `150-0001` or `1500001` and move focus to `番地` without overwriting manual edits, and show live era equivalents (`1990年 / 平成2年`) next to `西暦` year fields.
- **Don't:** Submit search bars, chat prompts, tag inputs, or forms when the user presses `Enter` solely to confirm kanji conversion (`漢字変換確定`).
- **Don't:** Reject valid user input because they typed full-width numbers with Japanese IME active.

## Exceptions & CJK Notes

Single-keystroke global shortcuts (such as `/` or `Escape`) must also inspect `isComposing` so IME candidates are never canceled prematurely. Reference Digital Agency Design System (DADS) and accessibility guidebook patterns under PDL 1.0 without implying government endorsement.

## Verification Check

Run automated Playwright IME composition tests dispatching `compositionstart`, `keydown` (`Enter`, `isComposing: true`), and `compositionend`, verifying zero premature submissions and clean `全角/半角変換` normalization on blur.
