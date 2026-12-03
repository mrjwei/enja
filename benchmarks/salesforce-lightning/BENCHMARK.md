---
id: "salesforce-lightning"
name: "Lightning Design System (SLDS)"
name_ja: "Lightning デザインシステム（Salesforce）"
organization: "Salesforce"
organization_ja: "Salesforce（セールスフォース）"
url: "https://www.lightningdesignsystem.com/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "enterprise-it"
sub_sector: "crm-enterprise-saas"
ui_archetypes:
  - "data-intensive-console"
  - "complex-form-workflow"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "open-source-components"
  - "figma-kit"
scripts:
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "Salesforce's veteran CRM and enterprise SaaS design system codifying multi-object record pages, inline field editing, dense split lists, and WCAG AA accessibility."
summary_ja: "SalesforceのCRM基盤を支える成熟したエンタープライズ向けデザインシステム。複雑なレコード詳細画面、インライン編集、リスト分割表示、WCAG AA設計が充実。"
keywords_ja:
  - "Salesforce"
  - "SLDS"
  - "CRM管理画面"
  - "レコード詳細UI"
  - "エンタープライズSaaS"
---

## Why Benchmark This

Salesforce Lightning Design System (SLDS) is one of the industry's foundational B2B CRM benchmarks, encoding nearly two decades of lessons from sales pipelines, customer support consoles, and multi-object enterprise records. Its blueprint excels at surfacing linked relational context—accounts, opportunities, activity timelines, and inline-editable fields—on a single workspace without forcing endless tab switching.

- **Multi-Object Record Page Architecture:** Standardizes highlights panels, path/stage chevrons, related-list cards, and side activity feeds for relational CRM objects.
- **Inline Edit & Dirty-State Discipline:** Clear visual cues for hover-to-edit fields, modified unsaved cells, and batch save bars at the bottom of dense forms.
- **Split-View & Workspace Navigation:** Console patterns supporting multi-tab records alongside pinned utility bars and collapsible list views.
- **WCAG AA Enterprise Rigor:** Thorough keyboard navigation, ARIA grid patterns, and high-contrast token guidance tested across massive enterprise deployments.

## Watch-Outs & Boundaries

SLDS's classic blue-gray borders, dense card chrome, and Salesforce-specific Lightning Web Components (LWC) feel heavy and dated for modern lean SaaS startups or consumer apps. Do not inherit its multi-pane CRM chrome or heavy header utility bars when designing single-task workflows or mobile-first interfaces; streamline its relational patterns aggressively for modern React/Tailwind stacks. Documentation also targets `latin` enterprise copy—Japanese CRM layouts require careful handling of kanji field labels inside narrow multi-column record grids.

## Standout Patterns & Components

- **Path / Stage Progression Bar:** Interactive horizontal chevron bar tracking sales or approval stages alongside stage-specific coaching guidance.
- **Record Highlights Panel & Related Lists:** Scannable top summary strip pinning critical KPIs above tabbed detail and activity sections.
- **Split-View List & Console Tabs:** Master-detail workspace letting support reps triage ticket queues while keeping multiple customer records open.
- **Scoped Notification & Messaging States:** Clear differentiation between inline field errors, record-level banners, and system toast alerts.

## AI Agent Pairing Notes

Study SLDS whenever an AI agent designs B2B CRM consoles, customer-support workbenches, ATS recruiting trackers, or multi-entity relational databases. Extract its record-highlights layout, stage-path chevron, and inline-edit UX while building the frontend cleanly with `shadcnblocks`, Radix primitives, and a crisp modern `DESIGN.md` from `awesome-design-md`. When building Japanese CRM or sales-ops SaaS, calibrate typography via `locales/en-ja-token-priors.json` (`tech` medians: `jp_head_lh: 1.40`, `jp_body_lh: 1.50` in dense record grids) and `playbooks/cjk-jp-localization.md` (`ふりがな`, `郵便番号自動入力`).
