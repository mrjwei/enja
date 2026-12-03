---
id: "data-intensive-saas"
title: "Data-Intensive B2B SaaS, Cloud & AI Consoles Playbook"
title_ja: "高密度B2B SaaS・クラウド・AIコンソール実践プレイブック"
industries:
  - "enterprise-it"
  - "devtools-ai"
  - "industrial-hardware"
archetypes:
  - "data-intensive-console"
  - "ai-native-workspace"
  - "complex-form-workflow"
empirical_sector: "tech"
primary_benchmarks:
  - "aws-cloudscape"
  - "palantir-blueprint"
  - "ibm-carbon"
  - "smarthr-design-system"
  - "gitlab-pajamas"
  - "shopify-polaris"
  - "elastic-eui"
summary_en: "Architectural baseline for cloud control planes, observability dashboards, multi-pane analytical workbenches, B2B admin SaaS, and AI agent consoles—avoiding marketing-CSS traps."
summary_ja: "クラウド管理画面、監視・分析コンソール、業務B2B SaaS、AIワークスペースの設計基準。マーケティングサイトのCSS罠を回避し、日英収斂型（Cluster 1）の実務トークンを定義。"
prompt_en: "Act as a Principal Enterprise & DevTools Design Systems Architect. Load SKILL.md, playbooks/data-intensive-saas.md, and locales/en-ja-token-priors.json (tech sector). Architect a design system baseline for a [cloud infrastructure console | observability/analytics workbench | B2B SaaS admin portal | AI agent workspace] targeting [EN | JA | EN+JA]. Select UX benchmarks from registry.json (e.g., aws-cloudscape, palantir-blueprint, ibm-carbon, smarthr-design-system, gitlab-pajamas), define layered surface tokens and master-detail/filter-table patterns, and strip Cluster 8 marketing CSS traps when calibrating for production consoles and CJK scripts."
prompt_ja: "プリンシパル・エンタープライズUIアーキテクトとして、SKILL.md、playbooks/data-intensive-saas.md、playbooks/cjk-jp-localization.md、および locales/en-ja-token-priors.json（techセクター・Cluster 1対Cluster 8比較）を参照してください。［クラウド基盤コンソール｜データ分析・監視ワークベンチ｜業務B2B SaaS管理画面｜AIエージェント・ワークスペース］向けのトークン体系とコンポーネント設計を策定してください。aws-cloudscape、palantir-blueprint、ibm-carbon、smarthr-design-system 等のUX骨格を参照しつつ、英語マーケティングサイト特有のネガティブ字間やピル型ボタン（Cluster 8の罠）を排除し、日本語の高密度テーブル・属性フィルター・分割パネルに最適な設計基準を定義してください。"
---

# Data-Intensive B2B SaaS, Cloud & AI Consoles Playbook

Enterprise and developer consoles represent the largest concentration of benchmarks in this registry (`44` systems carry `data-intensive-console`, spanning `enterprise-it`, `devtools-ai`, and `industrial-hardware`). Yet AI coding agents routinely fail on B2B consoles for one structural reason: **they scrape marketing landing pages (`DESIGN.md` hero sections with `64px` display headings, `-0.04em` tight tracking, and `40px` pill CTAs) and apply those tokens to dense data tables, split panes, and CRUD toolbars.**

This playbook establishes production console architecture grounded in battle-tested operational systems and Cluster 1 (`convergent-functional`) empirical priors.

---

## 1. Sub-Vertical Routing & Benchmark Shortlist

| Console Archetype | Primary `active` Benchmarks | Complementary Pairing | Signature Architectural Strengths |
| :--- | :--- | :--- | :--- |
| **Cloud Infrastructure & DevOps Control Planes** | `aws-cloudscape`, `hashicorp-helios`, `redhat-patternfly` | `mongodb-leafygreen`, `github-primer` | Tokenized `key = value` property filters, split-panel resource inspection, multi-step provisioning wizards |
| **Observability, Security & Desktop Analytics Workbenches** | `palantir-blueprint`, `elastic-eui`, `grafana-ui` | `siemens-ix`, `esri-calcite` (industrial/GIS telemetry) | Compact `24px–32px` controls, dark-mode telemetry contrast, `Omnibar` command search, time-range pickers |
| **Multi-Product Enterprise Suites & AI Governance** | `ibm-carbon`, `atlassian-design-system`, `gitlab-pajamas` | `adobe-spectrum`, `salesforce-lightning`, `sap-fiori` | Deterministic `$layer-01..03` surface tokens, batch-action tables, object-oriented IA (`gitlab-pajamas`), WCAG AA audits |
| **Merchant, HR & Back-Office B2B SaaS** | `smarthr-design-system` (`cjk-ja`), `shopify-polaris`, `zendesk-garden` | `freee-vibes` (`cjk-ja`), `workday-canvas`, `monday-vibe` | Approachable operational clarity, bulk CSV workflows, plain-language admin writing, multi-squad governance |
| **Modern Developer & AI-Native Workspaces** | `vercel-geist`, `github-primer`, `twilio-paste` | `palantir-blueprint` (for trace/span trees) | Crisp monochrome hierarchy, keyboard-first command menus (`Cmd+K`), streaming/diff/code inspection surfaces |

