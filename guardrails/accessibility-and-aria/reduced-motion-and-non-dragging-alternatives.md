---
id: "reduced-motion-and-non-dragging-alternatives"
title: "Honor prefers-reduced-motion and provide single-pointer alternatives for dragging interactions"
title_ja: "prefers-reduced-motionを尊重し、ドラッグ操作には単一ポインタ・キーボード代替手段を提供する"
category: "accessibility-and-aria"
severity: "must"
surface_scope: "both"
check_type: "a11y-audit"
ui_archetypes:
  - "data-intensive-console"
  - "ai-native-workspace"
  - "consumer-mobile-first"
  - "marketing-brand-system"
  - "complex-form-workflow"
scripts:
  - "latin"
  - "cjk-ja"
  - "cjk-zh"
  - "multilingual-rtl"
cjk_override: false
automation:
  tool: "playwright"
  rule_id: "reduced-motion-and-drag-alternative"
  wcag_sc:
    - "2.5.7"
    - "2.3.3"
summary_en: "Disable parallax and spring motion under prefers-reduced-motion: reduce (SC 2.3.3) and supply click/keyboard alternatives for every drag interaction (WCAG 2.2 SC 2.5.7)."
summary_ja: "prefers-reduced-motion: reduce設定時は視差や大きな移動アニメーションを無効化し、ドラッグ＆ドロップやスライダーにはクリック・キーボード代替操作を用意します。"
keywords_ja:
  - "モーション軽減"
  - "ドラッグ代替"
  - "WCAG2.5.7"
  - "インタラクション"
sources:
  - title: "W3C WCAG 2.2 / ISO/IEC 40500:2025"
    type: "normative-standard"
    url: "https://www.w3.org/TR/WCAG22/"
  - title: "ISO 9241-110:2020 Ergonomics of human-system interaction — Part 110: Interaction principles"
    type: "normative-standard"
---

# Honor prefers-reduced-motion and provide single-pointer alternatives for dragging interactions

## Rule

Wrap decorative, parallax, slide, and spring animations inside `@media (prefers-reduced-motion: no-preference)` or override them under `@media (prefers-reduced-motion: reduce)` with instant or subtle opacity transitions (WCAG 2.2 SC 2.3.3). For every drag-and-drop list, kanban board, range slider, or canvas pan control, provide an accessible single-pointer and keyboard alternative that does not require dragging (WCAG 2.2 SC 2.5.7 Dragging Movements).

## Do / Don't

- **Do:** Pair draggable list rows and kanban cards with explicit click/keyboard controls (`Move up` / `上へ移動`, `Move down` / `下へ移動`, or a status dropdown).
- **Do:** Respect `prefers-reduced-motion: reduce` globally in CSS and JavaScript animation hooks while keeping essential progress spinners or subtle focus fades clear.
- **Don't:** Require drag-only gestures to reorder priorities, adjust price/date ranges, or upload files.
- **Don't:** Trigger continuous auto-scrolling carousels or sweeping transform transitions when reduced motion is enabled.

## Exceptions & CJK Notes

Essential animations—such as a deterministic progress bar advancing during an upload or a map rendered by a native browser widget where dragging is inherent to freeform exploration—have narrow WCAG exemptions; however, adding discrete zoom buttons (`+`/`-`) and numeric inputs still improves ISO 9241-110 controllability. Keep Japanese control labels for reordering (`上へ`, `下へ`, `ステータス変更`) visible or accessible via action menus so screen-reader and switch users never rely on drag handles.

## Verification Check

Run Playwright tests with `reducedMotion: "reduce"` emulated to verify zero motion-heavy transitions, and test reordering/range controls using single clicks and keyboard keys without mouse dragging.
