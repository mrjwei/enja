import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { resolveManifestBrand } from "../cli/layer.js";
import { buildDtcgTokens } from "../core/layer/index.js";
import { emitDtcgModes } from "../core/emitters/dtcg-modes.js";
import { emitCssLang } from "../core/emitters/css-lang.js";
import { calibrateProjectTokens } from "../core/calibrate/project.js";
import { classifyTokenPath } from "../core/model/token-classes.js";
import { loadBrandTokenSet } from "../cli/layer.js";
import type { EnJaPriors, ProjectManifest } from "../core/layer/types.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BRANDS = path.join(ROOT, "tests", "fixtures", "brands");
const priors = JSON.parse(fs.readFileSync(path.join(ROOT, "locales", "en-ja-token-priors.json"), "utf8")) as EnJaPriors;

const manifestFor = (brand: ProjectManifest["brand"]): ProjectManifest => ({
  project_name: "Fixture",
  locale_mode: "bilingual-en-ja",
  surface_scope: "web-app",
  empirical_sector: "tech",
  required_guardrail_categories: [],
  brand,
});

/** Every token leaf of a DTCG object, keyed by dotted path (`$root` takes its group's path). */
export function leaves(node: Record<string, any>, prefix = "", out = new Map<string, any>()): Map<string, any> {
  for (const [k, v] of Object.entries(node)) {
    if (!v || typeof v !== "object" || (k.startsWith("$") && k !== "$root")) continue;
    const p = k === "$root" ? prefix : prefix ? `${prefix}.${k}` : k;
    if ("$value" in v) out.set(p, v);
    else leaves(v, p, out);
  }
  return out;
}

type Brand = NonNullable<ProjectManifest["brand"]>;
const fixtures: Array<{ name: string; brand: Brand }> = [
  { name: "css-vars", brand: { tokens_path: path.join(BRANDS, "css-vars", "tokens.css"), tokens_format: "css-vars" } },
  { name: "css-vars-mixed", brand: { tokens_path: path.join(BRANDS, "css-vars-mixed", "tokens.css"), tokens_format: "css-vars" } },
  { name: "design-md", brand: { tokens_path: path.join(BRANDS, "design-md", "DESIGN.md"), tokens_format: "design-md" } },
  { name: "dtcg", brand: { tokens_path: path.join(BRANDS, "dtcg", "tokens.json"), tokens_format: "dtcg" } },
  { name: "dtcg/figma-modes", brand: { tokens_path: path.join(BRANDS, "dtcg", "figma-modes"), tokens_format: "dtcg" } },
  { name: "tailwind-v4", brand: { tokens_path: path.join(BRANDS, "tailwind-v4", "theme.css"), tokens_format: "tailwind-v4" } },
  { name: "tailwind-v4-shadcn", brand: { tokens_path: path.join(BRANDS, "tailwind-v4-shadcn", "globals.css"), tokens_format: "tailwind-v4" } },
  { name: "theme-grouped", brand: { tokens_path: path.join(BRANDS, "theme-grouped", "tokens.json"), tokens_format: "dtcg" } },
  { name: "type-scale", brand: { tokens_path: path.join(BRANDS, "type-scale", "tokens.json"), tokens_format: "dtcg" } },
];

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

for (const f of fixtures) {
  const manifest = manifestFor(f.brand);
  const set = loadBrandTokenSet(f.brand, ROOT)!;
  const brand = resolveManifestBrand(manifest, ROOT);
  const dtcg = buildDtcgTokens(manifest, priors, brand);
  const { base, ja } = emitDtcgModes(dtcg);
  const baseLeaves = leaves(base);
  const jaLeaves = leaves(ja);
  assert.ok(!baseLeaves.has("color.primitive.neutral.0"), `${f.name}: no starter tokens next to a token source`);

  // Base equals the input: every readable token keeps its value (or its alias to another token).
  const broken = new Set(set.warnings.filter((w) => /alias|type/.test(w.code) && w.path).map((w) => w.path));
  for (const t of set.tokens) {
    if (broken.has(t.path) || (typeof t.value === "string" && /^\{.*\}$/.test(t.value))) continue;
    const leaf = baseLeaves.get(t.path);
    assert.ok(leaf, `${f.name}: ${t.path} is in the base output`);
    const want = t.alias_of && baseLeaves.has(t.alias_of) ? `{${t.alias_of}}` : t.value;
    assert.deepEqual(leaf.$value, want, `${f.name}: ${t.path} is passed through unchanged`);
  }

  // base vs ja differ only on script-dependent paths.
  assert.deepEqual([...jaLeaves.keys()], [...baseLeaves.keys()], `${f.name}: identical paths in both modes`);
  const differing = [...baseLeaves.keys()].filter((p) => !same(baseLeaves.get(p).$value, jaLeaves.get(p).$value));
  for (const p of differing) {
    if (p === brand.latin_font_path) continue; // the font role is script-dependent wherever the project keeps it
    assert.equal(classifyTokenPath(p), "script-dependent", `${f.name}: ja differs on non script-dependent path ${p}`);
  }
  console.log(`PASS project layer passes ${f.name} through (${set.tokens.length} tokens, ${differing.length} ja overrides)`);
}

