---
id: "uber-base-web"
name: "Base Web"
name_ja: "Base Web（Uber デザインシステム）"
organization: "Uber"
organization_ja: "Uber（ウーバー）"
url: "https://baseweb.design/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "mobility-automotive"
  - "commerce-retail"
sub_sector: "on-demand-mobility"
ui_archetypes:
  - "consumer-mobile-first"
  - "data-intensive-console"
layers_covered:
  - "visual-tokens"
  - "open-source-components"
  - "figma-kit"
scripts:
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "Uber's React-first design system uniting sharp black-and-white minimalism, fine-grained component Overrides APIs, and accessible mobility/marketplace UI primitives."
summary_ja: "Uberが公開するReact中心のデザインシステム。シャープな白黒基調のミニマリズム、柔軟なOverrides API、モビリティやオンデマンド配送向けUI部品が特長。"
keywords_ja:
  - "Uber Base Web"
  - "モビリティUI"
  - "Reactコンポーネント"
  - "ミニマルデザイン"
  - "オンデマンド"
---

## Why Benchmark This
Base Web (`baseui`) is Uber's open-source React component system serving everything from rider/eater web portals to fleet-operations and restaurant-partner consoles. Architecturally famous for its composable `Overrides` API, it shows how teams can enforce strict accessibility and interaction mechanics while letting sub-products customize individual DOM sub-elements cleanly.

- **Granular `Overrides` Architecture:** Every component exposes structured override hooks for props, styles, and sub-components—avoiding brittle prop explosion.
- **Sharp Monochrome Authority:** Relies on high-contrast black, white, and subtle slate surfaces (`#000000` / `#ffffff`) with restrained blue/green status cues that keep maps and photos dominant.
- **Mobility & Marketplace Controls:** Includes battle-tested phone-number country pickers, address/route steppers, time/date range selectors, and mobile drawers.
- **WCAG AA Accessibility Built-In:** Strong keyboard navigation, ARIA attributes, and focus management across complex interactive controls like comboboxes and data grids.

## Watch-Outs & Boundaries
Base Web's opinionated `Styletron` CSS-in-JS runtime and Uber's stark black-and-white visual signature require careful evaluation before adoption.

- Do not pull `baseui` + `styletron-react` blindly into a Tailwind CSS / Next.js App Router codebase—borrow its `Overrides` composition philosophy and monochrome restraint while implementing with Radix/shadcn.
- In `data/measured-web-tokens.json` (`scope: "public-web-css"`), Uber's public site sits in Cluster 4 (`pill-consumer`, `btn_radius: 40`, `scale_ratio: 3.25`, `body_lh: 1.5`); distinguish marketing pill CTAs from Base Web's sharper rectangular in-app controls.
- Documentation targets `latin` interfaces; Japanese mobility apps need `郵便番号自動入力` alongside map pin drop, `ふりがな`, and `禁則処理`-safe fare breakdowns.

## Standout Patterns & Components
- **`Overrides` Composition Pattern:** Clean separation of behavioral state from visual slot overrides (`Root`, `ControlContainer`, `Dropdown`).
- **International Phone & Address Inputs:** Flag-indexed country dialing pickers and structured location-entry bars resilient to global formats.
- **High-Contrast Stepper & Progress Timeline:** Stark, unmistakable black-and-white progress trackers ideal for real-time dispatch and trip states.
- **Accessible PinCode, Slider & DataTable:** Responsive enterprise/dispatch widgets built alongside consumer touch controls.

## AI Agent Pairing Notes
Study Base Web when building on-demand mobility platforms, dispatch/fleet dashboards, or minimalist React component libraries needing clean slot customization. Implement UI sections cleanly in Tailwind/React via `shadcnblocks` and Radix primitives paired with a high-contrast monochrome `DESIGN.md` from `awesome-design-md`. When localizing mobility or dispatch apps for Japan, apply `locales/en-ja-token-priors.json` (`tech` or `retail` medians) and `playbooks/cjk-jp-localization.md`—preserving `head_lh: 1.40`, `body_lh >= 1.60` for ride/policy copy, and `全角/半角変換` on phone/card inputs.
