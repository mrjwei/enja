---
id: "muji-world-tag-system"
name: "MUJI World Tag System"
name_ja: "無印良品 ワールド・タグシステム"
organization: "MUJI (Hara Design Institute)"
organization_ja: "無印良品（原デザイン研究所）"
url: "https://www.ndc.co.jp/hara/news/2020/11/post_50.html"
status: "restricted"
last_verified: "2026-12-03"
provenance: "brand-only"
industry:
  - "commerce-retail"
  - "industrial-hardware"
sub_sector: "retail-packaging"
ui_archetypes:
  - "omnichannel-physical"
layers_covered:
  - "brand-philosophy"
scripts:
  - "cjk-ja"
  - "latin"
a11y_bar: "unspecified"
summary_en: "MUJI's iconic global product-tag and packaging governance system by Hara Design Institute, demonstrating durable multilingual retail information architecture across physical goods."
summary_ja: "原デザイン研究所が手掛けた無印良品のグローバル商品タグ・パッケージ体系。多言語での素材表記や情報階層を統一し、物理接点からブランドの一貫性を支える参照事例。"
keywords_ja:
  - "無印良品"
  - "原デザイン研究所"
  - "商品タグ設計"
  - "オムニチャネル"
  - "情報階層"
---

## Why Benchmark This
MUJI's World Tag System—designed in collaboration with Kenya Hara's Hara Design Institute—is a rare non-digital benchmark that teaches software teams profound lessons about information hierarchy, global multilingual standardization, and restraint. Standardizing tens of thousands of household, apparel, and food SKUs across global stores, it proves how strict typographic rules create unmistakable brand equity without decorative ornament.

- **Global Multi-Script Tag Discipline:** Organizes product names, material specs, care symbols, pricing, and regulatory copy cleanly across Japanese (`cjk-ja`), English (`latin`), and regional markets on tiny physical labels.
- **Anti-Ornament Information Clarity:** Lets raw material honesty, kraft neutrals, and structured grid alignment replace loud promotional callouts.
- **Empirical Web Alignment:** In `data/measured-web-tokens.json` (`scope: "public-web-css"`), MUJI Japan's online store falls into Cluster 1 (`convergent-functional`, `body_lh: 1.6`, `body_ls: 0`, `head_ls: 0`, `scale_ratio: 2.0`, `btn_radius: 4`, `palt: false`), reflecting calm, utilitarian retail typography.
- **Omnichannel Longevity:** Demonstrates how a durable visual grammar outlives seasonal UI fads across physical shelves and digital storefronts.

## Watch-Outs & Boundaries
The World Tag System is a `restricted` internal physical packaging/tag manual (`brand-only`) referenced publicly only via design-institute case announcements—not a live digital UI library.

- Do not expect downloadable web components, Figma kits, or interactive WCAG AA specifications (`a11y_bar: unspecified`) from this reference.
- Avoid applying MUJI's ultra-austere unbleached-tag minimalism literally to urgent fintech alerts, medical triage tools, or playful youth apps where high-visibility color differentiation aids safety.
- Note that its `measured_web_tokens` entry (`muji.com`, `scope: "public-web-css"`) captures public e-commerce CSS rather than physical tag layouts.

## Standout Patterns & Components
- **Micro-Grid Specification Labels:** Compact tabular hierarchy separating product title, material composition, dimensions, and care icons clearly within fixed tag boundaries.
- **Restrained Japanese Retail Copy:** Calm `です・ます調` store descriptions avoiding hype, maintaining consistent `表記ゆれ` prevention across thousands of SKU attributes.
- **CJK Typography Hygiene:** Balanced `1.6` body spacing, zero negative letter-spacing, `禁則処理`-safe line breaks, and crisp `4px` digital button corners in its Cluster 1 web counterpart.
- **Dual-Script Pairing Rules:** Clean alignment between Japanese primary titles and secondary Latin translations/codes.

## AI Agent Pairing Notes
Study MUJI World Tag System conceptually when designing omnichannel retail, SKU spec tables, hardware packaging companions, or calm Japanese e-commerce sites. Pair its information-hierarchy discipline and Cluster 1 web metrics (`body_lh: 1.6`, `btn_radius: 4`, `scale_ratio: 2.0`) with interactive React/Tailwind commerce templates from `shadcnblocks`, styled via a restrained `DESIGN.md` from `awesome-design-md-jp`. Apply `locales/en-ja-token-priors.json` (`retail` sector medians) and `playbooks/cjk-jp-localization.md` for `郵便番号自動入力` and accessible checkout contrast.
