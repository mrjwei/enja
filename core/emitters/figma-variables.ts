import { emitDtcgModes } from "./dtcg-modes.js";

type Json = Record<string, any>;

/** Round half away from zero so 37.5 -> 38 in every JS engine and locale. */
const roundPx = (n: number): number => Math.round(n);

function deref(root: Json, ref: unknown): any {
  let v = ref;
  for (let i = 0; i < 8 && typeof v === "string" && /^\{[^}]+\}$/.test(v); i++) {
    const tok = v
      .slice(1, -1)
      .split(".")
      .reduce<any>((o, k) => o?.[k], root);
    if (!tok) return undefined;
    v = tok.$value;
  }
  return v;
}

/**
 * Prepare one mode (already split by emitDtcgModes) for Figma variables:
 * - unitless line-heights become pixel `font.lineHeightPx.<style>` = round(fontSize * lineHeight),
 *   one per typography style, because Figma line-height variables take pixels;
 * - the unitless `font.lineHeight` group and composite `typography` group are dropped, since Figma
 *   variables cannot hold them;
 * - font-family stacks are joined into one string.
 */
export function toFigmaMode(mode: Json): Json {
  const out: Json = JSON.parse(JSON.stringify(mode));
  const px: Json = {};
  for (const [style, tok] of Object.entries<Json>(mode.typography ?? {})) {
    const size = deref(mode, tok.$value.fontSize);
    const lh = deref(mode, tok.$value.lineHeight);
    if (!size || size.unit !== "px" || typeof lh !== "number") continue;
    px[style] = {
      $type: "dimension",
      $value: { value: roundPx(size.value * lh), unit: "px" },
      $description: `round(${size.value}px x ${lh}) for the ${style} text style.`,
    };
  }
  delete out.typography;
  if (out.font) {
    // Without composite text styles there is no font size to multiply by, so the project's own unitless
    // line-heights stay in the files as number variables.
    if (Object.keys(px).length > 0) {
      delete out.font.lineHeight;
      out.font.lineHeightPx = px;
    }
    for (const fam of Object.values<Json>(out.font.family ?? {})) {
      if (Array.isArray(fam.$value)) fam.$value = fam.$value.join(", ");
    }
  }
  return out;
}

export function emitFigmaVariables(tokens: Json): { base: Json; ja: Json } {
  const { base, ja } = emitDtcgModes(tokens);
  return { base: toFigmaMode(base), ja: toFigmaMode(ja) };
}

export const FIGMA_MD = `# Using these tokens in Figma

\`figma.base.json\` and \`figma.ja.json\` are two DTCG files with identical token paths. Load them as two modes of one variable collection so a frame can switch between English and Japanese values.

## Import

1. In Figma, create (or open) a variable collection, for example \`Design tokens\`.
2. Import \`figma.base.json\` with a DTCG-capable variable import tool (a token-import plugin or Figma's own import where your plan offers it) and name the mode \`base\`.
3. Add a second mode named \`ja\` and import \`figma.ja.json\` into it. Because the paths are identical, each variable gets one value per mode.

## What differs between the modes

Only script-dependent tokens change: the font stack, heading size and weight, and line-heights. Colors, spacing, radius, shadows and durations are the same in both modes.

## Line-heights

Figma line-height variables take pixels, not unitless multipliers. Each text style therefore has a pixel value at \`font.lineHeightPx.<style>\`, computed as \`round(font size x line-height)\` for that mode. The unitless \`font.lineHeight\` group and the composite \`typography\` group are left out of these files because Figma variables cannot store them; use the web outputs (\`tokens.css\`, \`theme.css\`) for those. Tokens imported from your own system have no composite text styles, so their unitless \`font.lineHeight\` values stay in the files as number variables.

## Using the modes

Set the collection mode on a frame to \`ja\` to preview Japanese typography. Bind text styles to the \`font.family\`, \`font.size\`, \`font.weight\` and \`font.lineHeightPx\` variables. Font-family values are comma-separated stacks; in Figma pick the first installed family, for example a Japanese gothic for the \`ja\` mode.
`;
