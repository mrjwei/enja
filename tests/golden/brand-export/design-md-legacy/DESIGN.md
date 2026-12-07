# DESIGN.md — Kanade Console

> Generated deterministically from `project-guardrails.yaml`, `registry.json`, `guardrails.json`, and `locales/en-ja-token-priors.json` (`scope: "public-web-css"`).

## 1. Visual Theme & Atmosphere

- **Project:** Kanade Console
- **Locale Mode:** `bilingual-en-ja`
- **Surface Scope:** `web-app`
- **Empirical Calibration Sector:** `tech` (`n_en = 219`, `n_jp = 122` matched snapshots)
- **Target Empirical Cluster:** Cluster 1 (`convergent-functional`, `54.0%` JP share: balanced leading, zero negative tracking, 4–6px control radius)
- **Anti-Pattern to Avoid:** Cluster 8 (`en-dominant-trap`, `8.8%` JP share) — tight `~1.12` heading line-height, negative heading tracking, and oversized `38–40px` marketing pills copied directly into functional UI.
- **Scope Caveat (`scope: "public-web-css"`):** Empirical CSS priors reflect public marketing and documentation sites (`n = 758`). Never apply marketing hero scale jumps directly to authenticated `web-app` product consoles.

### Pinned Reference Benchmarks

| ID | Name (EN / JA) | Status | Scripts | A11y Floor | AI Readiness | Reference URL |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |




## 2. Color Palette & Roles

All UI color values must reference W3C DTCG 2025.10 tokens in `tokens.dtcg.json` (enforced via Stylelint `color-no-hex` outside token files).

| Semantic Role | DTCG Token Path | Default Hex | Purpose & Contrast Floor |
| :--- | :--- | :--- | :--- |
| Canvas Background | `color.semantic.surface.canvas` | `#ffffff` | Primary page/panel surface |
| Subtle Surface | `color.semantic.surface.subtle` | `#f8fafc` | Secondary regions, zebra rows, sidebars |
| Primary Text | `color.semantic.text.primary` | `#0f172a` | Body copy and headings (`>= 15:1` on canvas) |
| Secondary Text | `color.semantic.text.secondary` | `#475569` | Captions, metadata, helper text (`>= 4.5:1` WCAG AA) |
| Primary Action | `color.semantic.accent.primary` | `#2b5fd9` | Primary buttons, active navigation (`>= 4.5:1` with white text) |
| Control Border | `color.semantic.border.control` | `#64748b` | Input/checkbox boundaries (`>= 3:1` WCAG 2.2 SC 1.4.11) |
| Hairline Divider | `color.semantic.border.subtle` | `#cbd5e1` | Non-interactive card and table gridlines |
| Focus Ring | `color.semantic.border.focus` | `#2b5fd9` | 2px–3px high-contrast keyboard focus outline |
| Status: Info / Success / Warning / Danger | `color.semantic.status.*` | `#0369a1` / `#15803d` / `#b45309` / `#b91c1c` | Always paired with explicit icon or text label (never color alone) |

- **Brand Palette:** Primary action and focus ring use the supplied brand color `#2b5fd9` (source: `design-md`); neutral and status roles stay on the starter scale.
- **EN↔JA Chromaticity Calibration:** Matched empirical priors show Japanese layouts lower saturated surface fill (`chromatic_share`: `0.388` EN → `0.298` JA) and lower mean chroma (`0.242` EN → `0.188` JA). Keep functional surfaces neutral and reserve high-chroma accents for primary actions and semantic alerts.

## 3. Typography Rules

Never port Latin display defaults 1:1 into Japanese UI. Multi-stroke kanji lack Latin ascenders, descenders, and word spaces, requiring explicit `:lang(ja)` calibration.

### Sector-Calibrated EN vs. `:lang(ja)` Baseline (`sector: tech`, `scope: "public-web-css"`)

