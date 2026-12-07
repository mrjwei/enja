---
version: "alpha"
name: "Kanade Console"
description: "Starter design system for Kanade Console (bilingual-en-ja, web-app)."
colors:
  primary: "#2b5fd9"
  secondary: "#6b7a99"
  surface: "#ffffff"
  surface-subtle: "#f8fafc"
  surface-muted: "#f1f5f9"
  text: "#0f172a"
  text-secondary: "#475569"
  on-primary: "#ffffff"
  border-subtle: "#cbd5e1"
  border-control: "#64748b"
  focus: "#2b5fd9"
  info: "#0369a1"
  success: "#15803d"
  warning: "#b45309"
  danger: "#b91c1c"
typography:
  heading:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "32px"
    fontWeight: 600
    lineHeight: 1.16
    letterSpacing: "-0.02rem"
  heading-ja:
    fontFamily: "Inter, Hiragino Kaku Gothic ProN, Hiragino Sans, BIZ UDPGothic, Noto Sans JP, Yu Gothic UI, sans-serif"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "0rem"
  body:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0rem"
  body-ja:
    fontFamily: "Inter, Hiragino Kaku Gothic ProN, Hiragino Sans, BIZ UDPGothic, Noto Sans JP, Yu Gothic UI, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.7
    letterSpacing: "0rem"
  bodyDense:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0rem"
  bodyDense-ja:
    fontFamily: "Inter, Hiragino Kaku Gothic ProN, Hiragino Sans, BIZ UDPGothic, Noto Sans JP, Yu Gothic UI, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0rem"
rounded:
  control: "8px"
  card: "8px"
  full: "9999px"
spacing:
  space-1: "4px"
  space-2: "8px"
  space-3: "12px"
  space-4: "16px"
  space-6: "24px"
  space-8: "32px"
  space-12: "48px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "{spacing.space-3}"
  button-secondary:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.text}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "{spacing.space-3}"
  card:
    backgroundColor: "{colors.surface-subtle}"
    textColor: "{colors.text}"
    rounded: "{rounded.card}"
    padding: "{spacing.space-4}"
  text-field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "{spacing.space-3}"
  helper-text:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-secondary}"
    typography: "{typography.bodyDense}"
  divider:
    backgroundColor: "{colors.border-subtle}"
  control-border:
    backgroundColor: "{colors.border-control}"
  focus-ring:
    backgroundColor: "{colors.focus}"
  badge-info:
    backgroundColor: "{colors.info}"
    textColor: "{colors.on-primary}"
    typography: "{typography.bodyDense}"
    rounded: "{rounded.full}"
  badge-success:
    backgroundColor: "{colors.success}"
    textColor: "{colors.on-primary}"
    typography: "{typography.bodyDense}"
    rounded: "{rounded.full}"
  badge-warning:
    backgroundColor: "{colors.warning}"
    textColor: "{colors.on-primary}"
    typography: "{typography.bodyDense}"
    rounded: "{rounded.full}"
  badge-danger:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.on-primary}"
    typography: "{typography.bodyDense}"
    rounded: "{rounded.full}"
---

# Kanade Console

## Overview

Starter design system for **Kanade Console**. Locale mode: `bilingual-en-ja`; surface: `web-app`. Values are calibrated from public-web CSS measurements and open standards (WCAG 2.2, W3C DTCG, JLREQ); treat them as a starting point, not a verdict about your product.

## Colors

`primary` marks the main action and `focus` the keyboard ring. `surface*` and `text*` form the neutral scale; `info`, `success`, `warning` and `danger` are status colors and must always be paired with an icon or text label, never color alone.

## Typography

One sans family drives the whole UI. Headings use `heading`, running text `body`, and dense tables or single-line controls `bodyDense`.

Typography tokens with a `-ja` suffix (for example `body-ja`) carry the Japanese values for script-dependent properties only: font stack, line height and letter spacing. Apply them under `:lang(ja)`; every other token is shared by both languages.

```css
:lang(ja) {
  line-break: strict;
  word-break: normal;
}
```

Keep 禁則処理 (line-breaking prohibitions) on, avoid negative letter spacing on Japanese text, and never synthesize italics.

## Layout

Spacing follows the `space-*` scale (a 4px base). Keep Japanese prose to a comfortable measure (about 40rem) and give touch targets at least 24px, preferring 44px on mobile.

## Elevation & Depth