### Registry Availability Caveats
- **`figma-only`:** `figma-ui2`, `qiita-vi-components`, and `wantedly-ui-components` provide Figma kits rather than open HTML/React documentation portals.
- **`archived`:** `okta-odyssey`, `firefox-acorn`, `skiff-ui`, and `engie-fluid` are archived—prefer `hashicorp-helios`, `github-primer`, `vercel-geist`, or `siemens-ix` for active specs.

---

## 2. Non-Negotiable UX, Accessibility & Component Baselines

### A. Shell Topology & Context Preservation
- **Master-Detail Without Context Loss (`aws-cloudscape` / `palantir-blueprint`):** Avoid forcing operators to click into full-page detail views and lose scroll/filter state across 1,000-row resource tables. Provide collapsible side/bottom **Split Panels** or drawers synchronized with the active row, alongside URL-persisted filter queries.
- **Deterministic Surface Layering (`ibm-carbon` `$layer` Model):** Inside dense multi-pane workspaces, drop shadows create visual mud—especially in dark mode. Define 3–4 explicit background elevation steps (`surface-base` -> `surface-raised` -> `surface-overlay` -> `surface-sunken`) separated by crisp `1px` semantic borders.
- **Keyboard-First Navigation & Command Palette:** Support `Cmd/Ctrl + K` global entity/action search (`palantir-blueprint` `Omnibar`), roving tabindex inside toolbars and data grids, and visible `:focus-visible` rings (`>= 2px` solid with offset) across both light and dark themes.

### B. Industrial-Grade Data Tables & Filtering
- **Three-Tier Filtering Escalation:**
  1. Instant text search for `< 50` items.
  2. Faceted dropdowns + status tabs (`shopify-polaris` IndexTable) for SMB back-office lists.
  3. Tokenized **Property Filter** (`service = api AND latency > 200ms`, `aws-cloudscape` / `elastic-eui`) with saved filter views and column/density preferences for technical consoles.
- **Batch Actions & Destructive Safeguards:** When checkboxes select `1..N` rows, morph or slide a contextual **Batch Action Bar** (`ibm-carbon`) announcing selected count (`aria-live="polite"`). High-blast-radius destructive actions (deleting clusters, revoking production API keys, bulk-removing employees) require explicit resource-name confirmation or impact summaries.
- **Empty, Loading & Partial-Failure States:** Distinguish *zero resources created yet* (onboarding CTA) from *zero matches for active filter* ("Clear filters" button) and *permission denied / telemetry timeout* (scoped inline banner rather than full-page crash).

### C. AI-Native Workspace Ergonomics (`ai-native-workspace`)
When embedding copilot drawers, agent trace viewers, or prompt sandboxes alongside B2B consoles (`atlassian-design-system`, `adobe-spectrum`, `vercel-geist`):
- **Diff & Preview Before Mutation:** AI-proposed config changes, SQL queries, or bulk record updates must render as inspectable diffs or staged form states—never silently mutate enterprise records without human review.
- **Streaming & Trace Inspection:** Use collapsible execution trees (`palantir-blueprint` / `elastic-eui` density) with monospace token/latency telemetry (`tabular-nums`) and instant "Stop generation" controls.

---

## 3. Visual Token & EN↔JA Cross-Script Calibration

