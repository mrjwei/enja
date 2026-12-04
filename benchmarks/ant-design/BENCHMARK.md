---
id: "ant-design"
name: "Ant Design"
name_ja: "Ant Design（アントデザイン）"
organization: "Ant Group"
organization_ja: "アントグループ"
url: "https://ant.design/"
status: "active"
last_verified: "2026-12-04"
provenance: "first-party-docs"
industry:
  - "enterprise-it"
  - "fintech-banking"
sub_sector: "enterprise-ui-framework"
ui_archetypes:
  - "data-intensive-console"
  - "complex-form-workflow"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "open-source-components"
scripts:
  - "cjk-zh"
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "Ant Group's widely adopted enterprise React system providing comprehensive form, table, and back-office workflow primitives calibrated for CJK and Latin UIs."
summary_ja: "アントグループが提供するエンタープライズ向けReactデザインシステム。業務画面に必要な高機能テーブルやフォーム群を備え、CJK圏を含む大規模管理画面の実装基準として広く活用されています。"
keywords_ja:
  - "Ant Design"
  - "エンタープライズUI"
  - "Reactコンポーネント"
  - "業務管理画面"
  - "CJK対応"
ai_readiness:
  has_mcp: true
  has_agent_skill: true
  has_llms_txt: true
  has_design_md: true
  ai_docs_url: "https://ant.design/docs/react/for-agents"
---

## Why Benchmark This

Ant Design is one of the most battle-tested enterprise UI systems for high-throughput administrative consoles, financial back-office tools, and multi-step business workflows. Originally forged inside Ant Group's massive fintech and operations ecosystem, it excels at the unglamorous workhorse components that smaller systems omit: nested tables with fixed columns, tree selects, transfer lists, cascading filters, and complex validation forms. Its design philosophy—emphasizing natural, certain, meaningful, and growing interactions—translates into predictable spacing, crisp 1px borders, and clear visual hierarchy for information-heavy screens. Crucially, because it was designed natively for both Chinese (`cjk-zh`) and English (`latin`), its default line heights, badge proportions, and label alignments handle CJK character density far better than many Western-only frameworks.

## Watch-Outs & Boundaries

Ant Design's visual signature is immediately recognizable; shipping its default blue accent, 6px radii, and standard shadows unmodified can make a bespoke SaaS product look like a generic internal admin template. Its React component API is also tightly coupled and opinionated, making partial extraction harder than headless-first libraries. Avoid using Ant Design's dense desktop-first grid and modal conventions for consumer mobile-first apps or editorial storytelling sites, and always audit custom theme overrides for WCAG AA focus indicators and keyboard-only table navigation.

## Standout Patterns & Components

- **Enterprise table & filter ecosystems:** Support for sticky headers, expandable rows, inline cell editing, column resizing, and dense pagination bars.
- **High-complexity form & data entry:** Cascading selectors, dynamic field arrays, upload dropzones, and inline validation feedback across dense multi-column layouts.
- **Design token theming (`ConfigProvider`):** Runtime theme variables covering seed tokens, map tokens, and compact mode presets for different screen densities.
- **CJK-aware typographic defaults:** Baseline sizing and vertical alignment tuned to keep Chinese/CJK ideographs balanced alongside Latin numerals and English acronyms.
- **Consistent feedback & state patterns:** Standardized empty states, skeleton loaders, result pages, and non-blocking notification drawers.

## AI Agent Pairing Notes

Use Ant Design as a functional coverage checklist when scoping complex CRUD consoles, ERP modules, or enterprise financial portals—especially when evaluating how to handle CJK labels in dense tables. Rather than importing the full Ant Design runtime if your stack is Tailwind-based, pair its UX workflow patterns with headless primitives (`shadcnblocks` + Radix/TanStack Table) and override visual aesthetics using a curated `DESIGN.md` spec. For Japanese localization targets, still verify kanji line heights and `禁則処理` rules against `locales/en-ja-token-priors.json` and `playbooks/cjk-jp-localization.md`, since `cjk-zh` punctuation and character proportions differ from Japanese `cjk-ja` conventions.
