---
id: "qiita-vi-components"
name: "Qiita VI Components"
name_ja: "Qiita VI コンポーネント"
organization: "Qiita"
organization_ja: "Qiita株式会社"
url: "https://www.figma.com/file/W690Q8JPidUJdlvDfEabct/Qiita-VI---Compornents"
status: "figma-only"
last_verified: "2026-12-03"
provenance: "figma-community"
industry:
  - "media-publishing"
  - "devtools-ai"
sub_sector: "developer-community"
ui_archetypes:
  - "editorial-content"
layers_covered:
  - "figma-kit"
  - "brand-philosophy"
scripts:
  - "cjk-ja"
a11y_bar: "unspecified"
summary_en: "Qiita's public Figma Visual Identity kit illustrating brand assets, signature green tokens, and article-card foundations for Japan's developer knowledge-sharing platform."
summary_ja: "日本最大級のエンジニア向け技術情報共有サービスQiitaの公開Figma VIキット。ブランドカラーや技術記事コミュニティ向けの基本ビジュアル要素を確認できます。"
keywords_ja:
  - "Qiita"
  - "技術メディア"
  - "エンジニアコミュニティ"
  - "Figmaキット"
  - "ビジュアルアイデンティティ"
---

## Why Benchmark This

Qiita VI Components provides a concise Figma-level reference for Japan's leading developer article-sharing community. While far smaller than full engineering suites like `github-primer`, it illustrates how a Japanese technical media brand establishes recognizable visual identity tokens—anchored around signature Qiita Green (`#55c500`) and calm light-gray reading canvases—for technical articles, tags, and community badges.

- **Japanese Developer-Media Context:** Tailored specifically to `cjk-ja` technical blogging where Japanese prose interleaves constantly with English code blocks, library tags, and terminal snippets.
- **Clean VI Component Scope:** Packages logos, brand color swatches, and lightweight visual-identity templates inside an accessible Figma Community file.
- **Empirical Functional Reading Web Posture:** In `data/measured-web-tokens.json` (`scope: "public-web-css"`), Qiita's live web platform sits in Cluster 1 (`convergent-functional`, `body_lh: 1.8`, `body_ls: 0`, `head_ls: 0`, `btn_radius: 4`, `palt: false`), reflecting highly legible Japanese technical reading rhythm.
- **Calm Surface Hierarchy:** Muted `#f5f6f6` canvas grays let article titles, Markdown headings, and syntax-highlighted code blocks command focus.

## Watch-Outs & Boundaries

Qiita VI Components is strictly a `figma-only` Visual Identity (VI) snapshot—not an interactive product design system, React component library, or WCAG accessibility specification (`a11y_bar: unspecified`). Do not expect full article editors, comment-thread logic, or keyboard navigation specs from this Figma link. Also verify contrast carefully when placing white text on Qiita's bright `#55c500` brand green, as vibrant lime-greens frequently fail WCAG AA text contrast thresholds without darker accessible variants.

## Standout Patterns & Components

- **Developer Community VI Tokens:** Signature brand greens paired with restrained neutral reading surfaces (`#f5f6f6`) suited to long-form technical tutorials.
- **Japanese Tech-Article Typography (Cluster 1):** Measured public-web CSS preserves generous `body_lh: 1.8`, zero negative tracking, `4px` crisp corners, and clean `禁則処理` wrapping around inline code.
- **Consistent Technical Microcopy:** Clear `です・ます調` community prompts and consistent `表記ゆれ` management across tag taxonomies and contribution badges.
- **Lightweight Brand Lockups:** Practical logo clearspace and badge framing for community events and technical posts.

## AI Agent Pairing Notes

Pair Qiita VI Components with `cyberagent-spindle` (for Japanese media accessibility) and `github-primer` (for code blocks, diffs, and developer UX) whenever an AI agent builds a Japanese engineering blog, AI prompt-sharing hub, or developer community portal. Scaffold interactive article feeds and Markdown views with `shadcnblocks` and Radix primitives, styled via a crisp `DESIGN.md` from `awesome-design-md-jp`. Maintain Qiita's Cluster 1 public-web reading comfort (`body_lh: 1.7–1.8`, `btn_radius: 4px`, zero negative tracking) alongside `locales/en-ja-token-priors.json` and `playbooks/cjk-jp-localization.md`.