### Escaping the Cluster 8 Marketing Trap (`public-web-css` vs. Console App)
In `locales/en-ja-token-priors.json`, `tech` exhibits the **highest negative heading letter-spacing share of any English sector (`73.8%`)**. Furthermore, in `data/measured-web-tokens.json` (`scope: "public-web-css"`), several premier English tech systems (`aws-cloudscape`, `atlassian-design-system`, `microsoft-fluent-2`, `twilio-paste`, `vercel-geist`, `figma-ui2`) land in **Cluster 8 (`en-dominant-trap`, `jp_share: 8.8%`)** because their public marketing/docs websites use tight negative tracking (`-0.015em` to `-0.04em`), `3.0x–4.78x` display scales, and `40px` pill marketing buttons.

By contrast, production functional software across English and Japanese converges on **Cluster 1 (`convergent-functional`, `jp_share: 54.0%`)**—exemplified by `gitlab-pajamas` (`btn_radius: 2px`, `scale_ratio: 1.12`), `palantir-blueprint` (`btn_radius: 4px`, `scale_ratio: 2.25`), `smarthr-design-system` (`btn_radius: 6px`, `scale_ratio: 2.0`, `head_ls: 0`), `freee-vibes` (`btn_radius: 8px`, `head_ls: 0`), and `raksul-kamii` (`btn_radius: 4px`, `scale_ratio: 1.43`).

