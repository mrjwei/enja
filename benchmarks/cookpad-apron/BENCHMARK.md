---
id: "cookpad-apron"
name: "Apron"
name_ja: "クックパッド デザインシステム「Apron」"
organization: "Cookpad"
organization_ja: "クックパッド"
url: "https://www.figma.com/community/file/847372282968994272"
status: "figma-only"
last_verified: "2026-12-03"
provenance: "figma-community"
industry:
  - "media-publishing"
  - "commerce-retail"
sub_sector: "consumer-recipe-app"
ui_archetypes:
  - "consumer-mobile-first"
  - "editorial-content"
layers_covered:
  - "visual-tokens"
  - "figma-kit"
scripts:
  - "cjk-ja"
a11y_bar: "unspecified"
summary_en: "Cookpad's third-generation Figma Community design system uniting iOS, Android, and Web visual tokens for high-readability Japanese consumer recipe and lifestyle apps."
summary_ja: "クックパッドの第3世代デザインシステム「Apron」のFigma公開キット。iOS・Android・Webを横断し、日本の生活者向けレシピ＆メディアUIのトークン設計が学べます。"
keywords_ja:
  - "クックパッド"
  - "Apron"
  - "Figmaキット"
  - "コンシューマーUI"
  - "日本語タイポグラフィ"
---

## Why Benchmark This

Apron represents the third evolutionary iteration of Cookpad's product design system (following earlier Sara and Citrus generations), distilled into a clean, inspectable Figma Community kit. It is a strong Japanese consumer reference for how a high-traffic lifestyle and recipe platform harmonizes warm, appetizing editorial warmth with fast mobile utility across iOS, Android, and Web. Designers can examine how semantic color roles, neutral surface tiers, iconography, and mobile-friendly touch targets work together to keep dense user-generated content—ingredients, step photos, and cooking timers—scannable in real kitchen environments.

## Watch-Outs & Boundaries

Because Apron is published strictly as a `figma-only` community artifact without a live public documentation portal or maintained npm component package, AI coding agents cannot auto-fetch semantic docs or CSS tokens from a web URL—human inspection in Figma is required. It also carries no formal WCAG certification (`a11y_bar: unspecified`), so orange brand accents on warm off-white surfaces should be contrast-checked carefully before shipping. In addition, its `measured_web_tokens` entry (`scope: "public-web-css"`, Cluster 1, `body_lh: 1.5`, `body_ls: -0.025`, `head_ls: -0.024`) reflects legacy public site CSS with negative tracking that should not be copied literally.

## Standout Patterns & Components

- **Cross-platform consumer token parity:** Shared color, spacing, and typography definitions mapped across iOS, Android, and responsive Web surfaces.
- **Warm editorial surface hierarchy:** Neutral canvas backgrounds (`#f8f6f2`-style warmth) designed to make food photography pop without harsh glare.
- **Japanese mobile scannability:** Compact recipe card rhythms, step badges, and readable Japanese line wrapping respecting `禁則処理` and consistent `表記ゆれ` prevention across ingredient units.
- **Kitchen-friendly touch targets:** Generous button sizing (`8px` radius) and clear active states suited for quick one-handed mobile scrolling.

## AI Agent Pairing Notes

Use Apron alongside `digital-agency-jp` or `cyberagent-spindle` when designing Japanese consumer lifestyle, food, or UGC media apps that need Figma-level visual warmth. Export its color and spacing decisions manually into a `DESIGN.md` spec via `awesome-design-md-jp`, then scaffold Web UI with `shadcnblocks`. Crucially, do NOT inherit the negative letter-spacing seen in Cookpad's `measured_web_tokens` (`body_ls: -0.025`, `head_ls: -0.024`): override with `locales/en-ja-token-priors.json` (food sector `jp_body_lh: 1.60`, `jp_head_lh: 1.40`, `head_ls >= 0`) and `playbooks/cjk-jp-localization.md` to preserve clean kanji spacing and `です・ます調` consistency.
