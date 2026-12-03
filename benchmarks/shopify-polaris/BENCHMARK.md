---
id: "shopify-polaris"
name: "Polaris"
name_ja: "Polaris（Shopify デザインシステム）"
organization: "Shopify"
organization_ja: "Shopify（ショッピファイ）"
url: "https://polaris.shopify.com/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "commerce-retail"
  - "enterprise-it"
sub_sector: "merchant-ecommerce"
ui_archetypes:
  - "data-intensive-console"
  - "complex-form-workflow"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "content-guidelines"
  - "open-source-components"
  - "figma-kit"
scripts:
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "Shopify's gold-standard merchant admin design system combining exhaustive React/Web component docs, Voice & Tone Do/Don't copywriting rules, and e-commerce operational patterns."
summary_ja: "Shopifyのマーチャント管理画面を支える代表的设计システム。充実したコンポーネント仕様、実践的なライティングDo/Don't、EC運営向けUIパターンが世界基準です。"
keywords_ja:
  - "Shopify Polaris"
  - "EC管理画面"
  - "マーチャントSaaS"
  - "UXライティング"
  - "注文管理UI"
---

## Why Benchmark This

Polaris is widely regarded as the gold-standard benchmark for B2B merchant back-office software and multi-tenant SaaS ecosystems. Built for millions of independent store owners and third-party app developers building inside Shopify Admin, Polaris excels at balancing approachable clarity with complex inventory, order fulfillment, tax, and analytics workflows.

- **Best-in-Class Content & Voice Rules:** Pairs concise Do/Don't copywriting examples with strict action-verb conventions for buttons, empty states, and destructive modals.
- **Merchant Admin Architecture:** Standardizes `IndexTable` bulk filtering, saved views, contextual save bars, and two-column settings layouts (`AnnotatedSection`).
- **Third-Party App Cohesion:** Engineered specifically so external developer plugins look and behave natively inside Shopify Admin under WCAG AA compliance.
- **Comprehensive Layer Parity:** Connects design tokens, UX patterns, illustration rules, open-source components, and Figma kits seamlessly.

## Watch-Outs & Boundaries

Polaris is built explicitly for **merchant back-office administration**, not consumer-facing storefront merchandising or checkout pages. Do not copy its muted `#f1f1f1` admin chrome, compact `IndexTable` rows, or `AnnotatedSection` settings layout onto consumer e-commerce shopping fronts. In `data/measured-web-tokens.json` (`scope: "public-web-css"`), Shopify's public marketing snapshot falls into Cluster 4 (`pill-consumer`, `btn_radius: 40`, `scale_ratio: 6`, `head_ls: 0.015`)—completely distinct from Polaris's compact `8px` merchant admin controls. Also adapt Shopify's English merchant voice thoughtfully when localizing for Japanese business etiquette.

## Standout Patterns & Components

- **Contextual Save Bar:** Unmistakable top bar sliding in automatically when form fields become dirty, preventing accidental loss of catalog or pricing edits.
- **IndexTable & Saved Filter Views:** Search, segmented status tabs (`All`, `Unfulfilled`, `Unpaid`), bulk actions, and sortable columns built for daily fulfillment speed.
- **Annotated Settings Layout:** Two-column pattern pairing left-hand explanatory context with right-hand grouped configuration cards.
- **Actionable Empty States & Resource Lists:** Clear onboarding guidance turning blank merchant screens into immediate first-product setup steps.

## AI Agent Pairing Notes

Use Polaris as the primary structural and content-design blueprint whenever an AI agent builds SaaS admin consoles, marketplace seller dashboards, order-management portals, or plugin ecosystems. Reconstruct its `ContextualSaveBar`, `IndexTable`, and `AnnotatedSection` layouts using `shadcnblocks`, Radix, and TanStack Table, styled with a tailored `DESIGN.md` from `awesome-design-md`. When building Japanese B2B merchant consoles, ignore Shopify's `6x`/`40px`-pill `public-web-css` marketing snapshot and apply `locales/en-ja-token-priors.json` (`retail`/`tech` medians: `jp_head_lh: 1.40`, `jp_body_lh: 1.50–1.55`) and `playbooks/cjk-jp-localization.md` with polite `です・ます調` admin copy.
