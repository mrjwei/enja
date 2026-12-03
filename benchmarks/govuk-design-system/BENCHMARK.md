---
id: "govuk-design-system"
name: "GOV.UK Design System"
name_ja: "GOV.UK デザインシステム"
organization: "UK Government (GDS)"
organization_ja: "英国政府デジタルサービス（GDS）"
url: "https://design-system.service.gov.uk/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "public-sector"
  - "healthcare-welfare"
sub_sector: "national-government"
ui_archetypes:
  - "complex-form-workflow"
  - "editorial-content"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "content-guidelines"
  - "open-source-components"
scripts:
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "The UK Government Digital Service's influential civic design system defining one-thing-per-page forms, accessible error recovery, and inclusive plain-English patterns."
summary_ja: "「1ページ1タスク」のフォーム設計、明快なエラー回復、平易なUXライティングで世界の行政・金融UIに多大な影響を与えた英国GDSの公式デザインシステム。"
keywords_ja:
  - "GOV.UK"
  - "行政UI"
  - "1ページ1タスク"
  - "フォーム設計"
  - "アクセシビリティ"
---

## Why Benchmark This
The GOV.UK Design System is arguably the single most influential UX-pattern and form-design benchmark in the world, directly inspiring Japan's `digital-agency-jp`, NHS, and modern regulated fintech onboarding flows. Rather than chasing visual novelty, every component and pattern is grounded in rigorous field research with millions of citizens.

- **"One Thing Per Page" Pattern:** Breaks intimidating tax, passport, and benefit applications into calm, sequential single-question screens that dramatically reduce cognitive overload and error rates.
- **Best-in-Class Error Recovery:** Combines top-of-page focus-receiving Error Summaries with exact inline hints and human-readable validation wording.
- **Check-Answers & Task-List Patterns:** Lets applicants review, edit, and resume long multi-section submissions safely without losing progress.
- **Inclusive Assistive-Tech Rigor:** Battle-tested across screen readers, voice dictation, magnification, and low-bandwidth browsers under WCAG AA compliance.

## Watch-Outs & Boundaries
GOV.UK's stark black-on-white typography, thick yellow focus highlights, and iconic GDS Transport typeface are engineered specifically for UK sovereign authority.

- Do not copy GOV.UK's black header bar, heavy input borders, or stark civic aesthetic into commercial consumer products, creative tools, or SaaS dashboards.
- High-speed expert B2B operators (e.g., accounting clerks entering 50 invoices) should NOT be forced into strict "one thing per page" linear flows when compact multi-field forms or inline table editing are faster.
- Built for `latin` UK services; Japanese civic or regulated flows should pair GOV.UK's UX rationale with `digital-agency-jp` for `ふりがな`, `郵便番号自動入力`, and `和暦/西暦` rules.

## Standout Patterns & Components
- **Task List & Check Your Answers:** Modular progress overview and pre-submission summary rows with per-field "Change" links.
- **Accessible Radios & Conditional Reveals:** Generous tap targets with inline secondary inputs revealed cleanly on selection.
- **Error Summary Banner:** Automatically focused alert listing every invalid field with anchor links directly to the offending control.
- **Plain-English Microcopy Patterns:** Exhaustive guidance on asking for names, dates, addresses, and bank details respectfully.

## AI Agent Pairing Notes
Use GOV.UK as the foundational form-architecture and error-recovery benchmark whenever an AI agent designs high-stakes onboarding, KYC, insurance claims, or public-sector workflows. Keep its UX logic while rendering modern SaaS visuals via `shadcnblocks`, Radix primitives, and a commercial `DESIGN.md` from `awesome-design-md`. When targeting Japanese regulated or civic products, pair GOV.UK's structural discipline directly with `digital-agency-jp` and calibrate typography via `locales/en-ja-token-priors.json` and `playbooks/cjk-jp-localization.md`.
