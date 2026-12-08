# Migration to v3 token names

v3 uses **one set of semantic token names** and a `ja` mode that overrides only script-dependent values. Locale suffixes (`En`, `Ja`, `.en.`, `.ja.`) no longer appear in token names.

## How modes are encoded

Each token keeps its base (EN/default) value in `$value`. Where Japanese differs, the override sits in the DTCG extension `dev.enja.modes`:

```json
"heading": {
  "$type": "number",
  "$value": 1.16,
  "$extensions": { "dev.enja.modes": { "ja": 1.4 } }
}
```

Token files exported before the project was renamed to enja use `dev.dsb.modes` (and `com.design-system-benchmarks` for the top-level extension). The emitters still read `dev.dsb.modes` as a fallback, so those files keep their `ja` values; re-export them to move to the new keys.

Only paths classified `script-dependent` or `review` in `locales/script-dependence.json` may carry a `ja` mode. Control radius and every other `invariant` token have a single value.

## Old → new paths

| Old path | New path | Notes |
| :--- | :--- | :--- |
| `font.family.latin` | `font.family.sans` | `ja` mode swaps in the Japanese gothic fallback stack |
| `font.family.ja` | `font.family.sans` (`ja` mode) | merged |
| `font.family.mono` | `font.family.mono` | unchanged |
| `font.size.headingEn` | `font.size.heading` | base value |
| `font.size.headingJa` | `font.size.heading` (`ja` mode) | merged |
| `font.lineHeight.en.heading` | `font.lineHeight.heading` | base value |
| `font.lineHeight.ja.heading` | `font.lineHeight.heading` (`ja` mode) | merged |
| `font.lineHeight.en.body` | `font.lineHeight.body` | base value |
| `font.lineHeight.ja.bodyProse` | `font.lineHeight.body` (`ja` mode) | merged |
| `font.lineHeight.ja.bodyDense` | `font.lineHeight.bodyDense` | now shared by both locales |
| `font.letterSpacing.enHeading` | `font.letterSpacing.heading` | base value |
| `font.letterSpacing.jaHeading` | `font.letterSpacing.heading` (`ja` mode) | merged |
| `font.letterSpacing.body` | `font.letterSpacing.body` | unchanged |
| `font.scaleRatio.en` | `font.scaleRatio` | base value |
| `font.scaleRatio.ja` | `font.scaleRatio` (`ja` mode) | merged |
| `font.weight.semibold` / `bold` (referenced by heading styles) | `font.weight.heading` | `ja` mode is `700`; primitives remain |
| `typography.en.heading` / `typography.ja.heading` | `typography.heading` | references mode-aware tokens |
| `typography.en.body` / `typography.ja.bodyProse` | `typography.body` | |
| `typography.ja.bodyDense` | `typography.bodyDense` | |
| `radius.control.en` / `radius.control.ja` | `radius.control` | radius no longer varies by locale (see P1-3) |

## CSS custom properties in `DESIGN.md`

| Old | New |
| :--- | :--- |
| `--font-sans-en`, `--font-sans-ja` | `--font-sans` (overridden in `:lang(ja)`) |
| `--lh-heading-en`, `--lh-heading-ja` | `--lh-heading` (overridden in `:lang(ja)`) |
| `--lh-body-en`, `--lh-body-ja-prose` | `--lh-body` (overridden in `:lang(ja)`) |
| `--lh-body-ja-dense` | `--lh-body-dense` |
| `--radius-control-en`, `--radius-control-ja` | `--radius-control` |
