---
id: "firefox-acorn"
name: "Acorn"
name_ja: "Acorn（Firefox デザインシステム）"
organization: "Mozilla"
organization_ja: "Mozilla（モジラ）"
url: "https://acorn.firefox.com/latest/acorn-aRSAh0Sp"
status: "archived"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "devtools-ai"
  - "media-publishing"
sub_sector: "web-browser-ui"
ui_archetypes:
  - "data-intensive-console"
  - "consumer-mobile-first"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "open-source-components"
scripts:
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "Mozilla's product design system for Firefox desktop and mobile browsers, documenting privacy-first dialogs, in-product messaging, cross-OS tokens, and WCAG AA UX patterns."
summary_ja: "Firefoxのデスクトップおよびモバイル向け製品UIを定義するMozillaのデザインシステム。プライバシー通知ダイアログやクロスプラットフォームのトークン設計が特長。"
keywords_ja:
  - "Firefox"
  - "ブラウザUI"
  - "プライバシー設計"
  - "アクセシビリティ"
  - "プロダクトUI"
---

## Why Benchmark This
Acorn is Mozilla's product-focused design system for Firefox, cleanly separated from Mozilla's brand/marketing system (`mozilla-protocol`). It offers rare, thoughtful documentation on designing browser chrome, permission prompts, privacy controls, and non-intrusive feature onboarding across desktop and mobile operating systems.

- **Permission & Privacy Prompt Craft:** Detailed guidance on trust-preserving security warnings, tracker-blocking badges, and clear consent choices without dark patterns.
- **Cross-OS Native Harmony:** Documents how Firefox product tokens adapt across Windows, macOS, Linux, iOS, and Android while maintaining recognizable Firefox clarity.
- **In-Product Messaging Taxonomy:** Distinguishes subtle contextual tooltips, callout banners, and urgent modal interruptions so product notices avoid user fatigue.
- **Clear Product vs. Marketing Split:** Shows how an engineering organization maintains one system for daily software ergonomics (`Acorn`) and another for web campaigns (`Protocol`).

## Watch-Outs & Boundaries
As verified on `2026-12-03`, `acorn.firefox.com/latest/acorn-aRSAh0Sp` returns HTTP 404, so this entry is marked `archived` pending any upstream URL relocation. Acorn is focused on browser interfaces, settings surfaces, and lightweight onboarding cards rather than full-featured enterprise CRUD tables or marketing landing pages.

- Do not look to Acorn for dense B2B analytics grids, multi-column financial tables, or public brand campaign layouts (use `mozilla-protocol` for web marketing).
- Its browser-chrome constraints (compact tab strips, URL bar popovers, OS theme inheritance) do not map one-to-one onto standard SaaS web applications.
- Documentation covers `latin` product copy; Japanese privacy prompts and security settings require careful `です・ます調` phrasing so technical security terms stay clear to everyday users.

## Standout Patterns & Components
- **Security & Privacy Indicators:** Standardized lock icons, shield badges, and plain-language permission popovers explaining camera, location, and cookie access.
- **In-Product Spotlight & Callout Cards:** Dismissible feature-discovery panels engineered not to block primary browsing tasks.
- **Accessible Settings & Preference Lists:** Clean toggle rows, grouped radio cards, and keyboard-first search-in-settings patterns.
- **Semantic Platform Color Tokens:** High-contrast light, dark, and OS high-contrast mode mappings meeting WCAG AA across varied desktop themes.

## AI Agent Pairing Notes
Benchmark Acorn when designing privacy dashboards, browser extensions, AI permission/consent modals, or desktop-class settings panels. Pair its clean consent-dialog hierarchy and in-product messaging tiers with `shadcnblocks` settings templates and Radix Dialog/Popover primitives, styled via a crisp `DESIGN.md` from `awesome-design-md`. For Japanese settings consoles or AI consent dialogs, apply `locales/en-ja-token-priors.json` (`tech` sector medians) and `playbooks/cjk-jp-localization.md` so permission explanations maintain `body_lh >= 1.60` and unambiguous `です・ます調` button labels.
