# Changelog

## 0.2.3

### Fixed
- The importer reads only the top-level `:root` as base tokens, including a selector list that contains `:root` (`:root, [data-theme="light"]`), and warns about skipped `@media` and theme-mode blocks (#194).
- `--font-line-height-*` custom properties are imported as line heights, and the layer never fills a prior over a name the project already declares (#195).
- The layer no longer re-declares the project's base tokens on `:root`: with project CSS tokens it emits only the `:lang(ja)` overrides and values the project lacks, so it cannot override a dark theme (#191).
- `ja-too-many-weights` names the weights and the elements that use them and points at the outlier, instead of at brand weights; when the headings are the outlier it asks them to settle on one brand weight (#193).

## 0.2.2

### Fixed
- `enja layer` calibrates per-role type scales whose property is the end of the token name (`typeScale.ui-h1-line-height`, `…-letter-spacing`, `…-font-size`), including leading in px, which is compared with its role's size. The `:lang(ja)` block now overrides the custom properties such a design system reads, instead of adding `--font-line-height-*` names it never reads (P7-14).
- The Japanese heading rule no longer forces `font-weight: 700`. It reads `font.weight.heading` when the token set has one (the starter set does); otherwise the project's own heading weights stand, as the contract says (P7-14).
- Heading-size compression keeps the scale's order: the largest heading takes the priors ratio, smaller ones are compressed in proportion to their distance from the body size, so none drops to the body size (P7-14).

## 0.2.1

### Fixed
- `enja check --pages` writes per-locale `elements` counts on every site entry, so multi-page results can be normalised per 100 JA elements. 0.2.0 wrote them only for single-page checks (P7-14).

## 0.2.0

Phase 7A: making `enja` usable on an existing design system, not only on a fresh one.

### Added
- `enja doctor`: checks a project against the enja-ready contract and says what is missing (P7-1, P7-2).
- Brand roles in the manifest, with Japanese families resolved inside mixed font stacks (P7-3).
- Binding report: `enja layer --binding-report` lists script-dependent values hard-coded in component CSS, and JA overrides bind to the project's own variable names (P7-6).
- `enja check --pages <file>`: audit many pages in one run, with `--ja-pattern`, repeatable `--viewport`, a font wait, and one combined report (P7-11).
- Per-rule severity and tolerances (P7-8), selector-scoped waivers (P7-10).
- Findings grouped by cause, with element counts as denominators (P7-9).
- `SKILL.md` workflow for existing systems (P7-12).

### Changed
- `enja layer` passes project tokens through, calibrates from the project's own values and marks brand choices for review (P7-5).
- Tailwind v4 importer resolves `var()` across `:root` and `@theme` blocks (P7-4).
- JA rules skip Latin-only text in `lang=ja` pages (P7-7).
- Parity checks skip state differences (P7-10).
- README claims corrected to match behavior (P7-12).

## 0.1.0

First published version: `init`, `layer`, `check`, `explain`, the guardrail and benchmark catalogue.
