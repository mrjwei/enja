---
id: "ikyu-design-guideline"
name: "IKYU Design Guideline"
name_ja: "一休 デザインガイドライン"
organization: "Ikyu"
organization_ja: "株式会社一休"
url: "https://www.ikyu.co.jp/design_guideline"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "travel-hospitality"
sub_sector: "luxury-booking"
ui_archetypes:
  - "editorial-content"
  - "marketing-brand-system"
layers_covered:
  - "visual-tokens"
  - "content-guidelines"
  - "brand-philosophy"
scripts:
  - "cjk-ja"
a11y_bar: "unspecified"
summary_en: "Ikyu's compact Japanese luxury hospitality design guideline covering property photography art direction, concise editorial copywriting rules, and restrained visual tokens."
summary_ja: "高級宿泊・レストラン予約サービス「一休.com」のコンパクトな横断デザインガイドライン。物件写真のアートディレクション、簡潔な文章指針、抑制された上質さが特長。"
keywords_ja:
  - "一休.com"
  - "高級宿泊予約"
  - "写真ディレクション"
  - "日本語ライティング"
  - "ブランド体験"
---

## Why Benchmark This
IKYU Design Guideline is a refreshingly lean, high-taste Japanese benchmark showing that small design teams can create disproportionate brand consistency without a massive component portal. Built for Japan's premier luxury ryokan, hotel, and fine-dining booking platform, it focuses squarely on what elevates hospitality trust: photography curation, restrained tone, and visual poise.

- **Photography Art Direction:** Clear Do/Don't rules for architectural angles, lighting warmth, aspect ratios, and avoiding cluttered promotional text overlays on property photos.
- **Concise Japanese Hospitality Copy:** Emphasizes quiet refinement over noisy discount-banner hyperbole across editorial and booking summaries.
- **Restrained Visual Grammar:** Uses deep navy (`#1a4473`) and crisp white surfaces so architectural and culinary imagery supply the emotional richness.
- **Empirical Functional Convergence:** In `data/measured-web-tokens.json` (`scope: "public-web-css"`), Ikyu lands in Cluster 1 (`convergent-functional`, `body_lh: 1.6`, `body_ls: 0`, `head_ls: 0`, `scale_ratio: 2`, `btn_radius: 6`, `palt: true`), showing disciplined Japanese web typography.

## Watch-Outs & Boundaries
IKYU Design Guideline is a lightweight editorial and brand-cohesion manual rather than an interactive UI component kit or accessibility specification.

- Do not expect full booking-calendar code, complex checkout validation flows, or WCAG AA component audits (`a11y_bar: unspecified`) from this guideline alone.
- Avoid applying its quiet luxury restraint to high-urgency budget travel aggregators or dense enterprise admin dashboards where speed and dense comparison matter more than atmosphere.
- Pair its visual/editorial sensibility with stronger transactional booking systems (`skyscanner-backpack` or `kiwi-orbit`) for multi-step reservation workflows.

## Standout Patterns & Components
- **Property Photography Do/Don't Matrix:** Practical curation standards protecting visual calm across thousands of partner-supplied hotel and dining images.
- **Japanese Editorial Restraint & Copy Hygiene:** Consistent `です・ます調` hospitality voice avoiding pushy sales phrasing and eliminating `表記ゆれ` across accommodation amenities.
- **Japanese Web Typography Discipline:** Balanced `2.0x` scale ratio, `1.6` body line-height, `禁則処理` line breaks, and restrained `palt` application on headings (`head_ls: 0`).
- **Low-Chroma Luxury Palette:** High-trust navy primary paired with generous white space that frames photography like a print travel magazine.

## AI Agent Pairing Notes
Reference IKYU Design Guideline whenever an AI agent designs luxury hospitality, boutique commerce, curated real-estate, or Japanese editorial booking experiences. Pair its photography curation and Cluster 1 typography discipline with transactional booking components from `shadcnblocks` and `kiwi-orbit` / `skyscanner-backpack`, styled via a refined `DESIGN.md` from `awesome-design-md-jp`. Apply `locales/en-ja-token-priors.json` and `playbooks/cjk-jp-localization.md`—retaining `body_lh >= 1.60`, zero negative tracking, and `6px–8px` buttons—while adding explicit `郵便番号自動入力` and `ふりがな` support in guest reservation forms.