// Calibration reads the project's values: raise only below the floor, zero negative tracking, compress heading sizes.
{
  const brandIn: Brand = { tokens_path: path.join(BRANDS, "css-vars", "tokens.css"), tokens_format: "css-vars" };
  const m = manifestFor(brandIn);
  const dtcg = buildDtcgTokens(m, priors, resolveManifestBrand(m, ROOT));
  const jaLeaves = leaves(emitDtcgModes(dtcg).ja);
  const baseLeaves = leaves(emitDtcgModes(dtcg).base);
  const jaOf = (p: string) => jaLeaves.get(p).$value;
  assert.equal(jaOf("font.lineHeight.body"), 1.7, "a body leading above the floor is kept");
  assert.equal(jaOf("font.lineHeight.tight"), 1.35, "a heading leading below the floor is raised to it");
  assert.equal(baseLeaves.get("font.lineHeight.tight").$value, 1.25, "the base keeps the project's value");
  assert.deepEqual(jaOf("font.letterSpacing.tight"), { value: 0, unit: "em" }, "negative tracking becomes 0");
  assert.deepEqual(jaOf("font.letterSpacing.wide"), { value: 0.04, unit: "em" }, "positive tracking is kept");
  assert.deepEqual(jaOf("font.size.title"), { value: 1.563, unit: "rem" }, "heading size is compressed by the priors ratio");
  assert.equal(jaOf("font.weight.bold"), 700, "two weights meet the limit, so they stay");
}

// Three weights are proposed for review and never applied.
{
  const brandIn: Brand = { tokens_path: path.join(BRANDS, "design-md", "DESIGN.md"), tokens_format: "design-md" };
  const m = manifestFor(brandIn);
  const dtcg = buildDtcgTokens(m, priors, resolveManifestBrand(m, ROOT)) as any;
  const review = dtcg.$extensions["dev.enja"].layer_overrides.filter((o: any) => o.class === "review");
  assert.deepEqual(review.map((o: any) => [o.path, o.base_value, o.target_value]), [["font.weight.label-sm", 500, 400]]);
  assert.equal(leaves(emitDtcgModes(dtcg).ja).get("font.weight.label-sm").$value, 500, "review overrides are not applied");
}

// A per-role type scale in px is calibrated on the project's own names, and keeps its own heading weight.
{
  const brandIn: Brand = { tokens_path: path.join(BRANDS, "type-scale", "tokens.json"), tokens_format: "dtcg" };
  const m: ProjectManifest = { ...manifestFor(brandIn), surface_scope: "marketing" };
  const dtcg = buildDtcgTokens(m, priors, resolveManifestBrand(m, ROOT));
  const { base, ja } = emitDtcgModes(dtcg);
  const jaLeaves = leaves(ja);
  const baseLeaves = leaves(base);
  const jaOf = (p: string) => jaLeaves.get(p).$value;
  const pxOf = (p: string) => (jaOf(p) as { value: number }).value;
  assert.ok(!baseLeaves.has("font.lineHeight.heading") && !baseLeaves.has("font.lineHeight.body"), "no prior leading is added next to the project's own");
  assert.deepEqual(jaOf("typeScale.ui-h1-letter-spacing"), { value: 0, unit: "px" }, "negative per-role tracking becomes 0");
  assert.deepEqual(jaOf("typeScale.ui-badge-letter-spacing"), { value: 0.5, unit: "px" }, "positive tracking is kept");
  assert.deepEqual(jaOf("typeScale.ui-body-line-height"), { value: 23, unit: "px" }, "body leading in px is raised to 1.6 of its size, rounded up");
  assert.deepEqual(jaOf("typeScale.ui-label-line-height"), { value: 20, unit: "px" }, "dense UI leading is left alone");
  assert.deepEqual(jaOf("typeScale.ui-display-font-size"), { value: 36, unit: "px" }, "the largest heading takes the full priors ratio");
  const order = ["ui-display", "ui-h1", "ui-h3"].map((r) => pxOf(`typeScale.${r}-font-size`));
  assert.deepEqual([...order].sort((a, b) => b - a), order, "compressed headings keep their order");
  assert.ok(order.every((v) => v > 14), "no heading drops to the body size");
  for (const r of ["ui-display", "ui-h1", "ui-h3"]) {
    const ratio = pxOf(`typeScale.${r}-line-height`) / pxOf(`typeScale.${r}-font-size`);
    assert.ok(ratio >= 1.35, `${r}: leading is at least 1.35 of the Japanese size (${ratio.toFixed(2)})`);
    assert.equal(jaOf(`typeScale.${r}-font-weight`), 500, `${r}: the project's heading weight is kept`);
  }
  const css = emitCssLang(dtcg as Record<string, any>);
  assert.match(css, /:lang\(ja\) \{[^}]*--type-scale-ui-h1-font-size: \d+px;/s, "css-lang overrides the project's own custom properties");
  const headingRule = /:lang\(ja\) :is\(h1, h2, h3, h4\) \{([^}]*)\}/.exec(css)?.[1] ?? "";
  assert.ok(!/font-weight/.test(headingRule), "no heading weight is forced on a project without font.weight.heading");
  console.log("PASS project layer calibrates a per-role px type scale and keeps the project's heading weight");
}

