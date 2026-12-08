/**
 * Emit a DESIGN.md that Google's `@google/design.md` tooling can lint and export.
 * Front matter uses only recognized token groups; the JA layer is expressed as `-ja`
 * typography tokens plus prose (see docs/DECISION-google-design-md-ja-layer.md).
 */

export { MODES_KEY } from "./css-vars-common.js";
import { jaModes } from "./css-vars-common.js";

export interface GoogleGuardrail {
  id: string;
  severity: string;
  title: string;
  title_ja: string;
  summary_en: string;
}

export interface GoogleDesignMdInput {
  /** A DTCG 2025.10 token object as produced by buildDtcgTokens(). */
  tokens: Record<string, any>;
  projectName: string;
  localeMode: "en" | "ja" | "bilingual-en-ja";
  surfaceScope: string;
  guardrails: GoogleGuardrail[];
}

type Json = Record<string, any>;

function at(root: Json, dotted: string): Json | undefined {
  return dotted.split(".").reduce<any>((o, k) => (o && typeof o === "object" ? o[k] : undefined), root);
}

function resolveRef(root: Json, value: unknown, jaMode = false): unknown {
  let v = value;
  for (let i = 0; i < 8 && typeof v === "string" && /^\{[^}]+\}$/.test(v); i++) {
    const tok = at(root, v.slice(1, -1));
    if (!tok) return undefined;
    const ja = jaMode ? jaModes(tok.$extensions)?.ja : undefined;
    v = ja ?? tok.$value;
  }
  return v;
}

const dim = (v: any): string => `${v.value}${v.unit}`;
const hex = (v: any): string => (typeof v === "string" ? v : v.hex);
const stack = (families: string[]): string => families.join(", ");

/** Minimal YAML writer: JSON scalars are valid YAML, so strings are always double-quoted. */
function yamlLines(obj: Json, indent = 0): string[] {
  const pad = "  ".repeat(indent);
  const out: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const key = /^[A-Za-z_][\w-]*$/.test(k) ? k : JSON.stringify(k);
    if (v && typeof v === "object") {
      out.push(`${pad}${key}:`, ...yamlLines(v, indent + 1));
    } else {
      out.push(`${pad}${key}: ${typeof v === "string" ? JSON.stringify(v) : String(v)}`);
    }
  }
  return out;
}

function buildFrontMatter(i: GoogleDesignMdInput): { yaml: string; hasJa: boolean } {
  const t = i.tokens;
  const colorOf = (p: string) => hex(resolveRef(t, `{${p}}`));
  const colors: Json = {
    primary: colorOf("color.semantic.accent.primary"),
    secondary: colorOf("color.primitive.brand.secondary" in flat(t) ? "color.primitive.brand.secondary" : "color.semantic.text.secondary"),
    surface: colorOf("color.semantic.surface.canvas"),
    "surface-subtle": colorOf("color.semantic.surface.subtle"),
    "surface-muted": colorOf("color.semantic.surface.muted"),
    text: colorOf("color.semantic.text.primary"),
    "text-secondary": colorOf("color.semantic.text.secondary"),
    "on-primary": colorOf("color.semantic.text.inverse"),
    "border-subtle": colorOf("color.semantic.border.subtle"),
    "border-control": colorOf("color.semantic.border.control"),
    focus: colorOf("color.semantic.border.focus"),
    info: colorOf("color.semantic.status.info"),
    success: colorOf("color.semantic.status.success"),
    warning: colorOf("color.semantic.status.warning"),
    danger: colorOf("color.semantic.status.danger"),
  };

  const typography: Json = {};
  let hasJa = false;
  for (const name of Object.keys(t.typography ?? {})) {
    const comp = t.typography[name].$value as Json;
    const build = (ja: boolean): Json => {
      const r = (key: string) => resolveRef(t, comp[key], ja);
      const fam = r("fontFamily") as string[];
      const entry: Json = {
        fontFamily: stack(fam),
        fontSize: dim(r("fontSize")),
        fontWeight: r("fontWeight"),
        lineHeight: r("lineHeight"),
        letterSpacing: dim(r("letterSpacing")),
      };
      return entry;
    };
    const base = build(false);
    typography[name] = base;
    const ja = build(true);
    if (JSON.stringify(ja) !== JSON.stringify(base)) {
      typography[`${name}-ja`] = ja;
      hasJa = true;
    }
  }

  const rounded: Json = {};
  for (const [k, v] of Object.entries<Json>(t.radius ?? {})) rounded[k === "pill" ? "full" : k] = dim(v.$value);
  const spacing: Json = {};
  for (const [k, v] of Object.entries<Json>(t.space ?? {})) spacing[`space-${k}`] = dim(v.$value);

  const components: Json = {
    "button-primary": {
      backgroundColor: "{colors.primary}",
      textColor: "{colors.on-primary}",
      typography: "{typography.body}",
      rounded: "{rounded.control}",
      padding: "{spacing.space-3}",
    },
    "button-secondary": {
      backgroundColor: "{colors.surface-muted}",
      textColor: "{colors.text}",
      typography: "{typography.body}",
      rounded: "{rounded.control}",
      padding: "{spacing.space-3}",
    },
    card: {
      backgroundColor: "{colors.surface-subtle}",
      textColor: "{colors.text}",
      rounded: "{rounded.card}",
      padding: "{spacing.space-4}",
    },
    "text-field": {
      backgroundColor: "{colors.surface}",
      textColor: "{colors.text}",
      typography: "{typography.body}",
      rounded: "{rounded.control}",
      padding: "{spacing.space-3}",
    },
  };

  components["helper-text"] = {
    backgroundColor: "{colors.surface}",
    textColor: "{colors.text-secondary}",
    typography: "{typography.bodyDense}",
  };
  components.divider = { backgroundColor: "{colors.border-subtle}" };
  components["control-border"] = { backgroundColor: "{colors.border-control}" };
  components["focus-ring"] = { backgroundColor: "{colors.focus}" };
  for (const status of ["info", "success", "warning", "danger"]) {
    components[`badge-${status}`] = {
      backgroundColor: `{colors.${status}}`,
      textColor: "{colors.on-primary}",
      typography: "{typography.bodyDense}",
      rounded: "{rounded.full}",
    };
  }

  const fm: Json = {
    version: "alpha",
    name: i.projectName,
    description: `Starter design system for ${i.projectName} (${i.localeMode}, ${i.surfaceScope}).`,
    colors,
    typography,
    rounded,
    spacing,
    components,
  };
  return { yaml: ["---", ...yamlLines(fm), "---"].join("\n"), hasJa };
}