| Parameter | EN Baseline | `:lang(ja)` Calibrated Target | Empirical Sector Evidence (`tech`) |
| :--- | :--- | :--- | :--- |
| Heading `line-height` | `1.16` | **`1.4`** (`1.35–1.50`) | `1.16` (EN) → `1.4` (JA) |
| Heading `letter-spacing` | `0em` to `-0.02em` | **`0em`** functional / `+0.02–0.05em` editorial | Negative tracking: `73.8%` EN → `6.1%` JA; Positive: `5.6%` EN → `49.1%` JA |
| Body Prose `line-height` | `1.5` | **`1.7`** (`>= 1.60`) | `1.5` (EN) → `1.7` (JA); `blh>=1.6`: `44.7%` → `63.1%` |
| Dense Table / Control `line-height` | `1.45–1.50` | **`1.5`** | Surface override for multi-row `web-app` tables & inputs |
| Display / Body Scale Ratio | `2x` | **`1.75x`** (max `28px`) | Web marketing median `3.5x` (EN) → `3.225x` (JA); capped for `web-app` |
| Font Weights Loaded | `400, 500, 600, 700` | **`400` (Regular) + `700` (Bold) only** | Tier-1 median `n_weights`: `3` (EN) → `2` (JA) |
| Line Measure (`max-inline-size`) | `55–75ch` | **`30–40em`** | Prevents eye fatigue across dense kana/kanji lines |

### Mandatory CJK Typography Rules

- **Zero Faux Italic:** Never set `font-style: italic` or `oblique` on `:lang(ja)` text; use weight `700` or `「鉤括弧」` for emphasis.
- **Kinsoku (`禁則処理`) & Safe Wrapping:** Set `line-break: strict; word-break: normal; overflow-wrap: break-word;` on `:lang(ja)` prose. Never use `word-break: break-all`, which splits embedded English terms mid-syllable.
- **Scoped `palt`:** Apply `font-feature-settings: "palt" 1;` strictly to headings, compact buttons, badges, and navigation tabs—never to long prose or numeric tables.
- **Tabular Numerals:** Apply `font-variant-numeric: tabular-nums;` to financial amounts, timestamps, IDs, and KPI tables.
- **Surface Scope Caveat:** Public-web medians (`scale_ratio`, hero sizing) apply only to `marketing` landing pages; `web-app` interfaces must keep `H1` compact (`20–28px`) and dense tables at `line-height: 1.50`.

```css
:root {
  --font-sans: Inter, system-ui, sans-serif;
  --lh-heading: 1.16;
  --lh-body: 1.5;
  --lh-body-dense: 1.5;
  --radius-control: 8px;
}

/* ja mode: overrides only script-dependent custom properties. */
:lang(ja) {
  --font-sans: Inter, "Hiragino Kaku Gothic ProN", "Hiragino Sans", "BIZ UDPGothic", "Noto Sans JP", "Yu Gothic UI", sans-serif;
  --lh-heading: 1.4;
  --lh-body: 1.7;
  font-family: var(--font-sans);
  line-break: strict;
  word-break: normal;
  overflow-wrap: break-word;
}

:lang(ja) :is(h1, h2, h3, h4) {
  line-height: var(--lh-heading);
  letter-spacing: 0em;
  font-weight: 700;
  font-feature-settings: "palt" 1;
}

:lang(ja) :is(p, li, dd) {
  line-height: var(--lh-body);
}

:lang(ja) :is(em, i, cite) {
  font-style: normal;
  font-weight: 700;
}
```

## 4. Component Stylings

- **Buttons & Primary Actions:** Enforce one primary high-emphasis action per decision region. Keep one control radius (`8px` by default) across both locales, avoiding `38px+` marketing pills inside `web-app` toolbars. Ensure minimum interactive target dimensions meet `>= 24x24px` (WCAG 2.2 SC 2.5.8) and `>= 44x44px` on primary/mobile controls.
- **Cards & Containers:** Prefer flat surfaces separated by `1px` subtle borders or whitespace over nested bordered cards inside cards.
- **Forms & Japanese IME Ergonomics:**
  - Always render persistent visible `<label>` elements above inputs (never placeholder-as-label).
  - Guard `Enter` key submission with `!event.isComposing` (and `compositionstart` / `compositionend` tracking) so IME kanji conversion never submits forms prematurely.
  - Auto-normalize `全角/半角変換` on blur for alphanumeric codes/amounts, support `ふりがな` where `五十音順` or banking transfers require it, assist 7-digit `郵便番号自動入力`, and disambiguate `和暦/西暦` dates.
  - Display inline field errors with `aria-invalid="true"` and an accessible error summary preserving all entered values.
