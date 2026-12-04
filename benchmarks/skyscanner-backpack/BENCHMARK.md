---
id: "skyscanner-backpack"
name: "Backpack"
name_ja: "Backpack（Skyscanner デザインシステム）"
organization: "Skyscanner"
organization_ja: "Skyscanner（スカイスキャナー）"
url: "https://www.skyscanner.design/"
status: "active"
last_verified: "2026-12-04"
provenance: "first-party-docs"
industry:
  - "travel-hospitality"
sub_sector: "flight-travel-search"
ui_archetypes:
  - "consumer-mobile-first"
  - "complex-form-workflow"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "open-source-components"
  - "figma-kit"
scripts:
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "Skyscanner's cross-platform travel search design system unifying Web, iOS, and Android with expressive travel iconography, route/date pickers, and WCAG AA React components."
summary_ja: "Web・iOS・Androidを統合するSkyscannerの旅行検索デザインシステム。旅心を誘うアイコン群、高精度な日程・路線ピッカー、WCAG AA準拠のReact実装が特長。"
keywords_ja:
  - "Skyscanner"
  - "旅行検索UI"
  - "日程ピッカー"
  - "マルチプラットフォーム"
  - "コンシューマーUI"
---

## Why Benchmark This
Backpack is Skyscanner's mature, open-source cross-platform design system governing flight, hotel, and car-rental discovery across Web, iOS, and Android. Alongside `kiwi-orbit`, it is one of the strongest public references for high-volume travel metasearch—where flexible date calendars, multi-airport selectors, and live fare cards must stay fast and trustworthy on mobile screens.

- **Cross-Platform Parity:** Shares design tokens (`bpk-tokens`) and component APIs across React Web, iOS (Swift), and Android (Kotlin/Compose) with official Figma kits.
- **Travel-Specific Input Precision:** Polished date-range calendars with fare price-tier heatmaps, origin/destination swap controls, and traveler/cabin steppers.
- **Expressive Brand Warmth + Clarity:** Pairs Skyscanner's distinctive sky-blue palette and crisp travel iconography with high-contrast WCAG AA text legibility.
- **Scannable Fare Comparison Cards:** Cleanly separates outbound/return legs, layover badges, airline logos, and total booking prices.

## Watch-Outs & Boundaries
As verified on `2026-12-04`, `https://www.skyscanner.design/` resolves live to `/latest`, keeping this benchmark `active` alongside its iOS and Android repositories; note, however, that Skyscanner archived the public web repository (`Skyscanner/backpack`) in August 2026 and moved web component maintenance internal. Backpack is also heavily specialized for consumer travel metasearch and discovery funnels rather than enterprise back-office software or long-form publishing.

- Do not copy its price-heatmap calendars, promotional deal badges, or flight-card anatomy into non-travel B2B admin tools or healthcare workflows.
- Its internal SCSS/React package conventions (`@skyscanner/backpack-web`) carry bespoke styling tokens that may feel heavy inside Tailwind + shadcn/ui projects.
- Documentation covers `latin` travel interfaces; Japanese outbound/domestic travel sites must pair Backpack's search flow with `ふりがな` passenger entry and clear tax/fuel-surcharge (`燃油サーチャージ込`) breakdowns.

## Standout Patterns & Components
- **Price-Annotated Calendar Picker:** Responsive month grids showing cheapest/medium/high fare indicators directly inside date cells without cluttering touch targets.
- **Airport & Route Autosuggest:** Fast mobile drawers supporting multi-airport city groupings ("Tokyo (Any)") and recent search pills.
- **Flight Ticket & Deal Cards:** Perforated or structured summary cards balancing departure times, direct/stop badges, and CTA emphasis.
- **Accessible Bottom Sheets & Modals:** Keyboard- and screen-reader-safe mobile filter overlays for airline, departure window, and duration sorting.

## AI Agent Pairing Notes
Pair Backpack with `kiwi-orbit` whenever an AI agent builds flight/hotel search engines, dynamic date-range booking flows, or mobility fare aggregators. Implement modern responsive search headers and calendar drawers using `shadcnblocks` and Radix/React DayPicker primitives, styled via a crisp travel `DESIGN.md` from `awesome-design-md`. When localizing travel discovery into Japanese, apply `locales/en-ja-token-priors.json` (`tech` or `retail` medians) and `playbooks/cjk-jp-localization.md` so fare conditions use clear `です・ます調` wording and `body_lh >= 1.60` in policy drawers.
