---
id: "freee-vibes"
name: "Vibes (freee Design System)"
name_ja: "Vibes（freee デザインシステム）"
organization: "freee"
organization_ja: "freee株式会社"
url: "https://vibes.freee.co.jp/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "fintech-banking"
  - "enterprise-it"
sub_sector: "accounting-hr-saas"
ui_archetypes:
  - "data-intensive-console"
  - "complex-form-workflow"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "open-source-components"
scripts:
  - "cjk-ja"
a11y_bar: "wcag-aa"
summary_en: "freee's open-source React design system for Japanese cloud accounting and payroll, combining high-accessibility WCAG AA/AAA aspirations with dense CJK financial form ergonomics."
summary_ja: "クラウド会計・労務SaaSのfreeeが公開するOSS Reactデザインシステム。WCAG AA/AAA水準のアクセシビリティと日本語特有の会計・帳票フォーム設計が高水準。"
keywords_ja:
  - "freee Vibes"
  - "クラウド会計"
  - "業務SaaS"
  - "アクセシビリティ"
  - "日本語フォーム"
---

## Why Benchmark This
Vibes is one of Japan's strongest open-source B2B SaaS design systems, forged inside high-volume cloud accounting, tax filing, and payroll workflows. Unlike consumer-oriented kits, Vibes confronts dense Japanese numeric tables, multi-step statutory declarations, and rigorous keyboard/screen-reader accessibility in daily small-business software.

- **Japanese Accessibility Leadership:** Actively pioneers WCAG AA (with AAA targets for critical legibility) across complex Japanese accounting dialogs, focus traps, and error announcements.
- **CJK Financial Form Ergonomics:** Handles dense Japanese tax, invoice, and payroll entry with clean label-input alignment and keyboard-fast navigation.
- **Open-Source React Production Code:** Exposes real TypeScript React components (`freee/vibes`), semantic color/spacing tokens, and Storybook-verified states.
- **Cluster 1 Empirical Convergence:** In `data/measured-web-tokens.json` (`scope: "public-web-css"`), freee lands in Cluster 1 (`convergent-functional`, `body_lh: 1.5`, `body_ls: 0`, `head_ls: 0`, `btn_radius: 8`, `palt: false`), aligning tightly with empirically validated EN/JA functional software tokens.

## Watch-Outs & Boundaries
Vibes is purpose-built for Japanese SMB accounting, HR, and back-office SaaS; its crisp utilitarian forms are not meant for lifestyle storytelling or casual consumer media.

- Do not adopt Vibes' ledger tables or multi-field tax-form density verbatim for marketing hero pages or mobile-first consumer shopping apps.
- Its React component library enforces freee-specific styling and CSS conventions that require intentional adaptation if your codebase uses Tailwind + shadcn/ui.
- Note that its `measured_web_tokens` entry (`scope: "public-web-css"`) measures public web pages rather than authenticated accounting console views.

## Standout Patterns & Components
- **Japanese Accounting & Statutory Inputs:** Patterns tailored for `全角/半角変換` tolerance on amounts and bank codes, `ふりがな` / `郵便番号自動入力` vendor records, and `和暦/西暦` tax-year selectors.
- **Accessible Data Tables & Scroll Shadows:** Keyboard-navigable ledger tables with clear column headers, sticky actions, and inline editing states.
- **Japanese Microcopy & Readability:** Consistent `です・ます調` error guidance preventing `表記ゆれ` across complex tax terminology, paired with `禁則処理` (`line-break: strict`) in help callouts.
- **Semantic Status & Confirmation Dialogs:** Unambiguous destructive-action confirmations and non-blocking toast/banner feedback.

## AI Agent Pairing Notes
Use Vibes alongside `smarthr-design-system` as a primary architectural and accessibility benchmark whenever an AI agent builds Japanese B2B fintech, ERP, or back-office SaaS. Implement equivalent components cleanly in Tailwind/React using `shadcnblocks` and Radix primitives, pairing them with a crisp financial `DESIGN.md` from `awesome-design-md-jp`. Calibrate spacing and typography with `locales/en-ja-token-priors.json` (`finance` sector `jp_body_lh: 1.50` for dense tables, `jp_head_lh: 1.29–1.40`) and `playbooks/cjk-jp-localization.md`.
