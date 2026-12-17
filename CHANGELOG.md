# Changelog

## 0.2.4

### Changed
- The README opens with the problem, a link to the hosted `/try` playground, a demo GIF and the trial result, in English and Japanese. The project's former name moved to the Attribution section.
- The web gallery is named `enja` and deploys to GitHub Pages at https://mrjwei.github.io/enja/.
- `/try` loads a clean, Latin-first sample token set (8 Japanese overrides, no import warnings). The importer test fixture it used before, with its deliberately broken aliases, stays under `tests/`.
- Changelog entries link to GitHub issues.

### Added
- Bug report and feature or language request issue forms, `SECURITY.md` and `CODE_OF_CONDUCT.md`.

## 0.2.3

### Fixed
- The importer reads only the top-level `:root` as base tokens, including a selector list that contains `:root` (`:root, [data-theme="light"]`), and warns about skipped `@media` and theme-mode blocks (#194).
- `--font-line-height-*` custom properties are imported as line heights, and the layer never fills a prior over a name the project already declares (#195).
- The layer no longer re-declares the project's base tokens on `:root`: with project CSS tokens it emits only the `:lang(ja)` overrides and values the project lacks, so it cannot override a dark theme (#191).
- `ja-too-many-weights` names the weights and the elements that use them and points at the outlier, instead of at brand weights; when the headings are the outlier it asks them to settle on one brand weight (#193).

## 0.2.2

### Fixed
- `enja layer` calibrates per-role type scales whose property is the end of the token name (`typeScale.ui-h1-line-height`, `…-letter-spacing`, `…-font-size`), including leading in px, which is compared with its role's size. The `:lang(ja)` block now overrides the custom properties such a design system reads, instead of adding `--font-line-height-*` names it never reads (#161).
- The Japanese heading rule no longer forces `font-weight: 700`. It reads `font.weight.heading` when the token set has one (the starter set does); otherwise the project's own heading weights stand, as the contract says (#161).
- Heading-size compression keeps the scale's order: the largest heading takes the priors ratio, smaller ones are compressed in proportion to their distance from the body size, so none drops to the body size (#161).

## 0.2.1

### Fixed
- `enja check --pages` writes per-locale `elements` counts on every site entry, so multi-page results can be normalised per 100 JA elements. 0.2.0 wrote them only for single-page checks (#161).

## 0.2.0

Making `enja` usable on an existing design system, not only on a fresh one.

### Added
- `enja doctor`: checks a project against the enja-ready contract and says what is missing (#148, #149).
- Brand roles in the manifest, with Japanese families resolved inside mixed font stacks (#150).
- Binding report: `enja layer --binding-report` lists script-dependent values hard-coded in component CSS, and JA overrides bind to the project's own variable names (#153).
- `enja check --pages <file>`: audit many pages in one run, with `--ja-pattern`, repeatable `--viewport`, a font wait, and one combined report (#158).
- Per-rule severity and tolerances (#155), selector-scoped waivers (#157).
- Findings grouped by cause, with element counts as denominators (#156).
- `SKILL.md` workflow for existing systems (#159).

### Changed
- `enja layer` passes project tokens through, calibrates from the project's own values and marks brand choices for review (#152).
- Tailwind v4 importer resolves `var()` across `:root` and `@theme` blocks (#151).
- JA rules skip Latin-only text in `lang=ja` pages (#154).
- Parity checks skip state differences (#157).
- README claims corrected to match behavior (#159).

## 0.1.0

First published version: `init`, `layer`, `check`, `explain`, the guardrail and benchmark catalogue.
