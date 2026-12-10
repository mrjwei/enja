# Using these tokens in Figma

`figma.base.json` and `figma.ja.json` are two DTCG files with identical token paths. Load them as two modes of one variable collection so a frame can switch between English and Japanese values.

## Import

1. In Figma, create (or open) a variable collection, for example `Design tokens`.
2. Import `figma.base.json` with a DTCG-capable variable import tool (a token-import plugin or Figma's own import where your plan offers it) and name the mode `base`.
3. Add a second mode named `ja` and import `figma.ja.json` into it. Because the paths are identical, each variable gets one value per mode.

## What differs between the modes

Only script-dependent tokens change: the font stack, heading size and weight, and line-heights. Colors, spacing, radius, shadows and durations are the same in both modes.

## Line-heights

Figma line-height variables take pixels, not unitless multipliers. Each text style therefore has a pixel value at `font.lineHeightPx.<style>`, computed as `round(font size x line-height)` for that mode. The unitless `font.lineHeight` group and the composite `typography` group are left out of these files because Figma variables cannot store them; use the web outputs (`tokens.css`, `theme.css`) for those. Tokens imported from your own system have no composite text styles, so their unitless `font.lineHeight` values stay in the files as number variables.

## Using the modes

Set the collection mode on a frame to `ja` to preview Japanese typography. Bind text styles to the `font.family`, `font.size`, `font.weight` and `font.lineHeightPx` variables. Font-family values are comma-separated stacks; in Figma pick the first installed family, for example a Japanese gothic for the `ja` mode.
