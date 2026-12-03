---
id: "jet-pie"
name: "PIE Design System"
name_ja: "PIE デザインシステム（Just Eat Takeaway）"
organization: "Just Eat Takeaway"
organization_ja: "Just Eat Takeaway"
url: "https://pie.design/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "commerce-retail"
  - "mobility-automotive"
sub_sector: "on-demand-food-delivery"
ui_archetypes:
  - "consumer-mobile-first"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "open-source-components"
scripts:
  - "latin"
  - "multilingual-rtl"
a11y_bar: "wcag-aa"
summary_en: "Just Eat Takeaway's multi-brand on-demand delivery system offering framework-agnostic web components, multi-script RTL support, and mobile checkout ergonomics."
summary_ja: "Just Eat Takeaway傘下の複数デリバリーブランドを横断するデザインシステム。フレームワーク非依存のWebコンポーネント、多言語・RTL対応、モバイル注文UXが特長。"
keywords_ja:
  - "フードデリバリー"
  - "モバイルファースト"
  - "Web Components"
  - "多言語・RTL"
  - "マルチブランド"
---

## Why Benchmark This
PIE Design System powers Just Eat Takeaway's global food-delivery marketplace ecosystem across dozens of regional consumer brands. Its architecture solves two challenging product-engineering problems simultaneously: serving high-frequency mobile ordering experiences at scale while supporting white-label brand variations and framework portability across web stacks.

- **Framework-Agnostic Web Components:** Built with Web Components (Lit/custom elements) so React, Vue, and server-rendered storefronts share identical accessible markup and behavior.
- **Multi-Brand Token Governance:** Abstracts color, typography, and corner radii cleanly across regional delivery subsidiaries without duplicating component logic.
- **High-Frequency Mobile Ordering Ergonomics:** Optimized for thumb-friendly menu browsing, modifier drawers, live cart summaries, and rapid address/delivery-slot selection.
- **International & RTL Readiness:** Supports `latin` and `multilingual-rtl` markets alongside WCAG AA contrast and keyboard standards.

## Watch-Outs & Boundaries
PIE is purposefully focused on high-velocity consumer ordering funnels rather than complex B2B software or long-form editorial publishing.

- Do not look to PIE for dense analytical data tables, developer telemetry charts, or multi-page government application workflows.
- Its vibrant orange-and-warm-neutral consumer food palette should be replaced when adapting its multi-brand token architecture to finance, healthcare, or enterprise SaaS.
- Web Component shadow DOM encapsulation may require extra configuration if pairing directly with utility-first Tailwind CSS class overrides.

## Standout Patterns & Components
- **Cross-Brand Theme Tokens:** Clean separation of global interaction/spacing primitives from regional brand accent palettes.
- **Thumb-Friendly Ordering Controls:** Large tap targets, sticky mobile basket triggers, and crisp dietary/allergen tag badges.
- **RTL-Aware Layout & Icon Mirroring:** Component spacing and directional icons engineered via logical CSS properties (`margin-inline`, `padding-inline`).
- **Accessible Feedback & Toast Banners:** Clear status confirmations for cart updates, promo codes, and delivery ETA changes.

## AI Agent Pairing Notes
Reference PIE Design System when designing on-demand delivery apps, quick-commerce checkouts, restaurant-ordering flows, or multi-brand consumer platforms needing RTL support. Implement web interfaces swiftly with `shadcnblocks` and Radix primitives paired with a food/retail `DESIGN.md` from `awesome-design-md`. When localizing on-demand ordering flows for Japan, pair PIE's mobile checkout speed with `locales/en-ja-token-priors.json` (`food` sector medians: `jp_head_lh: 1.40`, `jp_body_lh: 1.60`; `retail` medians: `jp_body_lh: 1.55`) and `playbooks/cjk-jp-localization.md` for `郵便番号自動入力` and `全角/半角変換` on building/apartment numbers.
