---
id: "kiwi-orbit"
name: "Orbit"
name_ja: "Orbit（Kiwi.com デザインシステム）"
organization: "Kiwi.com"
organization_ja: "Kiwi.com"
url: "https://orbit.kiwi/"
status: "archived"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "travel-hospitality"
sub_sector: "travel-booking"
ui_archetypes:
  - "consumer-mobile-first"
  - "complex-form-workflow"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "content-guidelines"
  - "open-source-components"
  - "figma-kit"
scripts:
  - "latin"
  - "multilingual-rtl"
a11y_bar: "wcag-aa"
summary_en: "Kiwi.com's open-source travel booking design system featuring itinerary cards, baggage/fare selectors, multi-currency clarity, and strong i18n/RTL React components."
summary_ja: "Kiwi.comが公開する旅行予約向けデザインシステム。複雑な乗継旅程カード、手荷物・運賃選択、多通貨表示、多言語・RTL対応とReactコンポーネントが充実。"
keywords_ja:
  - "旅行予約UI"
  - "Kiwi Orbit"
  - "旅程カード"
  - "多言語・RTL"
  - "複雑フォーム"
---

## Why Benchmark This
Orbit is one of the strongest open-source benchmarks in travel tech, solving the notoriously complex problem of presenting multi-leg itineraries, dynamic baggage rules, layover risks, and multi-currency pricing cleanly on small mobile screens. Backed by React components, Figma kits, and thorough UX writing rules, it excels at turning stressful travel booking flows into calm, scannable choices.

- **Travel Itinerary & Fare Ergonomics:** Specialized timeline cards, airport-transfer badges, baggage weight icons, and seat/fare tier comparisons handle dense logistical constraints effortlessly.
- **Global i18n & RTL Engineering:** Built from day one for dozens of languages, varied currency lengths, and `multilingual-rtl` mirroring under WCAG AA standards.
- **Pragmatic Visual Clarity:** Crisp teal/slate hierarchy and high-contrast warning badges separate routine flight details from critical self-transfer or visa alerts.
- **End-to-End Documentation:** Connects design tokens, open-source `@kiwicom/orbit-components`, content guidelines, and Figma kits seamlessly.

## Watch-Outs & Boundaries
As verified on `2026-12-03`, `orbit.kiwi` fails DNS resolution, so this entry is marked `archived` even though its architectural patterns remain relevant for travel booking. Orbit's specialized travel-aggregator patterns—itinerary timelines, passenger passport fields, and upsell baggage drawers—do not generalize directly to enterprise analytics consoles or casual editorial blogs.

- Do not import its signature teal travel palette or airline-itinerary density into unrelated SaaS back-office tools without swapping brand tokens.
- In `data/measured-web-tokens.json` (`scope: "public-web-css"`), Kiwi.com's public web snapshot sits in Cluster 0 (`en-dominant-display`, `body_lh: 1.33`, `btn_radius: 6`); treat `body_lh: 1.33` as a tight marketing-page measurement rather than an acceptable body line-height for booking instructions or Japanese text.
- Passenger forms assume international Latin passport formatting; Japanese domestic travel apps must still add `ふりがな` and Japanese address helpers.

## Standout Patterns & Components
- **ItinerarySegment & Timeline Cards:** Scannable departure/arrival time blocks, duration pills, carrier logos, and expandable layover warnings.
- **ChoiceGroup & Fare Comparison Tiles:** Clean vertical and horizontal fare cards distinguishing included carry-on, refund rules, and price deltas.
- **Mobile-First Passenger Stepper & InputGroup:** Structured traveler-count selectors and combined phone/country-code inputs resilient to varied locale strings.
- **Multi-Currency & Localization Rules:** Consistent alignment and truncation safeguards when prices expand across yen, euros, and longer localized strings.

## AI Agent Pairing Notes
Pair Orbit with `skyscanner-backpack` whenever an AI agent designs flight, rail, hotel, or mobility booking funnels. Scaffold responsive itinerary cards and passenger forms using `shadcnblocks` and Radix primitives (or `@kiwicom/orbit-components` directly), styled with a tailored travel `DESIGN.md` from `awesome-design-md`. When localizing travel booking flows into Japanese, override Kiwi.com's `1.33` public-web `body_lh` via `locales/en-ja-token-priors.json` (`body_lh >= 1.60`, `head_lh: 1.40`) and `playbooks/cjk-jp-localization.md`, adding `ふりがな` and clear `です・ます調` cancellation terms.
