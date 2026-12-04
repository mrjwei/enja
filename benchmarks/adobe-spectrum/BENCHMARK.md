---
id: "adobe-spectrum"
name: "Spectrum"
name_ja: "Adobe Spectrum デザインシステム"
organization: "Adobe"
organization_ja: "アドビ"
url: "https://spectrum.adobe.com/"
status: "active"
last_verified: "2026-12-04"
provenance: "first-party-docs"
industry:
  - "enterprise-it"
  - "devtools-ai"
sub_sector: "creative-software"
ui_archetypes:
  - "data-intensive-console"
  - "ai-native-workspace"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "open-source-components"
  - "figma-kit"
scripts:
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "Adobe's cross-product design system combining multi-scale design tokens, desktop-to-touch ergonomics, and React Aria accessibility primitives."
summary_ja: "アドビ製品群を支えるデザインシステム。精密なデザイントークン階層、デスクトップからタッチ操作までを網羅するスケール設計、React Ariaによる高いアクセシビリティを備えています。"
keywords_ja:
  - "Adobe Spectrum"
  - "デザイントークン"
  - "クリエイティブツール"
  - "アクセシビリティ"
  - "React Aria"
ai_readiness:
  has_mcp: true
  has_agent_skill: true
  ai_docs_url: "https://github.com/adobe/spectrum-design-data"
---

## Why Benchmark This

Adobe Spectrum is a benchmark for engineering-grade token architecture and complex tool ergonomics. Built to unify desktop creative suites, browser workspaces, and mobile companion apps, it demonstrates how a single system can preserve keyboard speed and precision across vastly different viewport constraints. Its color system uses perceptually balanced contrast stops across light, dark, and darkest themes rather than arbitrary hex shades, ensuring icons, canvas overlays, and inspector panels remain legible against user-generated imagery. On the engineering side, React Spectrum and React Aria separate headless keyboard, focus, and screen-reader behavior from visual styling—making Spectrum one of the cleanest architectural models for accessible custom controls.

## Watch-Outs & Boundaries

Spectrum is calibrated for dense, expert-oriented creative and technical workspaces where compact toolbars, sliders, and multi-panel inspectors dominate. Transplanting its compact desktop spacing and muted neutral surfaces directly into casual consumer onboarding, marketing landing pages, or broad public portals can make interfaces feel overly technical and intimidating. Likewise, avoid copying its multi-theme contrast complexity if your product only ships a single light mode—start with semantic surface tokens before introducing full perceptual stop matrices.

## Standout Patterns & Components

- **Perceptual color & theme scales:** Tokenized light, dark, and darkest surface tiers engineered to keep tool chrome legible beside saturated creative content.
- **Desktop vs. touch scaling:** Dual-scale component metrics that automatically enlarge hit targets and padding on touch devices without changing component APIs.
- **React Aria headless primitives:** Decoupled state, keyboard navigation, and ARIA attributes for complex controls such as combo boxes, date pickers, and color sliders.
- **Pro-tool inspector & workspace patterns:** Compact property panels, numeric scrubbers, split views, and contextual action bars built for rapid manipulation.
- **Explicit token governance:** Clear separation between global palette values, alias semantic tokens, and component-level overrides.

## AI Agent Pairing Notes

Reference Spectrum when building canvas editors, AI creative studios, IDE-like inspectors, or multi-panel SaaS workbenches. Pair its architectural separation—headless behavior via React Aria or Radix UI plus semantic CSS variables—with a distinct brand skin from `awesome-design-md` or `DesignMD Library`, and compose page shells using `shadcnblocks`. If adapting a Spectrum-style inspector for Japanese creative or B2B users, apply `locales/en-ja-token-priors.json` (tech sector `jp_body_lh: 1.70`, `jp_head_lh: 1.40`, zero negative heading tracking) and `playbooks/cjk-jp-localization.md` so dense kanji panel labels do not clip or collide.
