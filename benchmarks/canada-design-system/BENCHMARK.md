---
id: "canada-design-system"
name: "Canada.ca Design System"
name_ja: "Canada.ca デザインシステム"
organization: "Government of Canada"
organization_ja: "カナダ政府"
url: "https://design.canada.ca/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "public-sector"
sub_sector: "national-government"
ui_archetypes:
  - "complex-form-workflow"
  - "editorial-content"
layers_covered:
  - "ux-patterns"
  - "content-guidelines"
  - "open-source-components"
scripts:
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "The Government of Canada's task-completion design system built around strict English/French bilingual parity, plain-language templates, and top-task navigation."
summary_ja: "カナダ政府の公式デザインシステム。英語・フランス語の厳格なバイリンガル両立、プレインランゲージによる平易な文章テンプレート、上位タスク中心の情報設計が特長です。"
keywords_ja:
  - "カナダ政府"
  - "行政デザインシステム"
  - "多言語UI"
  - "タスク完了型IA"
  - "プレインランゲージ"
---

## Why Benchmark This

The Canada.ca Design System is one of the clearest public-sector benchmarks for task-first information architecture and strict bilingual parity. Every page pattern is evaluated against real citizen "top tasks" rather than internal ministry org charts, ensuring users locate tax, benefit, or immigration actions within seconds. Because Canadian federal digital services must maintain full English and French equivalence, its layout grids, button sizing, and navigation labels are engineered to withstand 25–35% string expansion without wrapping disasters or broken alignment. Combined with plain-language writing rules and WCAG AA compliance, it offers practical guardrails for any high-volume civic or multilingual service portal.

## Watch-Outs & Boundaries

Its mandatory federal mastheads, institutional color palette, and tightly prescribed page templates are built specifically for Government of Canada web properties. Do not copy its civic branding, ministerial footer blocks, or formal legislative disclaimers into private SaaS products or consumer mobile apps. Its open-source templates also prioritize broad document and service-portal compatibility over interactive single-page application richness, so data-heavy analytics views will need supplementary console patterns.

## Standout Patterns & Components

- **Top-task information architecture:** Theme and institutional topic templates organized around empirical citizen search intent rather than departmental silos.
- **Bilingual layout resilience (EN/FR):** Navigation bars, tab strips, and action buttons designed to accommodate asymmetrical label lengths across two official languages.
- **Plain-language content specification:** Actionable guidance on reading level, active voice, scannable bulleted steps, and unambiguous link text.
- **Service initiation & wizard templates:** Step-by-step eligibility checks, prerequisite checklists, and predictable "Start service" callouts.
- **Feedback & contextual alerts:** Standardized alert boxes distinguishing urgent service disruptions from routine policy notes.

## AI Agent Pairing Notes

Study Canada.ca when designing bilingual or multilingual portals, citizen-facing service directories, or complex eligibility flows where users frequently switch languages mid-task. Pair its task-first IA and resilient container sizing with modern visual tokens from `awesome-design-md` or `DesignMD Library`, and build responsive React/Tailwind layouts with `shadcnblocks`. If adapting a bilingual Canadian-style workflow for English-Japanese products, consult `locales/en-ja-token-priors.json` (remembering that Japanese text compresses horizontally while requiring taller `body_lh >= 1.60` and `head_lh >= 1.40`) and `playbooks/cjk-jp-localization.md` for `です・ます調` clarity.
