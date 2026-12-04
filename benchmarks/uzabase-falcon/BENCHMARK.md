---
id: "uzabase-falcon"
name: "SPEEDA Design System \"FALCON\""
name_ja: "SPEEDA デザインシステム「FALCON」（ユーザベース）"
organization: "Uzabase"
organization_ja: "株式会社ユーザベース"
url: "https://www.figma.com/community/file/1047401907024695662/speeda-designsystem-falcon"
status: "figma-only"
last_verified: "2026-12-04"
provenance: "figma-community"
industry:
  - "fintech-banking"
  - "enterprise-it"
sub_sector: "financial-research-b2b"
ui_archetypes:
  - "data-intensive-console"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "figma-kit"
scripts:
  - "cjk-ja"
a11y_bar: "unspecified"
summary_en: "Uzabase's Figma Community Japanese B2B economic-intelligence design system built for information-dense corporate research, industry trees, and financial analysis workflows."
summary_ja: "経済情報プラットフォームSPEEDAを支えるユーザベースのFigma公開デザインシステム。高密度な企業リサーチ、業界比較、財務分析ワークフロー向けの設計を体系化。"
keywords_ja:
  - "SPEEDA"
  - "ユーザベース"
  - "経済情報UI"
  - "高密度データ"
  - "Figmaキット"
---

## Why Benchmark This
SPEEDA Design System "FALCON" is one of Japan's rare public benchmarks specifically addressing information-dense B2B financial and economic intelligence software. Built for analysts, consultants, and M&A teams researching thousands of companies, industry taxonomies, and financial statements in Japanese, it complements Western institutional systems (`jpmorgan-salt`, `morningstar-design-system`) with native `cjk-ja` density ergonomics.

- **Japanese Financial-Research Density:** Solves practical layout challenges around multi-column corporate comparisons, industry trees, and dense financial statement tables in Japanese.
- **Calm Analytical Neutrals:** Restrained slate/navy neutral tokens prevent heavy visual noise when analysts read lengthy industry reports beside tabular figures.
- **Figma Community Reference:** Shares foundational color, typography, table, and navigation templates openly via a structured Figma Community file for B2B research squads.
- **B2B Research & Editorial Balance:** Bridges structured company-screening data tables with readable analyst commentary.

## Watch-Outs & Boundaries
As verified on `2026-12-04`, the legacy Zeroheight URL (`designsystem.uzabase.com/98768eba1/p/9727f8-speeda-design-systemfalcon`) returns HTTP 404, while the official [SPEEDA DesignSystem "FALCON" Figma Community file](https://www.figma.com/community/file/1047401907024695662/speeda-designsystem-falcon) remains accessible (`status: figma-only`). Because FALCON is distributed as a Figma UI kit rather than an open-source npm React package or public WCAG audit suite, human inspection in Figma is required.

- Do not expect copy-pasteable React/Tailwind source files directly from the Figma kit, and verify accessibility contrast (`a11y_bar: unspecified`) independently before shipping.
- Avoid importing its dense corporate-research density into consumer personal-finance apps or casual editorial blogs.
- For open-source component implementations and deeper multi-density token tables, pair FALCON with `jpmorgan-salt` or `freee-vibes`.

## Standout Patterns & Components
- **Japanese Financial Statement & Screening Tables:** Clean tabular alignment pairing Japanese company names, fiscal periods (`和暦/西暦` or FY labels), and compact numeric ratios (`億円`, `%`).
- **CJK Research Typography:** Disciplined Japanese heading and body spacing honoring `禁則処理` (`line-break: strict`), restrained `palt` usage on display titles only, and consistent `表記ゆれ` control across industry taxonomies.
- **Polite B2B Microcopy & Search Hygiene:** Clear `です・ます調` empty/help states and `全角/半角変換` normalization on ticker codes, corporate names, and numeric screening filters.
- **Master-Detail Research Panes:** Structured side-by-side layout patterns linking search trees to detailed company dossiers.

## AI Agent Pairing Notes
Pair FALCON with `jpmorgan-salt` and `morningstar-design-system` whenever an AI agent designs Japanese B2B intelligence consoles, market-research SaaS, or corporate screening dashboards. Implement interactive tables and split panes via `shadcnblocks` and TanStack Table with a restrained financial `DESIGN.md` from `awesome-design-md-jp`. Calibrate Japanese typography via `locales/en-ja-token-priors.json` (`finance` sector medians: `jp_body_lh: 1.50` in dense comparison grids, `1.60+` in analyst reports; `jp_head_lh: 1.29–1.40`) and `playbooks/cjk-jp-localization.md`.
