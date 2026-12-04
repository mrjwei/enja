---
id: "aws-cloudscape"
name: "Cloudscape"
name_ja: "AWS Cloudscape デザインシステム"
organization: "Amazon Web Services (AWS)"
organization_ja: "アマゾン ウェブ サービス（AWS）"
url: "https://cloudscape.design/"
status: "active"
last_verified: "2026-12-04"
provenance: "first-party-docs"
industry:
  - "enterprise-it"
  - "devtools-ai"
sub_sector: "cloud-console"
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
summary_en: "AWS's open-source cloud console design system featuring property filters, split-view tables, multi-step resource creation wizards, and WCAG AA React components."
summary_ja: "AWSマネジメントコンソールを支えるOSSデザインシステム。属性フィルター、分割パネル付きテーブル、多段階リソース作成ウィザードなど大規模クラウド運用UIの規範です。"
keywords_ja:
  - "AWS Cloudscape"
  - "クラウドコンソール"
  - "管理画面UI"
  - "高密度テーブル"
  - "ウィザード設計"
ai_readiness:
  has_llms_txt: true
  ai_docs_url: "https://cloudscape.design/get-started/for-developers/ai-tools-support/"
---

## Why Benchmark This

AWS Cloudscape is one of the strongest open-source benchmarks in existence for massive-scale infrastructure consoles and complex cloud operations. Built for hundreds of AWS service teams, it solves deep operational workflows rarely documented well elsewhere: attribute-based property filtering across thousands of resources, synchronized split panels for inspecting table rows without losing context, dense multi-section resource creation wizards, and persistent breadcrumb-plus-drawer shells. Its open-source React library, design tokens, content guidelines, and WCAG AA compliance provide a complete blueprint for high-reliability B2B and DevTools consoles.

## Watch-Outs & Boundaries

Cloudscape is engineered specifically for heavy operational administration; its dense multi-pane shell, compact form fields, and utilitarian visual language are far too austere for consumer products, marketing sites, or lightweight SaaS onboarding. Also observe the distinction in `measured_web_tokens` (`scope: "public-web-css"`): Cloudscape's public docs/marketing site clusters into **Cluster 8 (`en-dominant-trap`)** with `body_lh: 1.43` and `head_ls: -0.02em`, which reflects its English web CSS snapshot rather than safe defaults for Japanese enterprise console screens.

## Standout Patterns & Components

- **Property filter & collection preferences:** Tokenized query builders (`key = value` chips) paired with customizable column, page-size, and density preferences.
- **App layout with split & drawer panels:** Standardized left navigation, contextual help drawer, and bottom/side detail split views for live resource inspection.
- **Resource creation & review wizards:** Multi-step configuration flows with left-rail step summaries, inline validation, and final review-and-launch tables.
- **Accessible operational alerts & flashbars:** Prioritized status banners distinguishing service errors, warnings, and asynchronous provisioning progress.
- **Open-source React + Figma parity:** Production-ready `@cloudscape-design/components` matched directly to Figma templates and copy rules.

## AI Agent Pairing Notes

Reach for Cloudscape whenever an agent is asked to build cloud infrastructure consoles, DevOps control planes, AI cluster managers, or multi-resource CRUD admin portals. Pair Cloudscape's shell architecture, property filters, and wizard flows with `shadcnblocks` or its native React components, applying a custom `DESIGN.md` palette if you want to avoid looking like AWS. For Japanese B2B cloud consoles, override the Cluster 8 public-web tracking (`head_ls: -0.02`) using `locales/en-ja-token-priors.json` (tech sector `jp_head_lh: 1.40`, `jp_body_lh: 1.50–1.70`, `btn_radius: 4px`) and `playbooks/cjk-jp-localization.md`.
