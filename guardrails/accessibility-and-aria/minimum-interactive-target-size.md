---
id: "minimum-interactive-target-size"
title: "Enforce minimum interactive target sizes of 24x24px AA and 44x44px for touch and civic UI"
title_ja: "操作ターゲットの最小サイズ（AA 24x24px以上、モバイル・公共UIは44x44px以上）を確保する"
category: "accessibility-and-aria"
severity: "must"
surface_scope: "both"
check_type: "a11y-audit"
ui_archetypes:
  - "consumer-mobile-first"
  - "complex-form-workflow"
  - "data-intensive-console"
  - "marketing-brand-system"
  - "omnichannel-physical"
scripts:
  - "latin"
  - "cjk-ja"
  - "cjk-zh"
  - "multilingual-rtl"
cjk_override: false
automation:
  tool: "axe-core"
  rule_id: "target-size"
  wcag_sc:
    - "2.5.8"
    - "2.5.5"
summary_en: "Meet WCAG 2.2 SC 2.5.8 (>= 24x24 CSS px) across all pointer targets and target >= 44x44 CSS px (SC 2.5.5) on mobile, civic, and healthcare controls."
summary_ja: "全クリック・タップ対象でWCAG 2.2 SC 2.5.8（24x24px以上）を満たし、モバイル・行政・医療UIでは44x44px以上のタップ領域を確保します。"
keywords_ja:
  - "ターゲットサイズ"
  - "タップ領域"
  - "WCAG2.5.8"
  - "モバイル操作性"
sources:
  - title: "W3C WCAG 2.2 / ISO/IEC 40500:2025"
    type: "normative-standard"
    url: "https://www.w3.org/TR/WCAG22/"
  - title: "Digital Agency Design System (DADS)"
    type: "government-guideline"
    url: "https://design.digital.go.jp/dads/"
---

# Enforce minimum interactive target sizes of 24x24px AA and 44x44px for touch and civic UI

## Rule

Ensure every interactive pointer target (buttons, icon triggers, pagination links, checkboxes, close icons, tab controls) measures at least `24 × 24 CSS px` or satisfies the `24px` spacing circle criterion under WCAG 2.2 SC 2.5.8 (Level AA). On mobile, touch-first, civic, and healthcare surfaces, target `>= 44 × 44 CSS px` per WCAG 2.2 SC 2.5.5 (Level AAA).

## Do / Don't

- **Do:** Expand small icon buttons, table row actions, and checkbox labels using transparent padding or `::after` hit-target expansion so the clickable area reaches `>= 24px` (or `>= 44px` on touch).
- **Do:** Set `min-width` on action buttons so concise labels never shrink into tiny hit targets.
- **Don't:** Pack `16×16px` close icons, filter clear `×` buttons, or pagination numbers tightly without adequate hit padding or `>= 24px` center-to-center spacing.
- **Don't:** Leave checkbox or radio labels unlinked, forcing users to click only the `16px` box itself.

## Exceptions & CJK Notes

Inline links flowing inside sentences of body prose and user-agent native controls without author sizing overrides are exempt under WCAG 2.2 SC 2.5.8. In Japanese interfaces, two-character buttons such as `次へ`, `保存`, or `戻る` are very narrow if horizontal padding is omitted (`~28px` text width); enforce `min-height: 40–44px` and `min-width: 64–80px` on standalone action buttons so short kanji labels remain comfortable to tap and visually balanced.

## Verification Check

Run `@axe-core/playwright` (`target-size`) at both desktop (`1280px`) and mobile (`375px`) viewports and inspect compact toolbars, modal close triggers, and pagination links.