- **Dialogs & Drawers:** Trap keyboard focus inside open modal dialogs, dismiss on `Escape` (unless explicit confirmation is required for unsaved destructive state), and restore focus to the invoking trigger on close.

## 5. Layout Principles

- **Spatial Scale:** Use a strict `4px` / `8px` spacing progression (`4, 8, 12, 16, 24, 32, 48px`) to reinforce visual proximity and group related controls cleanly.
- **Surface Density Discipline:** Keep `web-app` console regions compact without collapsing hit targets below WCAG minimums; keep `marketing` / `editorial-content` sections breathable with bounded measure (`55–75ch` EN, `30–40em` JA).
- **Semantic Landmarks & Logical CSS:** Structure pages with `<header>`, `<nav>`, `<main>`, and `<footer>` landmarks, a single sequential heading outline (`h1` -> `h2` -> `h3`), and CSS logical properties (`margin-inline`, `padding-block`, `max-inline-size`).

## 6. Depth & Elevation

- **Neutral Surface Layering:** Separate navigation rails, canvas, and raised panels via subtle tonal steps (`#ffffff` vs. `#f8fafc`) and `1px` borders rather than heavy drop shadows.
- **Floating Overlays Only:** Reserve elevation shadows (`elevation.shadow.popover`, `elevation.shadow.modal`) for popovers, menus, and modal dialogs.
- **Unobstructed Focus:** Sticky headers, toolbars, and floating footers must preserve scroll-padding so keyboard-focused elements remain unobscured (WCAG 2.2 SC 2.4.11).

## 7. Do's and Don'ts

### Active Project Guardrails (9 active)

#### Must (8)
- **`enforce-wcag-contrast-floors`** (color-and-contrast | `axe-core`): **Meet WCAG 2.2 AA contrast floors for text, UI components, and focus indicators** / テキスト・UI部品・フォーカス表示でWCAG 2.2 AAのコントラスト比基準を満たす — Enforce >= 4.5:1 contrast for normal text, >= 3:1 for large text, icons, and focus rings (WCAG 2.2 AA), and >= 7:1 AAA for civic/healthcare copy.
- **`never-convey-state-by-color-alone`** (color-and-contrast | `manual`): **Never convey status, errors, or interactive meaning by color alone** / エラーやステータス、リンク等の意味を色のみに依存して伝達しない — Pair every color-coded state—errors, badges, chart series, inline links, and active tabs—with text, icons, patterns, or underlines per WCAG 2.2 SC 1.4.1.
- **`token-only-color-declarations`** (color-and-contrast | `stylelint`): **Reference semantic color tokens only and ban raw hex or RGB literals in components** / コンポーネント実装での生16進数・RGB直書きを禁止し、セマンティックトークンを参照する — Disallow raw hex, RGB, and HSL literals outside central W3C DTCG token definitions; reference semantic surface, text, and border tokens everywhere.
- **`cjk-heading-leading-and-zero-negative-tracking`** (typography-and-cjk | `stylelint` `[cjk_override]`): **Raise :lang(ja) heading line-height to ~1.40 and forbid negative letter-spacing** / 日本語見出しの行間を約1.40へ引き上げ、ネガティブなletter-spacingを禁止する — Increase :lang(ja) heading line-height from Latin ~1.20 to 1.35-1.45 and strip all negative letter-spacing on CJK headings.
- **`cjk-kinsoku-line-breaking-and-scoped-palt`** (typography-and-cjk | `stylelint` `[cjk_override]`): **Enforce Japanese kinsoku line-breaking and scope proportional palt to headings and compact UI** / 日本語の禁則処理（line-break: strict）を徹底し、paltは見出しや短文UIのみに限定する — Apply JLREQ kinsoku rules (line-break: strict, overflow-wrap: break-word) without word-break: break-all, and restrict palt strictly to headings and buttons.
- **`cjk-two-weight-ceiling-and-no-faux-italic`** (typography-and-cjk | `stylelint` `[cjk_override]`): **Cap CJK font weights at 400/700, ban faux italic, and provide cross-OS fallback stacks** / 和文フォントウェイトは400/700の2種に制限し、擬似イタリック禁止とOS別フォールバックを設定する — Restrict CJK webfonts to Regular (400) and Bold (700), forbid italic/oblique styling on CJK glyphs, and declare cross-OS Japanese gothic stacks.
- **`readable-measure-and-body-line-height`** (typography-and-cjk | `stylelint` `[cjk_override]`): **Maintain readable line measure and calibrated body line-height across EN and JA prose** / 英語・日本語それぞれの本文行長と実証データに基づく適切な行間を維持する — Set English body prose to 1.5-1.6 line-height (55-75ch) and raise :lang(ja) prose to 1.65-1.80 (30-40em), reserving 1.45-1.50 for dense data tables.
- **`tabular-nums-for-numeric-data`** (typography-and-cjk | `grep`): **Apply tabular-nums and consistent alignment to numeric tables and live counters** / 数値テーブルやリアルタイム指標にtabular-nums（等幅数字）と右揃えを適用する — Set font-variant-numeric: tabular-nums (with right-alignment for comparable columns) on financial data, timestamps, and counters to prevent column jitter.

