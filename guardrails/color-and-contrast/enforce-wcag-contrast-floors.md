---
id: "enforce-wcag-contrast-floors"
title: "Meet WCAG 2.2 AA contrast floors for text, UI components, and focus indicators"
title_ja: "テキスト・UI部品・フォーカス表示でWCAG 2.2 AAのコントラスト比基準を満たす"
category: "color-and-contrast"
severity: "must"
surface_scope: "both"
check_type: "a11y-audit"
ui_archetypes:
  - "data-intensive-console"
  - "complex-form-workflow"
  - "consumer-mobile-first"
  - "editorial-content"
  - "marketing-brand-system"
  - "ai-native-workspace"
scripts:
  - "latin"
  - "cjk-ja"
  - "cjk-zh"
  - "multilingual-rtl"
cjk_override: false
automation:
  tool: "axe-core"
  rule_id: "color-contrast"
  wcag_sc:
    - "1.4.3"
    - "1.4.11"
    - "1.4.6"
summary_en: "Enforce >= 4.5:1 contrast for normal text, >= 3:1 for large text, icons, and focus rings (WCAG 2.2 AA), and >= 7:1 AAA for civic/healthcare copy."
summary_ja: "通常テキスト4.5:1以上、大きな文字・入力枠線・アイコン・フォーカスリング3:1以上（行政や医療等の本文はAAA 7:1推奨）のコントラスト比を保証します。"
keywords_ja:
  - "コントラスト比"
  - "WCAG2.2"
  - "視認性"
  - "非テキストコントラスト"
sources:
  - title: "W3C WCAG 2.2 / ISO/IEC 40500:2025"
    type: "normative-standard"
    url: "https://www.w3.org/TR/WCAG22/"
  - title: "Digital Agency of Japan — Web Accessibility Introduction Guidebook"
    type: "government-guideline"
    url: "https://www.digital.go.jp/resources/introduction-to-web-accessibility-guidebook"
---

# Meet WCAG 2.2 AA contrast floors for text, UI components, and focus indicators

## Rule

Enforce WCAG 2.2 / ISO/IEC 40500:2025 Level AA contrast minimums across every theme and interactive state: at least `4.5:1` for normal text, `3:1` for large text (`>= 24px` regular or `>= 18.66px` bold), and `3:1` for interactive UI boundaries, icons, active states, and focus rings (SC 1.4.3 and SC 1.4.11). Target `7:1` (AAA SC 1.4.6) for civic, healthcare, and long-form reading surfaces.

## Do / Don't

- **Do:** Audit text, placeholder hints, input borders, custom checkboxes, chart legends, and focus outlines against their immediate background surface.
- **Do:** Maintain `>= 7:1` body contrast on public-sector and medical portals where older or low-vision users read dense instructions.
- **Don't:** Use faint light-gray placeholder or helper text (`< 4.5:1`) or `1px` pale borders (`#e5e7eb` on `#ffffff`) as the sole boundary of interactive form controls.
- **Don't:** Place white text directly over photography or bright brand gradients without a scrim that guarantees `>= 4.5:1`.

## Exceptions & CJK Notes

Disabled controls and purely decorative graphics are exempt under WCAG 2.2 SC 1.4.3/1.4.11, though keeping disabled labels readable prevents user confusion. In Japanese interfaces, regular-weight (`400`) complex kanji rendered at `14–16px` appear visually lighter than bold Latin glyphs when paired with mid-gray inks; keep primary Japanese text near `#111827`–`#1a1a1c` (`>= 10:1` on white) and test muted metadata at real Windows/macOS DPI scaling. Reference Digital Agency of Japan guidance under PDL 1.0 without implying endorsement.

## Verification Check

Run `@axe-core/playwright` (`color-contrast`) across default, hover, focus, and error states, plus manual contrast checks on non-text input borders and focus rings (`>= 3:1`).