| Token Dimension | Marketing Trap (Cluster 8 EN Web) | Production Console Baseline (EN) | Calibrated JA Console Target (`cjk-ja`) |
| :--- | :--- | :--- | :--- |
| **Heading `line-height`** | `1.12` (mean) / `1.16` (`tech` EN) | `1.20–1.30` | **`1.35–1.40`** (`tech` `jp_head_lh: 1.40`) |
| **Heading `letter-spacing`** | `-0.014em` to `-0.04em` | `-0.01em` to `0em` | **`0em`** (`smarthr-design-system`, `freee-vibes`, `raksul-kamii` all use `0`) |
| **Body `line-height` (Dense Grid/Nav)** | `1.45–1.55` | `1.40–1.50` | **`1.50`** (never drop to `elastic-eui`'s `1.14` on CJK strings) |
| **Body `line-height` (Docs / Drawers)** | `1.50–1.60` | `1.50–1.60` | **`1.65–1.75`** (`tech` `jp_body_lh: 1.70`, `qiita-vi-components` `1.80`) |
| **In-App `scale_ratio` (H1 / Body)** | `3.50x–4.78x` | **`1.50x–2.25x`** (`14px` body -> `20–28px` page title) | **`1.43x–2.00x`** (`14px` body -> `20–26px` page title) |
| **Control `border-radius`** | `38px–40px` (`pill: 96.5%`) | **`4px–6px`** (`0px` Carbon, `2px` EUI/Pajamas, `4px` Blueprint, `6px` Primer) | **`4px–6px`** (Cluster 1 mean `4.63px`; reserve pills strictly for status tags/chips) |
| **Font Weights & Monospace** | 3–4 custom display weights | `400`, `500`, `600` + UI Monospace | **`400` + `700` CJK** paired with Latin monospace (`JetBrains Mono` / `Geist Mono`) for IDs, logs & numbers |

### Japanese B2B SaaS & Admin UX Rules (`cjk-ja`)
1. **Badge, Tab & Button Label Compression:** English status pills (`Active`, `Pending`, `Archived`) rely on capitalization and silhouette; Japanese equivalents (`有効`, `承認待ち`, `アーカイブ済み`) pack dense kanji strokes at `11px–12px`. Keep minimum badge font size at `12px`, `font-weight: 700` (or clear tinted surface + border), zero negative tracking, and avoid `text-transform: uppercase` assumptions.
2. **Enterprise Admin Form Hygiene (`smarthr-design-system`):** Support `全角/半角変換` normalization on employee IDs, ports, IP addresses, and CSV imports; include `ふりがな` sort keys so Japanese user/vendor directories sort accurately in五十音順 (`Gojūon` order rather than raw Unicode kanji codepoints); support `郵便番号自動入力` and `和暦/西暦` where HR/contract records intersect statutory filings.
3. **Plain Operational Microcopy (`です・ます調` & `表記ゆれ`):** Follow `smarthr-design-system` writing rules: keep button labels concise verb-nouns (`作成する` or `作成` consistently—never mix both across modals, which causes `表記ゆれ`), use polite `です・ます調` in help banners and error recovery, enable `禁則処理` (`line-break: strict`) in side drawers, and keep `palt` off (`false`) in data tables and input controls.

---

## 4. Anti-Patterns & Cross-Domain Guardrails

- **Pill Buttons in Dense Toolbars:** Using `9999px` pill buttons across 12-action table toolbars wastes horizontal padding and destroys column alignment—use `4px–6px` radius controls (`palantir-blueprint`, `smarthr-design-system`, `github-primer`).
- **Desktop-Only Hover Traps Without Keyboard Fallbacks:** Row-level action icons that appear *only* on `:hover` become unreachable to keyboard users and tablet operators. Always expose row actions on `:focus-within` and via an explicit overflow menu (`...`).
- **Pure `#000000` + `#ffffff` Dark-Mode Glare on Data Grids:** Unless intentionally mimicking `vercel-geist`'s developer aesthetic with muted `#111`/`#222` hairlines, pure black tables with bright white gridlines cause halation during long shifts; prefer calibrated dark slates (`ibm-carbon` `Gray 100` / `Gray 90` or `palantir-blueprint` `#1c2127`).

---

## 5. Recommended AI Agent Pairing Recipe

1. **Shell & Workflow Skeleton:** Pick `aws-cloudscape` (cloud/CRUD wizards & property filters), `palantir-blueprint` or `elastic-eui` (dense analytics/observability), `ibm-carbon` (layered enterprise governance), or `smarthr-design-system` (Japanese B2B SaaS & admin forms).
2. **Visual Skin (`DESIGN.md`):** Pull color and neutral surface ramps from `awesome-design-md` or `awesome-design-md-jp`, **discarding** marketing hero `scale_ratio` (`> 2.5x`), negative `head_ls`, and `40px` button radii in favor of Cluster 1 functional console tokens.
3. **Component Implementation:** Assemble resizable split panes, `Cmd+K` command palettes, virtualized/sortable TanStack Tables, and property filter bars using `shadcnblocks` + Radix UI primitives.

---

## 6. Ready-to-Copy AI Prompts (EN / 日本語)

### English Kickoff Prompt
```text
Act as a Principal Enterprise & DevTools Design Systems Architect. Read SKILL.md, playbooks/data-intensive-saas.md, and locales/en-ja-token-priors.json (tech sector, Cluster 1 vs Cluster 8).
We are building a [cloud control plane | observability workbench | B2B admin SaaS | AI agent console] for [EN | EN+JA] teams.
1. Recommend a benchmark shortlist from registry.json (e.g., aws-cloudscape, palantir-blueprint, ibm-carbon, smarthr-design-system, gitlab-pajamas) tailored to our workflow density.
2. Define Cluster 1 functional CSS tokens: deterministic light/dark surface layers ($layer-01..03 style), 4px-6px control radius, restrained 1.5x-2.25x in-app type scale, monospace + tabular-nums telemetry rules, and CJK overrides if JA is targeted (stripping Cluster 8 negative tracking).
3. Specify the app-shell topology (navigation, split-view inspector, Cmd+K search, batch-action data table, property filtering, and AI diff/confirmation guardrails).
```

### 日本語キックオフ・プロンプト
```text
プリンシパル・エンタープライズUIアーキテクトとして、SKILL.md、playbooks/data-intensive-saas.md、playbooks/cjk-jp-localization.md、および locales/en-ja-token-priors.json（techセクター・Cluster 1対Cluster 8）を読み込んでください。
対象プロダクトは［クラウド管理コンソール｜データ分析・監視ワークベンチ｜業務B2B SaaS管理画面｜AIエージェント・ワークスペース］（対象言語：［日本語のみ｜日英バイリンガル］）です。
1. registry.json からUX骨格ベンチマーク（smarthr-design-system、aws-cloudscape、palantir-blueprint、ibm-carbon 等）を選定してください。
2. 英語マーケティングCSS（Cluster 8）のネガティブ字間・巨大見出し・40pxピルボタンを排除し、日英収斂・業務UI型（Cluster 1）に基づくCSSトークン（3〜4段階の背景レイヤー、角丸4–6px、画面内スケール比1.5–2.0倍、テーブル行間1.50・ドロワー説明文1.65+、欧文等幅フォント＋和文2ウェイト構成）を定義してください。
3. 分割パネル（マスタ・ディテール）、属性フィルター、一括操作バー、五十音順ソート用ふりがな設計、全角/半角自動変換、表記ゆれのないボタンラベル（「作成」等の体言止め/動詞統一）と「です・ます調」エラー案内を含むコンポーネント指針を策定してください。
```
