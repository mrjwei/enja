---
id: "coinbase-cds"
name: "Coinbase Design System (CDS)"
name_ja: "Coinbase デザインシステム（CDS）"
organization: "Coinbase"
organization_ja: "コインベース"
url: "https://github.com/coinbase/cds"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "fintech-banking"
sub_sector: "crypto-retail-fintech"
ui_archetypes:
  - "consumer-mobile-first"
  - "data-intensive-console"
layers_covered:
  - "visual-tokens"
  - "open-source-components"
scripts:
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "Coinbase's open-source React and React Native component system uniting consumer mobile finance surfaces and high-contrast trading interfaces under shared tokens."
summary_ja: "コインベースが公開するReact／React Native対応のオープンソースUIライブラリ。コンシューマー向けモバイル金融と高コントラストな取引画面を共通トークンで統合しています。"
keywords_ja:
  - "Coinbase CDS"
  - "フィンテックUI"
  - "React Native"
  - "資産運用画面"
  - "クロスプラットフォーム"
---

## Why Benchmark This

Coinbase Design System (CDS) is a rare open-source fintech primitive library engineered simultaneously for React web and React Native mobile clients. It bridges two distinct financial UI worlds that usually live in separate codebases: approachable, thumb-friendly retail portfolio screens and high-contrast, real-time asset trading views. By inspecting its GitHub repository, product engineers can study how semantic color tokens, tabular numeric typography, elevation rules, and accessible interactive primitives scale across iOS, Android, and desktop browsers from a single component API.

## Watch-Outs & Boundaries

CDS is a code-first GitHub repository rather than a narrative UX playbook—it assumes your team already knows how to write financial disclosures, KYC onboarding copy, and compliance warnings. Avoid copying crypto-specific market badges, volatile price-ticker emphasis, or high-contrast dark trading defaults directly into conservative retail banking, pension portals, or insurance claim flows where calm reassurance is critical. You will need to supply your own content guidelines and domain UX patterns alongside its primitives.

## Standout Patterns & Components

- **Cross-platform React & React Native parity:** Unified component props, spacing scales, and theme context spanning web browsers and native mobile apps.
- **Semantic financial token system:** Distinct tokens for foreground, background, positive/negative price sentiment, and high-contrast borders across light and dark themes.
- **Retail-to-pro density flexibility:** Primitives supporting both generous consumer asset cards and compact numeric order/transaction rows.
- **Accessible mobile-first touch controls:** Standardized sheets, segmented tabs, numeric inputs, and WCAG AA focus/contrast behaviors.

## AI Agent Pairing Notes

Reference Coinbase CDS when building cross-platform React + React Native fintech apps, neo-banking mobile clients, or dual-mode (consumer + pro) investment platforms. Pair its cross-platform token architecture with institutional data-grid rules from `jpmorgan-salt` when adding dense portfolio tables, or use `shadcnblocks` + Radix primitives if your target stack is web-only Tailwind. For Japanese fintech localization, pair CDS's clean mobile ergonomics with `locales/en-ja-token-priors.json` (finance sector `jp_body_lh: 1.50`, `jp_head_lh: 1.29–1.40`, `btn_radius: 4px` or pill) and `playbooks/cjk-jp-localization.md` to ensure `全角/半角変換` on numeric/amount inputs and compliant `です・ます調` risk copy.
