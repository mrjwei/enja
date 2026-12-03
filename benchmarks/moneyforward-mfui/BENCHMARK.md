---
id: "moneyforward-mfui"
name: "MFUI (Money Forward UI)"
name_ja: "MFUI（マネーフォワード デザインシステム）"
organization: "Money Forward"
organization_ja: "株式会社マネーフォワード"
url: "https://design.moneyforward.com/"
status: "restricted"
last_verified: "2026-12-03"
provenance: "brand-only"
industry:
  - "fintech-banking"
  - "enterprise-it"
sub_sector: "accounting-saas"
ui_archetypes:
  - "data-intensive-console"
  - "complex-form-workflow"
layers_covered:
  - "ux-patterns"
  - "brand-philosophy"
scripts:
  - "cjk-ja"
a11y_bar: "unspecified"
summary_en: "Money Forward's multi-product Japanese fintech system unifying 40+ accounting, payroll, and expense SaaS apps; public access is restricted with internals moved to Notion."
summary_ja: "マネーフォワードの40以上の会計・給与・経費精算SaaS群を統合するデザインシステム。数値入力検証や組織導入ノウハウが有名だが、詳細ドキュメントは現在社内限定。"
keywords_ja:
  - "マネーフォワード"
  - "MFUI"
  - "クラウド会計"
  - "マルチプロダクト"
  - "日本語フィンテック"
---

## Why Benchmark This
MFUI (Money Forward UI) is an influential Japanese enterprise fintech benchmark born from unifying over 40 distinct accounting, payroll, invoice, and personal-finance products under a coherent design organization. Even with its component docs moved behind internal Notion walls, its public organizational framing and empirical web footprint provide valuable lessons for scaling Japanese financial SaaS.

- **40+ Product Suite Governance:** Illustrates KPI-driven design-system adoption across sprawling B2B financial modules (invoices, tax filings, expense claims, HR payroll) that share customers daily.
- **Japanese Financial Validation Discipline:** Renowned in Japan for pragmatic handling of dense numeric inputs, currency formatting, and statutory accounting workflows.
- **Empirical Functional Convergence:** In `data/measured-web-tokens.json` (`scope: "public-web-css"`), Money Forward lands in Cluster 1 (`convergent-functional`, `body_lh: 1.43`, `body_ls: 0`, `head_ls: 0`, `scale_ratio: 1.43`, `btn_radius: 4`, `palt: false`), demonstrating restrained functional proportions rather than marketing bloat.
- **Trustworthy Fintech Green Palette:** Pairs crisp white ledger surfaces with recognizable green accents suited to approachable Japanese accounting software.

## Watch-Outs & Boundaries
MFUI is marked `restricted` because its detailed component specifications and internal guidelines reside inside private company Notion portals rather than an open-source site.

- Do not rely on `design.moneyforward.com` to fetch live component code, Figma libraries, or complete WCAG AA test tables (`a11y_bar: unspecified`).
- For open, inspectable Japanese B2B accounting and HR UI code, pair MFUI's strategic context directly with `freee-vibes` and `smarthr-design-system`.
- Note that its `measured_web_tokens` (`body_lh: 1.43`, `scope: "public-web-css"`) reflect public web CSS; increase prose line-height to `1.50` in dense tables and `1.60+` in explanatory copy.

## Standout Patterns & Components
- **Japanese Accounting Input Hygiene:** Built around `全角/半角変換` normalization on amounts, account codes, and tax IDs alongside `和暦/西暦` fiscal period selectors.
- **Multi-Product Navigation Consistency:** Shared header switching and consistent `です・ます調` error wording eliminating `表記ゆれ` across 40+ connected SaaS modules.
- **Restrained Cluster 1 Token Profile:** Zero negative tracking (`body_ls: 0`, `head_ls: 0`), `4px` crisp button corners, and `禁則処理`-safe CJK wrapping.
- **Adoption-Metric Governance:** Organizational precedent for measuring component coverage and UX debt across multi-squad fintech teams.

## AI Agent Pairing Notes
Reference MFUI for multi-product Japanese fintech governance and restrained Cluster 1 token proportions (`btn_radius: 4`, zero negative tracking), while sourcing concrete open-source React components and WCAG patterns from `freee-vibes`, `smarthr-design-system`, and `jpmorgan-salt`. Scaffold UI sections via `shadcnblocks` and TanStack Table with a crisp financial `DESIGN.md` from `awesome-design-md-jp`. Calibrate final spacing via `locales/en-ja-token-priors.json` (`finance` sector medians: `jp_body_lh: 1.50`, `jp_head_lh: 1.29–1.40`) and `playbooks/cjk-jp-localization.md`.
