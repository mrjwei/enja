---
id: "audi-ci"
name: "Audi CI"
name_ja: "Audi CI（コーポレートアイデンティティ）"
organization: "Audi"
organization_ja: "アウディ"
url: "https://styleguide.audi.com/"
status: "active"
last_verified: "2026-12-04"
provenance: "first-party-docs"
industry:
  - "mobility-automotive"
  - "industrial-hardware"
sub_sector: "automotive-brand-hmi"
ui_archetypes:
  - "omnichannel-physical"
  - "marketing-brand-system"
layers_covered:
  - "visual-tokens"
  - "open-source-components"
  - "brand-philosophy"
scripts:
  - "latin"
a11y_bar: "unspecified"
summary_en: "Audi's unified corporate identity bridging brand storytelling, corporate sound, in-vehicle HMI principles, and a React/Storybook UI component system."
summary_ja: "グラフィック、サウンド、車載HMI、WebのReact／Storybookコンポーネント群までを一貫して規定するアウディの統合ブランド＆デザインシステムです。"
keywords_ja:
  - "アウディ"
  - "車載HMI"
  - "ブランド体験"
  - "オムニチャネル"
  - "モビリティUI"
---

## Why Benchmark This

Audi CI stands out as a holistic corporate-identity benchmark that refuses to treat digital UI as separate from physical and sensory brand expression. Beyond standard web grids and typography, it unifies four-ring brand principles, motion behavior, corporate audio cues, embedded in-vehicle HMI guidance, and a production React/Storybook web library under one roof. For teams designing connected hardware, mobility services, or omnichannel brand ecosystems, Audi demonstrates how to maintain unmistakable brand coherence from showroom displays and instrument clusters down to responsive browser configurators.

## Watch-Outs & Boundaries

As verified on `2026-12-04`, the primary Audi brand styleguide portal is `active` at `https://styleguide.audi.com/`, whereas older CI endpoints (`audi.com/ci/en/renewed-brand.html`) and some technical component portals (`react.ui.audi`, HTTP 404) are no longer publicly reachable. Audi's visual language is steeped in German luxury-automotive restraint—stark monochrome surfaces, razor-sharp typography, and dramatic negative space. Do not copy its high-fashion contrast ratios, minimal chrome, or bespoke motion aesthetics into everyday B2B CRUD consoles, civic forms, or healthcare apps. Furthermore, its documentation carries no formal WCAG AA/AAA compliance commitment (`a11y_bar: unspecified`), and its HMI guidance reflects safety-critical automotive contexts rather than general enterprise software ergonomics.

## Standout Patterns & Components

- **Cross-modal brand architecture:** Synchronized guidelines spanning typography, photography, sound design, motion physics, and digital UI tokens.
- **Physical-to-digital HMI alignment:** Shared interaction principles bridging cockpit infotainment screens, dealer portals, and consumer web configurators.
- **React & Storybook component distribution:** Production web components packaged alongside visual design tokens for marketing and digital retail teams.
- **Precision layout grids:** Strict geometric proportions and high-contrast monochrome hierarchy engineered for automotive photography and technical specs.

## AI Agent Pairing Notes

Study Audi CI when architecting multi-sensory brand ecosystems, EV/mobility companion apps, or hardware-plus-web product suites where physical industrial design must echo in software. Extract its cross-modal governance structure rather than its luxury aesthetic, then pair with accessible `shadcnblocks` or Radix primitives when building functional customer portals. If localizing a mobility or automotive web configurator for Japan, consult `locales/en-ja-token-priors.json` (industry sector `jp_head_lh: 1.46`, `jp_body_lh: 1.60`, zero negative tracking) and `playbooks/cjk-jp-localization.md` so dense technical specs and vehicle trim labels stay legible under `禁則処理`.
