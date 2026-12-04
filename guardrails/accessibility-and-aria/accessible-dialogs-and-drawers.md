---
id: "accessible-dialogs-and-drawers"
title: "Enforce focus trapping, Escape dismissal, background inertness, and focus restoration in dialogs"
title_ja: "モーダルダイアログ・ドロワーでフォーカストラップ、Esc閉鎖、背景無効化、フォーカス復帰を実装する"
category: "accessibility-and-aria"
severity: "must"
surface_scope: "both"
check_type: "interaction-review"
ui_archetypes:
  - "data-intensive-console"
  - "complex-form-workflow"
  - "ai-native-workspace"
  - "consumer-mobile-first"
scripts:
  - "latin"
  - "cjk-ja"
  - "cjk-zh"
  - "multilingual-rtl"
cjk_override: false
automation:
  tool: "playwright"
  rule_id: "dialog-focus-lifecycle"
  wcag_sc:
    - "2.1.2"
    - "2.4.3"
summary_en: "Use native <dialog> or role=dialog with aria-modal=true, trap Tab inside, mark background inert, close on Escape (when not IME-composing), and restore focus on close."
summary_ja: "モーダルやドロワーではネイティブdialog要素またはaria-modal=trueを用い、フォーカストラップ、背景inert化、Esc閉じ（IME変換中を除く）、閉鎖後のフォーカス復帰を実装します。"
keywords_ja:
  - "モーダルダイアログ"
  - "フォーカストラップ"
  - "フォーカス復帰"
  - "WAI-ARIA APG"
sources:
  - title: "W3C WAI-ARIA Authoring Practices Guide (APG)"
    type: "w3c-note-or-guide"
    url: "https://www.w3.org/WAI/ARIA/apg/"
  - title: "W3C WCAG 2.2 / ISO/IEC 40500:2025"
    type: "normative-standard"
    url: "https://www.w3.org/TR/WCAG22/"
---

# Enforce focus trapping, Escape dismissal, background inertness, and focus restoration in dialogs

## Rule

Build modal dialogs and slide-over drawers using native `<dialog>` (`.showModal()`) or `role="dialog"` with `aria-modal="true"` and `aria-labelledby`. On open, move focus inside the dialog, keep `Tab`/`Shift+Tab` trapped within the modal while marking background DOM `inert` (WCAG 2.2 SC 2.1.2 & SC 2.4.3), allow `Escape` dismissal, and restore focus to the originating trigger element on close.

## Do / Don't

- **Do:** Include a visible, labeled close button (`Close` / `閉じる`) inside the dialog tab order alongside `Escape` handling.
- **Do:** Check `!event.isComposing` before closing a dialog on `Escape` so pressing `Escape` to cancel a Japanese IME candidate list does not abruptly discard the modal.
- **Don't:** Leave underlying page links reachable via `Tab` or screen-reader virtual cursors while a modal backdrop is visible.
- **Don't:** Drop focus back to `document.body` after closing a modal or deleting the trigger row without moving focus to a sensible neighbor.

## Exceptions & CJK Notes

Non-modal drawers (such as a persistent inspector pane alongside an editable canvas) should omit `aria-modal="true"` and `inert` so users can tab smoothly between canvas and inspector, while still providing a keyboard shortcut or close control. Remember WAI-ARIA APG dialog patterns are non-normative reference designs—validate `<dialog>` and `inert` behavior across target screen readers and Japanese IMEs.

## Verification Check

Run Playwright dialog lifecycle tests asserting: focus enters the dialog on open, `Tab` wraps within the modal, `Escape` closes (except while `isComposing: true`), and focus returns to the invoking button on close.