Use two levels only: a popover shadow for transient surfaces and a stronger one for modals. Prefer borders over shadows for static grouping.

## Shapes

One shared control radius (`rounded.control`) applies to buttons, fields and selects so mixed-script labels never sit in different silhouettes. Use `rounded.full` only for pills and avatars.

## Motion & Micro-interaction

Transitions run 120-200ms and drop to 0ms when the user asks for reduced motion.

## Voice & Content Strategy

Write Japanese in です・ます調 for product UI, keep 表記ゆれ (spelling variants) consistent through a shared glossary, and keep English labels short enough to survive translation.

## Components

Starter components bind the tokens above: buttons, `card`, `text-field`, `helper-text`, `divider`, `focus-ring` and status `badge-*` chips. Extend them with your own variants rather than overriding token values inline.

## Do's and Don'ts

### Do

- **Raise :lang(ja) heading line-height to ~1.40 and forbid negative letter-spacing** / 日本語見出しの行間を約1.40へ引き上げ、ネガティブなletter-spacingを禁止する (`cjk-heading-leading-and-zero-negative-tracking`): Increase :lang(ja) heading line-height from Latin ~1.20 to 1.35-1.45 and strip all negative letter-spacing on CJK headings.
- **Enforce Japanese kinsoku line-breaking and scope proportional palt to headings and compact UI** / 日本語の禁則処理（line-break: strict）を徹底し、paltは見出しや短文UIのみに限定する (`cjk-kinsoku-line-breaking-and-scoped-palt`): Apply JLREQ kinsoku rules (line-break: strict, overflow-wrap: break-word) without word-break: break-all, and restrict palt strictly to headings and buttons.
- **Cap CJK font weights at 400/700, ban faux italic, and provide cross-OS fallback stacks** / 和文フォントウェイトは400/700の2種に制限し、擬似イタリック禁止とOS別フォールバックを設定する (`cjk-two-weight-ceiling-and-no-faux-italic`): Restrict CJK webfonts to Regular (400) and Bold (700), forbid italic/oblique styling on CJK glyphs, and declare cross-OS Japanese gothic stacks.
- **Meet WCAG 2.2 AA contrast floors for text, UI components, and focus indicators** / テキスト・UI部品・フォーカス表示でWCAG 2.2 AAのコントラスト比基準を満たす (`enforce-wcag-contrast-floors`): Enforce >= 4.5:1 contrast for normal text, >= 3:1 for large text, icons, and focus rings (WCAG 2.2 AA), and >= 7:1 AAA for civic/healthcare copy.
- **Never convey status, errors, or interactive meaning by color alone** / エラーやステータス、リンク等の意味を色のみに依存して伝達しない (`never-convey-state-by-color-alone`): Pair every color-coded state—errors, badges, chart series, inline links, and active tabs—with text, icons, patterns, or underlines per WCAG 2.2 SC 1.4.1.
- **Maintain readable line measure and calibrated body line-height across EN and JA prose** / 英語・日本語それぞれの本文行長と実証データに基づく適切な行間を維持する (`readable-measure-and-body-line-height`): Set English body prose to 1.5-1.6 line-height (55-75ch) and raise :lang(ja) prose to 1.65-1.80 (30-40em), reserving 1.45-1.50 for dense data tables.
- **Apply tabular-nums and consistent alignment to numeric tables and live counters** / 数値テーブルやリアルタイム指標にtabular-nums（等幅数字）と右揃えを適用する (`tabular-nums-for-numeric-data`): Set font-variant-numeric: tabular-nums (with right-alignment for comparable columns) on financial data, timestamps, and counters to prevent column jitter.
- **Reference semantic color tokens only and ban raw hex or RGB literals in components** / コンポーネント実装での生16進数・RGB直書きを禁止し、セマンティックトークンを参照する (`token-only-color-declarations`): Disallow raw hex, RGB, and HSL literals outside central W3C DTCG token definitions; reference semantic surface, text, and border tokens everywhere.

- **Use restrained low-chroma neutral surfaces so dense UI and kanji strokes breathe** / 低彩度のニュートラル背景階層を保ち、高密度UIや漢字の視認性を確保する (`restrained-neutral-surface-layering`): Build functional interfaces on 2-3 low-chroma neutral surface layers and reserve saturated hues for accents and status, matching lower JA chromaticity priors.

### Don't

- (none)
