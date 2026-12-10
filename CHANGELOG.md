# Changelog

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
