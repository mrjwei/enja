---
id: "visibility-of-system-status-across-states"
title: "Design explicit loading, optimistic, empty, error, and permission UI states with live announcements"
title_ja: "読み込み・楽観的更新・空・エラー・権限不足の5状態を明示設計し、aria-liveで通知する"
category: "usability-and-feedback"
severity: "must"
surface_scope: "web-app"
check_type: "interaction-review"
ui_archetypes:
  - "data-intensive-console"
  - "ai-native-workspace"
  - "complex-form-workflow"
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
    - "4.1.3"
summary_en: "Render explicit loading, optimistic pending, empty, error, and permission-denied states for every view and announce async status changes via aria-live (WCAG 2.2 SC 4.1.3)."
summary_ja: "全画面で読み込み中・楽観的更新・データ空・エラー・権限不足の状態を定義し、非同期変化をaria-live領域で支援技術へ通知します。"
keywords_ja:
  - "システム状態"
  - "空状態"
  - "aria-live"
  - "フィードバック"
sources:
  - title: "ISO 9241-110:2020 Ergonomics of human-system interaction — Part 110: Interaction principles"
    type: "normative-standard"
  - title: "W3C WCAG 2.2 / ISO/IEC 40500:2025"
    type: "normative-standard"
    url: "https://www.w3.org/TR/WCAG22/"
  - title: "Jakob Nielsen, 10 Usability Heuristics for User Interface Design"
    type: "hci-literature"
    url: "https://www.nngroup.com/articles/ten-usability-heuristics/"
---

# Design explicit loading, optimistic, empty, error, and permission UI states with live announcements

## Rule

Design and implement all five operational states for every async view or interactive workflow: loading/progress, optimistic pending, empty (no data vs. no filter matches), recoverable error (with retry action), and permission-restricted. Announce dynamic state transitions via `role="status"` / `aria-live="polite"` (or `role="alert"` for urgent failures) without stealing keyboard focus (WCAG 2.2 SC 4.1.3, ISO 9241-110 self-descriptiveness; see also Nielsen's usability heuristics).

## Do / Don't

- **Do:** Show skeleton placeholders or determinate progress indicators for requests exceeding `~300–500ms`, and distinguish zero-item onboarding states from zero-match filter states with a clear `Reset filters` action.
- **Do:** Render non-intrusive pending/saving status (`Saving...` / `保存中…` -> `Saved` / `保存しました`) inside an `aria-live="polite"` region.
- **Don't:** Leave a blank white container, spinning button forever, or silent failure when an API request times out or returns HTTP `403`.
- **Don't:** Rely solely on transient toasts for critical errors that users need time to read and act upon.

## Exceptions & CJK Notes

Sub-`200ms` optimistic toggles (such as starring an item) may omit spinners while still updating `aria-pressed` and rolling back with an inline error notice if the server rejects the change. In Japanese workflows, state permission gaps and retry steps politely in `です・ます調` (`閲覧権限がありません。管理者にお問い合わせください。`) rather than surfacing raw HTTP codes.

## Verification Check

Walk through each data view and form submission under throttled network, offline error, empty dataset, and restricted-role conditions; confirm explicit UI feedback and `aria-live` status announcements.
