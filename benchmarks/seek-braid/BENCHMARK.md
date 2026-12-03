---
id: "seek-braid"
name: "Braid Design System"
name_ja: "Braid デザインシステム（SEEK）"
organization: "SEEK"
organization_ja: "SEEK"
url: "https://seek-oss.github.io/braid-design-system/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "commerce-retail"
  - "enterprise-it"
sub_sector: "employment-marketplace"
ui_archetypes:
  - "complex-form-workflow"
  - "editorial-content"
layers_covered:
  - "visual-tokens"
  - "open-source-components"
scripts:
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "SEEK's influential open-source React design system famed for multi-brand theming and strict layout primitives (Box, Stack, Columns, Tiles) eliminating ad-hoc spacing."
summary_ja: "求人プラットフォームSEEKが公開するOSS Reactデザインシステム。マルチブランド対応とBox/Stack/Columns等の厳格なレイアウトプリミティブ設計が世界的に高評価。"
keywords_ja:
  - "SEEK Braid"
  - "レイアウト設計"
  - "マルチブランド"
  - "Reactコンポーネント"
  - "求人プラットフォーム"
---

## Why Benchmark This

Braid Design System is one of the frontend engineering community's most respected architectural benchmarks for **layout composition** and **multi-brand theming**. Built by SEEK to power multiple regional employment marketplaces (SEEK Australia/NZ, Jobstreet, JobsDB) from a single React codebase, Braid eliminates ad-hoc CSS margins entirely through composable spatial primitives.

- **Strict Layout Primitives:** Pioneered `Box`, `Stack`, `Inline`, `Columns`, and `Tiles` components that enforce consistent vertical rhythm and responsive gutters without margin leakage.
- **Multi-Brand Theme Architecture:** Swaps typography, palette, corner radii, and elevation seamlessly across distinct regional marketplace brands via compile-time CSS (`vanilla-extract`) tokens.
- **Playroom Live Prototyping:** Integrates interactive code-driven design sketching directly into documentation so designers and engineers test themes side by side.
- **Accessible Marketplace Forms:** Strong WCAG AA defaults across job-search filters, multi-step candidate applications, and employer dashboards.

## Watch-Outs & Boundaries

Braid is an opinionated TypeScript/React + `vanilla-extract` engineering system rather than a narrative UX writing manual or analytics charting suite. Adopting its runtime packages directly locks your project into Braid's specific CSS compiler and layout rules—if your codebase uses Tailwind CSS + shadcn/ui, borrow Braid's `Stack`/`Inline`/`Columns` conceptual discipline rather than mixing two styling engines. Its documentation also focuses on `latin` job-marketplace workflows; Japanese recruiting portals require localized resume/work-history formats (`ふりがな`, `和暦/西暦`).

## Standout Patterns & Components

- **Margin-Free Spatial Composition:** Components expose zero external margin props; all spacing lives inside parent `Stack`, `Inline`, or `Tiles` containers.
- **Tone & Contrast-Safe Surfaces:** Automatic foreground text contrast (`useBackgroundLightness` / semantic surface context) adapting text ink safely across light and dark brand cards.
- **Responsive Job & Listing Cards:** Clean hierarchy balancing job titles, salary badges, location tags, and save actions cleanly across mobile and desktop.
- **Accessible Disclosure & Field Layouts:** Standardized `FieldLabel`, `FieldMessage`, and `Secondary` labels ensuring consistent validation clarity.

## AI Agent Pairing Notes

Study Braid whenever an AI agent architects multi-brand SaaS/marketplaces or needs strict spatial layout discipline so generated Tailwind JSX avoids arbitrary `mt-*`/`mb-*` spacing drift. Enforce Braid's `Stack` (`space-y-*`) and `Inline` (`flex gap-*`) composition habits inside `shadcnblocks` and Radix primitives, paired with a brand-specific `DESIGN.md` from `awesome-design-md`. When building Japanese recruiting or multi-brand marketplaces, apply `locales/en-ja-token-priors.json` (`tech` or `retail` medians: `jp_head_lh: 1.40`, `jp_body_lh: 1.60`) and `playbooks/cjk-jp-localization.md` for `ふりがな` and `郵便番号自動入力`.
