---
id: "freee-brand-site"
name: "freee Brand Site"
name_ja: "freee ブランドサイト"
organization: "freee"
organization_ja: "freee株式会社"
url: "https://brand.freee.co.jp/"
status: "restricted"
last_verified: "2026-12-03"
provenance: "brand-only"
industry:
  - "fintech-banking"
  - "enterprise-it"
sub_sector: "accounting-brand"
ui_archetypes:
  - "marketing-brand-system"
  - "omnichannel-physical"
layers_covered:
  - "brand-philosophy"
scripts:
  - "cjk-ja"
a11y_bar: "unspecified"
summary_en: "freee's corporate brand portal articulating visual identity, voice, and Japanese SME positioning; marked restricted/gated for external public access compared to open-source Vibes."
summary_ja: "スモールビジネス向けクラウド会計freeeのブランド指針ポータル。思想やトーン＆マナーを規定する一方、一般公開は一部制限されており実装面はVibesと対になります。"
keywords_ja:
  - "freee"
  - "ブランド指針"
  - "B2Bフィンテック"
  - "スモールビジネス"
  - "日本語トーン"
---

## Why Benchmark This
freee Brand Site captures the corporate voice and brand philosophy behind Japan's flagship cloud accounting and HR platform for small businesses. Read alongside its open-source product system (`freee-vibes`), it illustrates how a Japanese fintech company separates high-level brand storytelling from operational SaaS UI components.

- **Approachable Japanese B2B Positioning:** Replaces intimidating traditional accounting jargon with energetic, empowering language tailored to sole proprietors and SMB founders.
- **Cohesive Brand Blue & Visual Identity:** Anchors corporate communications around signature cobalt blue (`#2864f0`-aligned) clarity and clean geometric layouts.
- **Clear Brand vs. Product Boundary:** Complements `freee-vibes` by focusing on brand mission, logo discipline, and external communications rather than form inputs.
- **Empirical Japanese Web Alignment:** In `data/measured-web-tokens.json` (`scope: "public-web-css"`), freee's public web footprint sits in Cluster 1 (`convergent-functional`, `body_lh: 1.5`, `btn_radius: 8`, `palt: false`), demonstrating balanced EN/JA functional convergence.

## Watch-Outs & Boundaries
The primary URL (`https://brand.freee.co.jp/`) is flagged `restricted` (access-gated or partner/internal-scoped) and is `brand-only`.

- Do not assume AI agents or external contributors can inspect full pages on `brand.freee.co.jp` directly; use `freee-vibes` (`https://vibes.freee.co.jp/`) for open-source UI components and accessibility patterns.
- Accessibility specifications are `unspecified` at the brand portal level—rely on `freee-vibes` for WCAG AA/AAA product standards.
- Do not mix marketing campaign headlines with high-density accounting ledger ergonomics.

## Standout Patterns & Components
- **SMB-Friendly Japanese Brand Voice:** Warm yet credible `です・ます調` Japanese copy that avoids bureaucratic `表記ゆれ` while welcoming non-accountants.
- **Japanese Web Typography Discipline:** Measured public web CSS avoids negative letter-spacing (`body_ls: 0`, `head_ls: 0`), preserves clean `禁則処理` wrapping, and skips aggressive `palt` distortion.
- **Logo & Corporate Color Rules:** Structured guidance governing brand mark clearspace and corporate blue usage across campaigns.
- **Dual-System Governance Model:** Clean handoff separating corporate brand portals (`freee-brand-site`) from product engineering (`freee-vibes`).

## AI Agent Pairing Notes
Reference `freee-brand-site` only for high-level Japanese SMB brand positioning and corporate identity context—always pair it with `freee-vibes` for actual React/UI architecture and accessibility. When building Japanese B2B fintech marketing or onboarding pages, extract visual inspiration via `awesome-design-md-jp`, scaffold layouts with `shadcnblocks`, and calibrate typography using `locales/en-ja-token-priors.json` (`finance` sector medians: `jp_body_lh: 1.50`, `jp_head_lh: 1.29–1.40`) and `playbooks/cjk-jp-localization.md`. Note that its `measured_web_tokens` entry reflects `scope: "public-web-css"` and must not substitute for in-app accounting UX rules.