function flat(t: Json): Record<string, true> {
  const out: Record<string, true> = {};
  const walk = (o: Json, p: string) => {
    for (const [k, v] of Object.entries(o)) {
      if (k.startsWith("$") || !v || typeof v !== "object") continue;
      const path = p ? `${p}.${k}` : k;
      if ("$value" in v) out[path] = true;
      else walk(v, path);
    }
  };
  walk(t, "");
  return out;
}

function guardrailBullets(gs: GoogleGuardrail[], severities: string[]): string {
  return gs
    .filter((g) => severities.includes(g.severity))
    .sort((a, b) => a.id.localeCompare(b.id, "en"))
    .map((g) => `- **${g.title}** / ${g.title_ja} (\`${g.id}\`): ${g.summary_en}`)
    .join("\n");
}

export function emitGoogleDesignMd(i: GoogleDesignMdInput): string {
  const { yaml, hasJa } = buildFrontMatter(i);
  const jaNote = hasJa
    ? `Typography tokens with a \`-ja\` suffix (for example \`body-ja\`) carry the Japanese values for script-dependent properties only: font stack, line height and letter spacing. Apply them under \`:lang(ja)\`; every other token is shared by both languages.

\`\`\`css
:lang(ja) {
  line-break: strict;
  word-break: normal;
}
\`\`\`

Keep 禁則処理 (line-breaking prohibitions) on, avoid negative letter spacing on Japanese text, and never synthesize italics.`
    : "This project is single-language, so no `-ja` tokens are emitted.";

  const musts = guardrailBullets(i.guardrails, ["must"]);
  const avoids = guardrailBullets(i.guardrails, ["avoid"]);
  const shoulds = guardrailBullets(i.guardrails, ["should"]);

  return `${yaml}

# ${i.projectName}

## Overview

Starter design system for **${i.projectName}**. Locale mode: \`${i.localeMode}\`; surface: \`${i.surfaceScope}\`. Values are calibrated from public-web CSS measurements and open standards (WCAG 2.2, W3C DTCG, JLREQ); treat them as a starting point, not a verdict about your product.

## Colors

\`primary\` marks the main action and \`focus\` the keyboard ring. \`surface*\` and \`text*\` form the neutral scale; \`info\`, \`success\`, \`warning\` and \`danger\` are status colors and must always be paired with an icon or text label, never color alone.

## Typography

One sans family drives the whole UI. Headings use \`heading\`, running text \`body\`, and dense tables or single-line controls \`bodyDense\`.

${jaNote}

## Layout

Spacing follows the \`space-*\` scale (a 4px base). Keep Japanese prose to a comfortable measure (about 40rem) and give touch targets at least 24px, preferring 44px on mobile.

## Elevation & Depth

Use two levels only: a popover shadow for transient surfaces and a stronger one for modals. Prefer borders over shadows for static grouping.

## Shapes

One shared control radius (\`rounded.control\`) applies to buttons, fields and selects so mixed-script labels never sit in different silhouettes. Use \`rounded.full\` only for pills and avatars.

## Motion & Micro-interaction

Transitions run 120-200ms and drop to 0ms when the user asks for reduced motion.

## Voice & Content Strategy

Write Japanese in です・ます調 for product UI, keep 表記ゆれ (spelling variants) consistent through a shared glossary, and keep English labels short enough to survive translation.

## Components

Starter components bind the tokens above: buttons, \`card\`, \`text-field\`, \`helper-text\`, \`divider\`, \`focus-ring\` and status \`badge-*\` chips. Extend them with your own variants rather than overriding token values inline.

## Do's and Don'ts

### Do

${musts || "- (none)"}

${shoulds}

### Don't

${avoids || "- (none)"}
`;
}
