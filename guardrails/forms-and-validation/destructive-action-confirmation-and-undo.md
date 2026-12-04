---
id: "destructive-action-confirmation-and-undo"
title: "Protect destructive or irreversible actions with undo or explicit confirmation dialogs"
title_ja: "削除や取り消し不能な重要操作にはUndoまたは対象明示の確認ダイアログを設ける"
category: "forms-and-validation"
severity: "must"
surface_scope: "web-app"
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
  tool: "manual"
  wcag_sc:
    - "3.3.4"
summary_en: "Guard irreversible, legal, or data-deletion actions with reversible undo or an explicit confirmation dialog naming the target and defaulting focus to cancel."
summary_ja: "データ削除や法的・金銭的コミットなど取り消せない操作には、Undo機能または対象名・結果を明示した確認ダイアログを実装し、安全な初期フォーカスを設定します。"
keywords_ja:
  - "誤操作防止"
  - "削除確認"
  - "Undo"
  - "確認ダイアログ"
sources:
  - title: "W3C WCAG 2.2 / ISO/IEC 40500:2025"
    type: "normative-standard"
    url: "https://www.w3.org/TR/WCAG22/"
  - title: "ISO 9241-110:2020 Ergonomics of human-system interaction — Part 110: Interaction principles"
    type: "normative-standard"
  - title: "Digital Agency Design System (DADS)"
    type: "government-guideline"
    url: "https://design.digital.go.jp/dads/"
---

# Protect destructive or irreversible actions with undo or explicit confirmation dialogs

## Rule

Prevent accidental data loss and satisfy WCAG 2.2 SC 3.3.4 (Error Prevention) and ISO 9241-110 error tolerance: use non-blocking reversible Undo (`toast` with `Undo` / `元に戻す`) for routine item archiving or list removal, and require an explicit confirmation step for permanent deletion, bulk mutation, or financial/legal submission—naming the affected resource and defaulting initial focus to the safe cancel button.

## Do / Don't

- **Do:** Label confirmation buttons with explicit outcome verbs (`Delete workspace` / `ワークスペースを削除する` and `Cancel` / `キャンセル`) rather than ambiguous `Yes`/`No` or `OK`.
- **Do:** Require typed confirmation (e.g., entering the repository or account name) for high-blast-radius irreversible deletions.
- **Don't:** Auto-focus the red destructive confirm button when a modal opens, where an accidental `Enter` keystroke confirms deletion.
- **Don't:** Rely solely on `window.confirm()` native alerts that ignore design tokens and screen-reader context.

## Exceptions & CJK Notes

Low-risk reversible workspace toggles (such as hiding a filter chip or reordering draft cards) should execute immediately with an Undo affordance rather than interrupting workflow with modal dialogs. For Japanese administrative and SaaS workflows, state both the object name and irreversible scope clearly in `です・ます調` (`「2026年12月請求書」を完全に削除しますか？この操作は取り消せません。`) so confirmation copy matches the action button verb.

## Verification Check

Trigger every delete, bulk-update, and final submission flow via keyboard (`Tab` + `Enter`) and verify either an immediate Undo path exists or a confirmation dialog names the target and focuses `Cancel` first.
