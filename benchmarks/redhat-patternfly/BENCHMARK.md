---
id: "redhat-patternfly"
name: "PatternFly"
name_ja: "PatternFly（Red Hat デザインシステム）"
organization: "Red Hat"
organization_ja: "Red Hat（レッドハット）"
url: "https://www.patternfly.org/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "enterprise-it"
  - "devtools-ai"
sub_sector: "cloud-infrastructure"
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
summary_en: "Red Hat's open-source enterprise console design system offering deep patterns for wizards, Kubernetes topology graphs, bulk table actions, and WCAG AA React components."
summary_ja: "Red Hatのエンタープライズコンソール向けOSSデザインシステム。ウィザード、トポロジ可視化、一括操作テーブル、WCAG AA検証済みReactコンポーネントを提供。"
keywords_ja:
  - "Red Hat"
  - "PatternFly"
  - "クラウド管理画面"
  - "トポロジ図"
  - "OSSコンポーネント"
---

## Why Benchmark This

PatternFly is Red Hat's open-source enterprise infrastructure design system powering OpenShift, Ansible Automation Platform, and RHEL web consoles. Like `aws-cloudscape`, it excels at deep operational workflows rarely documented in general-purpose UI kits—specifically node topology graphs, multi-step cluster wizards, bulk table toolbars, and role-based dashboard monitoring.

- **Infrastructure Topology & Graph UI:** Dedicated Topology package documenting node grouping, edge states, zoom controls, and side-drawer resource inspection.
- **Exhaustive Enterprise Wizards & Tables:** Covers expandable table rows, compound inline filtering, bulk-select action bars, and review-before-deploy wizards.
- **Strong Accessibility Engineering:** Ships WCAG AA audited React components (`@patternfly/react-core`) with detailed keyboard and ARIA guidelines.
- **Full Open Ecosystem:** Connects tokens, UX patterns, content guidelines, React/Web Components, and Figma libraries cleanly.

## Watch-Outs & Boundaries

PatternFly carries a distinctly utilitarian, heavy enterprise-Linux console look—dense gray borders, Red Hat Display/Text proportions, and bright operational status bars—that feels overly heavy for consumer apps or modern minimalist AI tools. In `data/measured-web-tokens.json` (`scope: "public-web-css"`), Red Hat's public web snapshot falls into Cluster 0 (`en-dominant-display`, `head_ls: -0.013`, `scale_ratio: 3`, `btn_radius: 3`); remember that public marketing CSS does not represent PatternFly's in-app console density. Also evaluate PatternFly's CSS variable prefixing before mixing it into Tailwind codebases.

## Standout Patterns & Components

- **Cluster & Service Topology Views:** Interactive node-and-connector canvases pairing status rings with non-blocking inspector drawers.
- **Bulk-Action Toolbar & Data Views:** Synchronized checkbox selection, attribute-value filter chips, pagination, and column-management modals.
- **Multi-Step Infrastructure Wizards:** Persistent left-hand step rails supporting validation gates and collapsible advanced configuration blocks.
- **Async Notification Drawer:** Dedicated alert history drawer separating transient toast feedback from critical cluster warnings.

## AI Agent Pairing Notes

Reference PatternFly alongside `aws-cloudscape` and `hashicorp-helios` whenever an AI agent designs Kubernetes/AI cluster consoles, agent-workflow DAG visualizers, or bulk enterprise resource managers. Reconstruct its topology drawers, bulk toolbars, and wizards in React/Tailwind using `shadcnblocks` and Radix/React Flow, paired with a cleaner technical `DESIGN.md` from `awesome-design-md`. When localizing infrastructure consoles into Japanese, apply `locales/en-ja-token-priors.json` (`tech` medians: `jp_head_lh: 1.40`, `jp_body_lh: 1.50` in dense tables, zero negative tracking) and `playbooks/cjk-jp-localization.md`.