#### Should (1)
- **`restrained-neutral-surface-layering`** (color-and-contrast | `manual` `[cjk_override]`): **Use restrained low-chroma neutral surfaces so dense UI and kanji strokes breathe** / 低彩度のニュートラル背景階層を保ち、高密度UIや漢字の視認性を確保する — Build functional interfaces on 2-3 low-chroma neutral surface layers and reserve saturated hues for accents and status, matching lower JA chromaticity priors.

#### Avoid (0)
_None_

### Documented Exceptions (0)

_None documented in manifest._

## 8. Responsive Behavior

- **Reflow & Zoom (WCAG 2.2 SC 1.4.10 & SC 1.4.12):** All layouts must reflow cleanly down to `320px` CSS width and survive `200%` browser zoom + text-spacing overrides without horizontal page scroll or clipped labels.
- **Touch & Pointer Parity:** Primary mobile/tablet controls use `>= 44x44px` targets with adequate spacing; any drag-and-drop interaction must expose a single-pointer button/menu alternative (WCAG 2.2 SC 2.5.7).
- **Reduced Motion:** Wrap non-essential transitions and animations in `@media (prefers-reduced-motion: reduce)` collapsing durations to `0ms`.

## 9. Agent Prompt Guide

Use the following instructions when prompting an AI coding agent to implement or audit UI against this specification:

1. **Consume Generated Artifacts Together:** Load this `DESIGN.md` alongside `tokens.dtcg.json` (W3C DTCG 2025.10) as the single source of styling truth. Never hardcode raw hex literals in components.
2. **Enforce Bilingual `:lang(ja)` Calibration:** Preserve all CSS overrides in Section 3 (`head_lh: 1.4`, `letter-spacing: 0em`, `body_lh: 1.7` prose / `1.5` dense tables, `400/700` weights, `line-break: strict`, scoped `palt`, `!event.isComposing` IME guard).
3. **Run Automated Verification Gates:**
   - Query task-specific guardrails: `npm run query:guardrails -- --surface web-app --json`
   - Lint CSS with `templates/stylelint-cjk-guardrails.json`.
   - Audit rendered states (initial load, `:lang(ja)`, dialog open/close, form validation errors, keyboard focus) with `templates/playwright-a11y.spec.ts` (`@axe-core/playwright` tags `wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa`).
4. **Complete Manual Accessibility Sign-Off:** Automated scans cover only a subset of accessibility criteria (~57% by volume in a Deque Systems study). Verify keyboard-only flows, Japanese IME composition, and screen-reader announcements before release.
5. **Attribution & Clean-Room Note:** Generated structure follows MIT-licensed starter tooling from `design-system-benchmarks`; referenced benchmark trademarks belong to their respective owners and Japan Digital Agency (DADS) references carry PDL 1.0 attribution without implying endorsement.
