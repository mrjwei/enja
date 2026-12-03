---
id: "raksul-kamii"
name: "kamii (Raksul Design System)"
name_ja: "kamii（ラクスル デザインシステム）"
organization: "Raksul"
organization_ja: "ラクスル株式会社"
url: "https://zeroheight.com/731d8c745/p/018df4-kamii--raksul-design-system"
status: "active"
last_verified: "2026-12-03"
provenance: "zeroheight-portal"
industry:
  - "commerce-retail"
sub_sector: "print-logistics-ec"
ui_archetypes:
  - "complex-form-workflow"
  - "data-intensive-console"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
scripts:
  - "cjk-ja"
a11y_bar: "unspecified"
summary_en: "Raksul's Zeroheight-hosted Japanese design system supporting B2B print e-commerce and logistics ordering workflows with restrained Cluster 1 functional web proportions."
summary_ja: "印刷・集客・物流ECを手掛けるラクスルのZeroheight公開デザインシステム「kamii」。B2B・SMB向けの複雑な仕様選択と見積・発注フォームの整理が特徴です。"
keywords_ja:
  - "ラクスル"
  - "kamii"
  - "B2B EC"
  - "印刷・物流UI"
  - "Zeroheight"
---

## Why Benchmark This

kamii is Raksul's design system serving Japan's leading B2B print e-commerce, direct-mail, and logistics platforms. Unlike simple retail shopping carts, print and logistics EC demands dense multi-parameter configuration—paper weights, finish coatings, delivery lead-time matrices, artwork upload checks, and tax-inclusive bulk pricing—making kamii a distinctive Japanese `complex-form-workflow` reference.

- **B2B Print & Logistics Complexity:** Addresses high-precision specification selectors where one misselected dimension or finish option causes costly physical fulfillment errors.
- **Transparent Zeroheight Documentation:** Publishes shared visual tokens and core UX guidance cleanly on Zeroheight for multi-squad Japanese product teams.
- **Empirical Cluster 1 Convergence:** In `data/measured-web-tokens.json` (`scope: "public-web-css"`), Raksul sits in Cluster 1 (`convergent-functional`, `body_lh: 1.5`, `body_ls: 0`, `head_ls: 0`, `scale_ratio: 1.43`, `btn_radius: 4`), reflecting calm, utilitarian functional density without marketing exaggeration.
- **Trustworthy Industrial-EC Blue:** Anchors complex specification forms in high-clarity corporate blue (`#0264bf`) and crisp `4px` radii.

## Watch-Outs & Boundaries

Because kamii is hosted as a `zeroheight-portal` documentation hub rather than an open-source npm React package, inspect the depth of individual component specs before relying on it as a standalone pattern library. Accessibility criteria are `unspecified` in the public index—teams must enforce WCAG AA focus states and contrast explicitly, particularly on dense pricing matrices. Also note that its `measured_web_tokens` snapshot reflects `scope: "public-web-css"` rather than authenticated order-configuration tools.

## Standout Patterns & Components

- **Japanese B2B Order & Delivery Forms:** Tailored around `郵便番号自動入力` (address lookup for multi-site print drops), `ふりがな` recipient fields, and `全角/半角変換` tolerance on dimensions and quantities.
- **Specification Matrix & Price Tables:** Compact tabular breakdowns mapping print quantity tiers against shipping turnaround dates cleanly.
- **Japanese Typography & Microcopy Hygiene:** Uses `4px` functional corners, zero negative tracking, `禁則処理` (`line-break: strict`), restrained `palt` on headings, and unambiguous `です・ます調` pre-order warnings without `表記ゆれ`.
- **File Upload & Preflight Check States:** Clear progress and error guidance for print-ready PDF verification before checkout.

## AI Agent Pairing Notes

Reference kamii alongside `smarthr-design-system` and `freee-vibes` when building Japanese B2B procurement portals, custom manufacturing configurators, or logistics order dashboards. Implement form configurators and pricing matrices in React/Tailwind using `shadcnblocks` and Radix primitives paired with a crisp `DESIGN.md` from `awesome-design-md-jp`. Calibrate final typography via `locales/en-ja-token-priors.json` (`tech`/`retail` medians: `jp_head_lh: 1.40`, `jp_body_lh: 1.50–1.55` in dense matrices, `1.60+` in explanatory copy) and `playbooks/cjk-jp-localization.md`.
