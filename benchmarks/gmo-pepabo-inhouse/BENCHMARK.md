---
id: "gmo-pepabo-inhouse"
name: "Inhouse"
name_ja: "Inhouse（GMOペパボ デザインシステム）"
organization: "GMO Pepabo"
organization_ja: "GMOペパボ"
url: "https://design.pepabo.com/inhouse/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "enterprise-it"
  - "commerce-retail"
sub_sector: "multi-brand-web"
ui_archetypes:
  - "editorial-content"
  - "marketing-brand-system"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "open-source-components"
scripts:
  - "cjk-ja"
a11y_bar: "wcag-aa"
summary_en: "GMO Pepabo's multi-service Japanese design system introducing overridable Flavor tokens and typography-first vertical rhythm rules across diverse creator and commerce platforms."
summary_ja: "GMOペパボの複数Webサービスを横断する日本語デザインシステム。ブランド個性を保つ上書き可能な「Flavor」トークンと文字組み中心の垂直リズム設計が特長。"
keywords_ja:
  - "GMOペパボ"
  - "Inhouse"
  - "マルチブランド"
  - "日本語タイポグラフィ"
  - "デザイントークン"
---

## Why Benchmark This
Inhouse is one of Japan's smartest architectural references for organizations running multiple distinct web brands—such as e-commerce storefronts, creator marketplaces, and hosting consoles—without collapsing them into identical clones. Its design-token layering solves the classic tension between shared accessibility/engineering efficiency and individual product personality.

- **Overridable "Flavor" Token Architecture:** Separates shared foundational ergonomics (spacing, accessibility contrast, interaction states) from service-specific brand color and character tokens ("Flavors").
- **Typography-First Japanese Rhythm:** Treats Japanese text readability as the primary structural skeleton rather than an afterthought to layout boxes.
- **WCAG AA Engineering Discipline:** Embeds accessible focus rings, contrast rules, and semantic markup into open-source web primitives.
- **Multi-Service Pragmatism:** Proven across varied creator and commerce businesses rather than a single monolithic app.

## Watch-Outs & Boundaries
Inhouse is intentionally compact and tailored to GMO Pepabo's multi-brand consumer/creator web portfolio rather than heavy enterprise ERP consoles.

- Do not look to Inhouse for dense multi-pane financial trading grids or complex government eligibility workflows; supplement it with `smarthr-design-system` or `digital-agency-jp` for heavy CRUD forms.
- Its open-source styling conventions reflect Pepabo's frontend architecture and require adaptation if your target stack is pure Tailwind + shadcn/ui.
- Flavor overrides still demand contrast verification whenever a sub-brand swaps primary accent hues.

## Standout Patterns & Components
- **Core vs. Flavor Token Split:** Clean two-tier variable model allowing brand themes to customize palette and personality without breaking structural spacing or accessibility invariants.
- **Japanese Vertical Rhythm & Line Breaking:** Careful baseline spacing, comfortable `cjk-ja` line-height, and clean `禁則処理` (`line-break: strict`) handling across mixed kanji-Latin copy.
- **Consistent Japanese UI Microcopy:** Balanced `です・ます調` guidance and `表記ゆれ` prevention across multi-service error states and navigation labels.
- **Lightweight Semantic Components:** Essential buttons, form fields, and feedback alerts built with minimal CSS specificity overhead.

## AI Agent Pairing Notes
Reference Inhouse whenever an AI agent architects a multi-brand platform, white-label SaaS, or Japanese creator-commerce suite that must share accessible primitives while swapping brand skins cleanly. Implement its Core/Flavor token split using CSS custom properties paired with `shadcnblocks` and Radix primitives, pulling distinct brand aesthetics from `awesome-design-md-jp`. Always apply `locales/en-ja-token-priors.json` (`tech` or `retail` medians) and `playbooks/cjk-jp-localization.md` so each Flavor maintains `head_lh: 1.40`, `body_lh >= 1.60`, and zero negative tracking.
