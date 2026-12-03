---
id: "cultureamp-kaizen"
name: "Kaizen"
name_ja: "Culture Amp「Kaizen」デザインシステム"
organization: "Culture Amp"
organization_ja: "カルチャーアンプ"
url: "https://cultureamp.design/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "enterprise-it"
sub_sector: "hr-people-analytics"
ui_archetypes:
  - "data-intensive-console"
  - "complex-form-workflow"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "content-guidelines"
  - "open-source-components"
scripts:
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "Culture Amp's HR and people-analytics design system blending empathetic B2B tone-of-voice guidance with approachable data visualization and survey workflow components."
summary_ja: "従業員エンゲージメントSaaS「Culture Amp」のデザインシステム。B2B業務画面に温かみのあるトーン＆ボイス指針と、わかりやすいデータ可視化・調査フォーム群を融合しています。"
keywords_ja:
  - "Culture Amp"
  - "Kaizen"
  - "HRテック"
  - "データ可視化"
  - "B2B SaaS"
---

## Why Benchmark This

Kaizen is a prime Western benchmark for human-centered HR, performance management, and people-analytics software—serving as an insightful counterpart to Japan's SmartHR Design System. Where many B2B analytics suites feel sterile and clinical, Kaizen balances structured data visualization and enterprise survey workflows with warm, empathetic content design. Its open-source component library and token guidance demonstrate how to present sensitive workplace feedback, engagement scores, and coaching prompts with clarity, WCAG AA accessibility, and psychological safety rather than cold spreadsheet aesthetics.

## Watch-Outs & Boundaries

Kaizen's warm illustrative accents, rounded friendly cards, and coaching-oriented copy are calibrated specifically for HR, people-ops, and organizational-development workflows. Avoid transplanting its soft emotional tone into high-velocity financial trading desks, security incident consoles, or legal compliance tools where terse neutrality is expected. Also inspect package maintenance cadence before taking direct npm dependencies—treat its pattern and content architecture as the primary transferable asset.

## Standout Patterns & Components

- **Empathetic B2B content guidelines:** Voice and tone guidance for sensitive HR moments—delivering survey benchmarks, performance reviews, and action plans constructively.
- **Approachable data visualization:** Clean scorecards, benchmark comparison bars, and sentiment breakdowns engineered to be readable by non-analyst managers.
- **Guided survey & review workflows:** Multi-step rating forms, clear progress signposting, and inline guidance that reduce respondent fatigue.
- **Accessible WCAG AA primitives:** Well-structured modals, banners, filter bars, and focus management tailored for daily SaaS productivity.

## AI Agent Pairing Notes

Pair Kaizen with `smarthr-design-system` when benchmarking HRTech, employee-experience, or organizational-analytics SaaS across English and Japanese markets. Use Kaizen for English empathetic microcopy and manager-friendly chart hierarchy, then implement UI layouts with `shadcnblocks` and a customized `DESIGN.md` token preset from `awesome-design-md`. When localizing Kaizen-style HR dashboards into Japanese, cross-check `locales/en-ja-token-priors.json` (Cluster 1 functional baselines: `head_lh: 1.38–1.40`, `body_lh: 1.55–1.60`, `btn_radius: 4–6px`) and `playbooks/cjk-jp-localization.md` to maintain polite `です・ます調` survey phrasing and avoid `表記ゆれ` across HR terminology.
