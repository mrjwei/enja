---
id: "ebay-evo"
name: "Evo"
name_ja: "Evo（eBay デザインシステム）"
organization: "eBay"
organization_ja: "eBay（イーベイ）"
url: "https://playbook.ebay.com/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "commerce-retail"
sub_sector: "consumer-marketplace"
ui_archetypes:
  - "consumer-mobile-first"
  - "complex-form-workflow"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "open-source-components"
scripts:
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "eBay's high-volume consumer marketplace design system covering faceted search, dense listing cards, auction/bidding states, and buyer-trust checkout patterns."
summary_ja: "大規模マーケットプレイスを支えるeBayの公式デザインシステム。多面検索フィルター、商品一覧カード、入札・購入ステータス、決済時の信頼性UIを体系化。"
keywords_ja:
  - "マーケットプレイス"
  - "ECデザイン"
  - "検索フィルター"
  - "商品カード"
  - "決済UI"
---

## Why Benchmark This
eBay Evo is one of the strongest public benchmarks for two-sided consumer marketplaces, where dense product discovery, real-time pricing states, and high-trust checkout must coexist smoothly. It translates decades of marketplace optimization into accessible tokens and cross-platform component specs.

- **Search & Discovery Ergonomics:** Solves hard e-commerce problems around multi-facet filtering, price ranges, item condition badges, and rapid list-to-grid view switching.
- **Buyer-Trust Micro-Signals:** Standardizes seller ratings, authenticity guarantees, shipping estimates, and urgent auction timers without visual clutter.
- **Accessible Interactive Primitives:** Enforces WCAG AA contrast, keyboard navigation across filter drawers, and clear screen-reader labels for price/bid updates.
- **Unified Visual Refresh:** Balances crisp white merchandising canvases with bold, recognizable category and promotional accents.

## Watch-Outs & Boundaries
Evo's information architecture is tuned specifically for high-inventory C2C/B2C marketplaces rather than minimalist single-brand DTC storefronts or enterprise SaaS.

- Do not import dense marketplace metadata badges (bid counts, watcher totals, shipping tags) into calm editorial sites or luxury retail catalogs.
- Its `open-source-components` ecosystem reflects eBay's specific web architecture (`skin`/Marko/React patterns); evaluate framework compatibility before adopting code packages directly.
- Guidelines target `latin` merchandising layouts; Japanese marketplaces must adjust card line wrapping, tax-included (`税込`) price legibility, and `郵便番号自動入力` checkout flows.

## Standout Patterns & Components
- **Faceted Filter & Pill Bar:** Horizontal quick-filter chips paired with slide-over attribute drawers for mobile and desktop search refinement.
- **Marketplace Listing Cards:** Structured metadata slots balancing product photography, primary price, shipping cost, and seller trust indicators.
- **Bidding & Offer Controls:** Clear state transitions separating instant Buy-It-Now actions from live auction countdowns and counter-offer forms.
- **Accessible Carousel & Image Gallery:** Keyboard- and touch-friendly product zoom viewers built to handle varied user-uploaded aspect ratios.

## AI Agent Pairing Notes
Use eBay Evo as the structural UX reference whenever building marketplaces, secondhand commerce apps, or search-heavy product directories. Implement responsive search facets, cards, and checkout sheets using `shadcnblocks` and Radix primitives, styled with a tailored retail `DESIGN.md` from `awesome-design-md`. When localizing marketplace discovery or checkout into Japanese, consult `locales/en-ja-token-priors.json` (`retail` sector medians: `jp_head_lh: 1.40`, `jp_body_lh: 1.55`) and `playbooks/cjk-jp-localization.md` so dense item titles respect `禁則処理` and mobile tap targets remain generous.
