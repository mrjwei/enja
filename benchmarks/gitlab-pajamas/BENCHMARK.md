---
id: "gitlab-pajamas"
name: "Pajamas"
name_ja: "Pajamas（GitLab デザインシステム）"
organization: "GitLab"
organization_ja: "GitLab（ギットラボ）"
url: "https://design.gitlab.com/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "devtools-ai"
  - "enterprise-it"
sub_sector: "devsecops-platform"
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
summary_en: "GitLab's transparent DevSecOps design system documenting end-to-end software lifecycle patterns, pipeline visualizations, accessibility audits, and Vue/Figma parity."
summary_ja: "DevSecOps全工程を網羅するGitLabの公開デザインシステム。CI/CDパイプライン可視化、設定フォーム、アクセシビリティ監査と透明性の高い設計判断が特長です。"
keywords_ja:
  - "GitLab Pajamas"
  - "DevSecOps"
  - "CI/CDパイプライン"
  - "設定フォーム"
  - "アクセシビリティ"
---

## Why Benchmark This
Pajamas is one of the most transparently documented enterprise DevOps design systems on the web, reflecting GitLab's handbook-first culture. It stands out not just for its components, but for explaining the usability trade-offs behind complex software-lifecycle views—from CI/CD pipeline DAGs and security vulnerability reports to multi-level repository settings.

- **Full-Lifecycle DevOps Patterns:** Documents patterns rarely covered elsewhere, including pipeline stage graphs, inline vulnerability triage, merge-request widgets, and permission matrices.
- **Explicit Accessibility Audits:** Tracks component-level WCAG AA audit status, keyboard interaction specs, and screen-reader notes openly in its docs.
- **Empirical Functional Convergence:** In `data/measured-web-tokens.json` (`scope: "public-web-css"`), GitLab sits in Cluster 1 (`convergent-functional`, `body_lh: 1.5`, `btn_radius: 2`, `scale_ratio: 1.12`), reflecting restrained, function-first web CSS free of oversized display distortion.
- **Design-to-Engineering Traceability:** Tight alignment between Pajamas UX guidelines, `@gitlab/ui` Vue components, and community Figma libraries.

## Watch-Outs & Boundaries
Because GitLab's production frontend is built on Vue and Bootstrap-derived utilities (`@gitlab/ui`), its raw implementation packages do not drop straight into React/Next.js codebases.

- Do not copy its Vue/GlComponent markup literally into React + Tailwind stacks; extract the UX patterns and accessibility specs instead.
- Its dense DevSecOps navigation chrome and security-triage tables are too heavy for simple consumer products or lightweight marketing sites.
- Documentation covers `latin` technical English; Japanese DevSecOps localization needs careful handling of untranslated Git/CI terminology mixed with `です・ます調` explanations.

## Standout Patterns & Components
- **CI/CD Pipeline Graphs & Job Logs:** Clear visual hierarchy linking stage status badges, streaming terminal output, and retry triggers.
- **Scoped Settings & Permission Accordions:** Structured save-per-section forms preventing accidental overwrites in sprawling admin consoles.
- **Empty States & Onboarding Nudges:** Illustrated contextual empty states explaining how to configure a missing pipeline, security scanner, or integration.
- **Token & Pajamas Content Guidelines:** Action-oriented UI copy rules covering destructive confirmation modals, date timestamps, and truncation.

## AI Agent Pairing Notes
Study Pajamas when designing DevSecOps platforms, AI code-security scanners, workflow orchestration graphs, or deep SaaS settings trees. Translate its workflow patterns into React/Tailwind using `shadcnblocks` and Radix/TanStack Table primitives, paired with a clean technical `DESIGN.md` from `awesome-design-md`. For Japanese developer or enterprise IT tools, note that GitLab's Cluster 1 functional web snapshot (`scope: "public-web-css"`) already avoids negative tracking traps—still apply `locales/en-ja-token-priors.json` (`tech` medians) and `playbooks/cjk-jp-localization.md` (`head_lh: 1.40`, `body_lh >= 1.50` in dense tables, `1.60+` in docs).