// Without a token source the starter set is unchanged.
{
  const dtcg = buildDtcgTokens(manifestFor(undefined), priors) as any;
  assert.ok(dtcg.color.primitive.neutral, "starter set kept for a new project");
  assert.equal(dtcg.font.weight.heading.$extensions["dev.enja.modes"].ja, 700);
  assert.match(emitCssLang(dtcg), /:lang\(ja\) :is\(h1, h2, h3, h4\) \{[^}]*font-weight: var\(--font-weight-heading\);/s, "starter headings read the ja heading weight");
}
console.log("PASS project layer calibrates from project values and keeps the starter set for new projects");

// #195: `--font-line-height-*` is a line height, and a fill never re-declares a name the project has.
{
  const brandCfg: Brand = { tokens_path: path.join(BRANDS, "css-vars-collision", "tokens.css"), tokens_format: "css-vars" };
  const manifest = manifestFor(brandCfg);
  const set = loadBrandTokenSet(brandCfg, ROOT)!;
  const lh = set.tokens.find((t) => t.origin === "--font-line-height-heading")!;
  assert.equal(lh.type, "number", "--font-line-height-heading imports as a number");
  assert.equal(lh.value, 1.2);
  assert.equal(lh.path, "font.lineHeight.heading");
  assert.ok(!set.tokens.some((t) => t.type === "fontFamily" && Array.isArray(t.value) && t.value.includes("1.2")), "no unitless number becomes a family");
  const dtcg = buildDtcgTokens(manifest, priors, resolveManifestBrand(manifest, ROOT));
  const css = emitCssLang(dtcg as Record<string, any>);
  const rootBlock = /:root \{([^}]*)\}/.exec(css)?.[1] ?? "";
  const names = [...rootBlock.matchAll(/^\s*(--[\w-]+):/gm)].map((m) => m[1]);
  assert.equal(new Set(names).size, names.length, "no custom property is declared twice in :root");
  assert.match(rootBlock, /--font-line-height-heading: 1\.2;/, "the project's English value is untouched");
  assert.ok(!/1\.16/.test(rootBlock), "the English prior does not replace the project value");
  // Every project custom property keeps its base value in the layer (font stacks are re-quoted, so compare the rest).
  const declared = new Map(
    [...fs.readFileSync(brandCfg.tokens_path!, "utf8").matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]),
  );
  for (const t of set.tokens) {
    if (!t.origin || t.type === "fontFamily") continue;
    const m = new RegExp(`(?:^|\\s)${t.origin}: ([^;]+);`).exec(rootBlock);
    assert.ok(m, `${t.origin} is emitted`);
    assert.equal(m[1].trim().toLowerCase(), declared.get(t.origin)?.toLowerCase(), `${t.origin} keeps the project's base value`);
  }
  assert.match(css, /:lang\(ja\) \{[^}]*--font-line-height-heading: [\d.]+;/s, "the Japanese heading line height overrides the project token");
  // A project that declares the filled name under another path still keeps its value.
  const odd = { ...set, tokens: set.tokens.map((t) => (t.origin === "--font-line-height-heading" ? { ...t, path: "font.lineHeight.headline" } : t)) };
  const oddCal = calibrateProjectTokens(odd, manifest as any, priors as any);
  assert.ok(!oddCal.added.some((t) => t.path === "font.lineHeight.heading"), "a fill that would reuse a declared CSS name is skipped");
  assert.equal(oddCal.roles.heading_line_height, "font.lineHeight.headline", "the role binds to the project token");
  console.log("PASS --font-line-height-* imports as a line height and fills never re-declare a project name");
}
