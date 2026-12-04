---
id: "visible-unobstructed-focus-and-keyboard-access"
title: "Ensure full keyboard operability and visible, unobstructed focus indicators"
title_ja: "全操作のキーボード操作性と、ヘッダー等で隠れない明確なフォーカス表示を保証する"
category: "accessibility-and-aria"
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
  tool: "playwright"
  rule_id: "keyboard-focus-visibility"
  wcag_sc:
    - "2.1.1"
    - "2.4.7"
    - "2.4.11"
    - "2.4.13"
summary_en: "Support complete keyboard navigation (WCAG 2.2 SC 2.1.1) and render >= 2px, >= 3:1 :focus-visible rings never covered by sticky headers or footers (SC 2.4.11)."
summary_ja: "すべての対話要素をキーボードで操作可能にし、追従ヘッダー等に隠れない（SC 2.4.11）2px以上・コントラスト3:1以上のフォーカスリングを表示します。"
keywords_ja:
  - "フォーカス表示"
  - "キーボード操作"
  - "WCAG2.2"
  - "Focus Not Obscured"
sources:
  - title: "W3C WCAG 2.2 / ISO/IEC 40500:2025"
    type: "normative-standard"
    url: "https://www.w3.org/TR/WCAG22/"
  - title: "Digital Agency of Japan — Web Accessibility Introduction Guidebook"
    type: "government-guideline"
    url: "https://www.digital.go.jp/resources/introduction-to-web-accessibility-guidebook"
---

# Ensure full keyboard operability and visible, unobstructed focus indicators

## Rule

Make every interactive control operable via keyboard alone (WCAG 2.2 SC 2.1.1) with a visible `:focus-visible` indicator meeting SC 2.4.7 and SC 2.4.13 (`>= 2px` perimeter or double-ring contrast `>= 3:1` against adjacent surfaces). Ensure sticky headers, cookie banners, or floating toolbars never obscure the focused element when tabbing (SC 2.4.11 Focus Not Obscured).

## Do / Don't

- **Do:** Style `:focus-visible` with a consistent tokenized outer ring (`outline: 2px solid var(--color-border-focus); outline-offset: 2px;`) or high-contrast dual-ring box shadow across dark and light cards.
- **Do:** Configure `scroll-padding-top` / `scroll-padding-bottom` matching sticky header and footer heights, and provide a visible `Skip to main content` link as the first tab stop.
- **Don't:** Write `outline: none` or `outline: 0` without providing a higher-contrast visual focus replacement.
- **Don't:** Attach `onClick` handlers exclusively to non-focusable `<div>` or `<span>` elements.

## Exceptions & CJK Notes

Pointer-only focus suppression via `:focus-visible` is appropriate for mouse clicks on buttons, provided keyboard `Tab` navigation always reveals the focus ring. On Japanese portals with dense sticky navigation bars or fixed bottom action bars on mobile, `scroll-margin-top` is essential so tabbing backward or jumping via error-summary anchor links keeps the entire labeled input visible. Cite Digital Agency of Japan guidance under PDL 1.0 without implying endorsement.

## Verification Check

Run Playwright keyboard traversal (`Tab` / `Shift+Tab`) across every interactive control and verify each focused element reports non-zero focus styles and lies outside sticky header/footer bounding boxes.
