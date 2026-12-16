import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  AA_NORMAL_TEXT,
  checkTextContrast,
  contrastRatio,
  oklchToRgb,
  withContrastWarnings,
  wcagLevel,
} from "../core/model/contrast.js";
import { parseHexColor } from "../core/model/token-set.js";
import { importDesignMd } from "../core/importers/design-md.js";
import { exportStarter } from "./export-design-md.js";
import { NO_BRAND_MESSAGE } from "../core/brand/resolve-brand.js";
import { importCssVars } from "../core/importers/css-vars.js";
import { importDesignMdFile, importCssVarsFile, importTailwindV4File, importDtcgPath } from "../cli/io/importers.js";
import { importDtcg } from "../core/importers/dtcg.js";
import type { TokenSet } from "../core/model/token-set.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BRANDS = path.join(ROOT, "tests", "fixtures", "brands");
const UPDATE = process.env.UPDATE_SNAPSHOTS === "1";

/** Compare against a stored snapshot; set UPDATE_SNAPSHOTS=1 to rewrite it. */
function matchSnapshot(file: string, actual: unknown): void {
  const text = `${JSON.stringify(actual, null, 2)}\n`;
  if (UPDATE || !fs.existsSync(file)) {
    fs.writeFileSync(file, text);
    return;
  }
  assert.equal(text, fs.readFileSync(file, "utf8"), `snapshot mismatch: ${path.relative(ROOT, file)}`);
}

function runTests() {
  // 1. DTCG importer
  const dtcgDir = path.join(BRANDS, "dtcg");
  const set: TokenSet = importDtcgPath(path.join(dtcgDir, "tokens.json"));
  matchSnapshot(path.join(dtcgDir, "tokenset.snapshot.json"), set);

  const byPath = new Map(set.tokens.map((t) => [t.path, t]));
  assert.deepEqual(byPath.get("color.action.emphasis")?.value, byPath.get("color.brand.primary")?.value);
  assert.equal(byPath.get("color.action.emphasis")?.type, "color", "alias inherits group type");
  assert.equal(byPath.get("color.action.default")?.alias_of, "color.brand.primary");
  assert.deepEqual(byPath.get("space.2")?.value, { value: 8, unit: "px" });
  assert.equal((byPath.get("color.brand.accent")?.value as { hex: string }).hex, "#f27333");
  assert.ok(byPath.get("color.action.emphasis")?.extensions?.["com.example.kanade"]);
  const codes = set.warnings.map((w) => `${w.code}:${w.path}`).sort();
  assert.ok(codes.includes("unresolved-alias:broken.missing"));
  assert.ok(codes.some((c) => c.startsWith("alias-cycle:broken.loop")));
  assert.ok(codes.includes("missing-type:broken.untyped"));
  assert.deepEqual(
    set.tokens.map((t) => t.path),
    set.tokens.map((t) => t.path).sort(),
    "tokens are sorted by path"
  );
  assert.throws(() => importDtcg([]), /JSON object/);
  console.log(`PASS [1] DTCG importer matches snapshot (${set.tokens.length} tokens, ${set.warnings.length} warnings)`);

  // 2. Figma variables export (one file per mode)
  const figma = importDtcgPath(path.join(dtcgDir, "figma-modes"), "light");
  matchSnapshot(path.join(dtcgDir, "figma-modes.snapshot.json"), figma);
  assert.deepEqual(figma.modes, ["light", "dark"]);
  const fp = new Map(figma.tokens.map((t) => [t.path, t]));
  assert.equal(fp.get("color.surface.base")?.modes?.dark && true, true);
  assert.equal(fp.get("space.4")?.modes, undefined, "identical values carry no modes");
  assert.equal(fp.get("color.text.body")?.alias_of, "color.ink");
  assert.ok(figma.warnings.some((w) => w.code === "mode-mismatch" && w.path === "color.extra"));
  console.log("PASS [2] Figma per-mode export merges into default + modes");

  // 3. Tailwind v4 @theme importer
  const twDir = path.join(BRANDS, "tailwind-v4");
  const tw = importTailwindV4File(path.join(twDir, "theme.css"));
  matchSnapshot(path.join(twDir, "tokenset.snapshot.json"), tw);
  const tp = new Map(tw.tokens.map((t) => [t.path, t]));
  assert.equal(tw.source_format, "tailwind-v4");
  assert.equal(tp.get("color.action")?.alias_of, "color.brand.500");
  assert.deepEqual(tp.get("color.action")?.value, tp.get("color.brand.500")?.value);
  assert.deepEqual(tp.get("font.family.sans")?.value, ["Inter", "ui-sans-serif", "system-ui", "sans-serif"]);
  assert.equal(tp.get("font.weight.heading")?.value, 700);
  assert.equal(tp.get("font.lineHeight.display")?.value, 1.2);
  assert.deepEqual(tp.get("font.letterSpacing.display")?.value, { value: -0.02, unit: "em" });
  assert.deepEqual(tp.get("space.base")?.value, { value: 0.25, unit: "rem" });
  assert.equal((tp.get("color.brand.600")?.value as { colorSpace: string }).colorSpace, "oklch");
  assert.ok(!tp.has("color.*") && !tp.has("breakpoint.md"), "resets and unmapped namespaces are not tokens");
  assert.ok(!tw.tokens.some((t) => t.path.includes("not-a-theme-var")), "vars outside @theme are ignored");
  assert.ok(tw.warnings.some((w) => w.code === "unsupported-value" && w.path === "color.glow"));
  assert.ok(tw.warnings.some((w) => w.path === "--breakpoint-md"));
  console.log(`PASS [3] Tailwind v4 importer matches snapshot (${tw.tokens.length} tokens, ${tw.warnings.length} warnings)`);

  // 3b. shadcn-style Tailwind v4: @theme inline values resolve through :root variables
  const shadDir = path.join(BRANDS, "tailwind-v4-shadcn");
  const shad = importTailwindV4File(path.join(shadDir, "globals.css"));
  matchSnapshot(path.join(shadDir, "tokenset.snapshot.json"), shad);
  const sp = new Map(shad.tokens.map((t) => [t.path, t]));
  assert.ok(!shad.warnings.some((w) => w.code === "unresolved-alias"), "no unresolved-alias warnings");
  assert.equal((sp.get("color.primary")?.value as { colorSpace: string }).colorSpace, "oklch");
  assert.deepEqual(sp.get("color.primary.foreground")?.value, sp.get("color.background")?.value, "chained :root vars resolve");
  assert.deepEqual(sp.get("radius.lg")?.value, { value: 0.625, unit: "rem" });
  assert.deepEqual(sp.get("font.family.sans")?.value, ["Inter", "system-ui", "sans-serif"]);
  assert.equal(shad.warnings.filter((w) => w.code === "mode-mismatch").length, 1, ".dark block ignored with one warning");
  assert.ok(!sp.has("color.dark"), ":root vars are not emitted as tokens");
  console.log(`PASS [3b] Tailwind v4 :root var() resolution (${shad.tokens.length} tokens, ${shad.warnings.length} warnings)`);

  // 4. Plain CSS custom properties importer
  const cssDir = path.join(BRANDS, "css-vars");
  const css = importCssVarsFile(path.join(cssDir, "tokens.css"));
  matchSnapshot(path.join(cssDir, "tokenset.snapshot.json"), css);
  const cp = new Map(css.tokens.map((t) => [t.path, t]));
  assert.equal(css.source_format, "css-vars");
  assert.equal(cp.get("color.link")?.alias_of, "color.primary");
  assert.equal(cp.get("color.surface")?.type, "color", "namespace prefix is skipped");
  assert.equal(cp.get("color.brand.glow")?.type, "color", "bare color literal falls back to color group");
  assert.equal(cp.get("font.weight.bold")?.value, 700);
  assert.deepEqual(cp.get("font.size.body")?.value, { value: 16, unit: "px" });
  assert.deepEqual(cp.get("font.family.sans")?.value, ["Inter", "system-ui", "sans-serif"]);
  assert.equal(cp.get("font.lineHeight.body")?.value, 1.7);
  assert.equal(cp.get("font.lineHeight.tight")?.value, 1.25);
  assert.deepEqual(cp.get("font.letterSpacing.wide")?.value, { value: 0.04, unit: "em" });
  assert.deepEqual(cp.get("radius.lg")?.value, { value: 12, unit: "px" });
  assert.deepEqual(cp.get("space.base")?.value, { value: 0.25, unit: "rem" });
  assert.equal((cp.get("color.text")?.value as { hex: string }).hex, "#1c2330", "only :root is read, not .dark");
  assert.ok(css.warnings.some((w) => w.path === "--z-modal") && css.warnings.some((w) => w.path === "--shadow-card"));
  console.log(`PASS [4] CSS custom-properties importer matches snapshot (${css.tokens.length} tokens, ${css.warnings.length} warnings)`);

  // 5. Google-spec DESIGN.md front-matter importer
  const mdDir = path.join(BRANDS, "design-md");
  const md = importDesignMdFile(path.join(mdDir, "DESIGN.md"));
  matchSnapshot(path.join(mdDir, "tokenset.snapshot.json"), md);
  const mp = new Map(md.tokens.map((t) => [t.path, t]));
  assert.equal(md.source_format, "design-md");
  assert.equal(mp.get("color.action")?.alias_of, "color.primary");
  assert.deepEqual(mp.get("radius.md")?.value, { value: 8, unit: "px" });
  assert.deepEqual(mp.get("space.sm")?.value, { value: 8, unit: "px" });
  assert.equal(mp.get("font.lineHeight.headline-lg")?.value, 1.25, "px line height becomes a ratio");
  assert.equal(mp.get("font.lineHeight.label-sm")?.value, 1.4, "percentage line height becomes a ratio");
  assert.equal(mp.get("font.weight.body-md")?.value, 400, "string weight becomes a number");
  assert.deepEqual(mp.get("font.family.headline-lg")?.value, ["Inter", "system-ui", "sans-serif"]);
  assert.deepEqual(mp.get("font.letterSpacing.headline-lg")?.value, { value: -0.02, unit: "em" });
  assert.ok(md.warnings.some((w) => w.path === "typography.label-sm.textTransform"));
  assert.ok(!md.tokens.some((t) => t.path.startsWith("components")), "components are not tokens");
  assert.throws(() => importDesignMd("# Just prose, no front matter"), /YAML mapping/, "prose-only input is rejected");
  console.log(`PASS [5] DESIGN.md importer matches snapshot (${md.tokens.length} tokens, ${md.warnings.length} warnings)`);

  // 6. Cross-importer shape: all four importers converge on the same normalized TokenSet shape
  const sets: Array<[string, TokenSet]> = [
    ["dtcg", set],
    ["tailwind-v4", tw],
    ["css-vars", css],
    ["design-md", md],
  ];
  const TOKEN_KEYS = new Set(["path", "type", "value", "alias_of", "description", "extensions", "modes", "origin"]);
  const shapeOf = (v: unknown): string => {
    if (Array.isArray(v)) return `[${[...new Set(v.map(shapeOf))].join("|")}]`;
    if (v && typeof v === "object") {
      return `{${Object.keys(v as object)
        .filter((k) => k !== "hex" && k !== "alpha") // optional parts of a color
        .sort()
        .join(",")}}`;
    }
    return typeof v;
  };
  const shapeByType = new Map<string, Map<string, string[]>>();
  for (const [name, ts] of sets) {
    assert.deepEqual(Object.keys(ts).sort(), ["modes", "source_format", "tokens", "warnings"], `${name}: TokenSet keys`);
    assert.equal(ts.source_format, name);
    assert.deepEqual(ts.modes, ["default"], `${name}: single-mode sources use ["default"]`);
    for (const t of ts.tokens) {
      for (const k of Object.keys(t)) assert.ok(TOKEN_KEYS.has(k), `${name}: unexpected token key "${k}" on ${t.path}`);
      assert.match(t.path, /^[A-Za-z0-9_-]+(\.[A-Za-z0-9_-]+)*$/, `${name}: dot-joined path ${t.path}`);
      if (typeof t.value === "string" && t.type && t.type !== "string") continue; // raw value kept with a warning
      const key = t.type ?? "untyped";
      const bySrc = shapeByType.get(key) ?? new Map<string, string[]>();
      bySrc.set(name, [...new Set([...(bySrc.get(name) ?? []), shapeOf(t.value)])]);
      shapeByType.set(key, bySrc);
    }
  }
  // Every value type that appears in more than one source has one shape (colors may be srgb or oklch).
  for (const type of ["color", "dimension", "fontFamily", "fontWeight", "number"]) {
    const bySrc = shapeByType.get(type);
    assert.ok(bySrc && bySrc.size === 4, `${type} should be produced by all four importers`);
    const shapes = new Set([...bySrc.values()].flat());
    assert.equal(shapes.size, 1, `${type} shapes diverge: ${JSON.stringify([...bySrc])}`);
  }
  // The shared token vocabulary lines up across importers.
  const roots = (ts: TokenSet) => new Set(ts.tokens.map((t) => t.path.split(".").slice(0, 2).join(".")));
  for (const [name, ts] of sets.slice(1)) {
    const r = roots(ts);
    for (const group of ["font.family", "font.size", "font.lineHeight"]) {
      assert.ok(r.has(group), `${name} should emit ${group}.*`);
    }
  }
  console.log("PASS [6] all four importers converge on one normalized TokenSet shape");

  // 7. WCAG contrast function + import warnings
  const rgb = (hex: string) => parseHexColor(hex)!.components as [number, number, number];
  assert.equal(contrastRatio(rgb("#000000"), rgb("#ffffff")), 21);
  assert.equal(contrastRatio(rgb("#ffffff"), rgb("#ffffff")), 1);
  assert.equal(contrastRatio(rgb("#ffffff"), rgb("#000000")), 21, "order does not matter");
  const gray767676 = contrastRatio(rgb("#767676"), rgb("#ffffff"));
  assert.ok(gray767676 >= AA_NORMAL_TEXT && gray767676 < 4.6, `#767676 on white is ~4.54, got ${gray767676}`);
  assert.ok(contrastRatio(rgb("#777777"), rgb("#ffffff")) < AA_NORMAL_TEXT, "#777777 on white fails AA");
  assert.equal(wcagLevel(21), "AAA");
  assert.equal(wcagLevel(4.6), "AA");
  assert.equal(wcagLevel(3.2), "AA-large");
  assert.equal(wcagLevel(2), "fail");
  const white = oklchToRgb(1, 0, 0);
  const black = oklchToRgb(0, 0, 0);
  assert.ok(contrastRatio(white, black) > 20.9, "oklch white/black round-trips to ~21:1");

  assert.deepEqual(checkTextContrast(set), [], "passing DTCG fixture pair raises no warnings");
  const failing = importDtcg({
    color: {
      $type: "color",
      text: { muted: { $value: "#aaaaaa" }, body: { $value: "#1c2330" } },
      surface: { base: { $value: "#ffffff" } },
      brand: { primary: { $value: "#aaaaaa" } },
    },
  });
  const contrastWarnings = checkTextContrast(failing);
  assert.equal(contrastWarnings.length, 1);
  assert.equal(contrastWarnings[0].code, "low-contrast");
  assert.equal(contrastWarnings[0].path, "color.text.muted");
  assert.ok(
    failing.warnings.some((w) => w.code === "low-contrast" && w.path === "color.text.muted"),
    "importers emit low-contrast warnings automatically"
  );
  const css2 = importCssVars(":root { --color-text: #aaaaaa; --color-surface: #ffffff; }");
  assert.equal(css2.warnings.filter((w) => w.code === "low-contrast").length, 1, "CSS importers warn too");
  const warned = withContrastWarnings(failing);
  assert.deepEqual(warned.tokens, failing.tokens, "brand colors are never changed");
  assert.deepEqual(warned.warnings, failing.warnings, "withContrastWarnings is idempotent");
  const darkFail = checkTextContrast(figma);
  assert.deepEqual(darkFail, [], "fixture light/dark pairs both pass");
  const modeFail = importDtcg({ color: { $type: "color", text: { $value: "#222222" }, surface: { $value: "#ffffff" } } });
  modeFail.modes = ["light", "dark"];
  modeFail.tokens = modeFail.tokens.map((t) => ({
    ...t,
    modes: { light: t.value, dark: t.path.includes("surface") ? parseHexColor("#1e1e1e")! as never : t.value },
  }));
  assert.equal(checkTextContrast(modeFail).length, 1, "a failing dark-mode pair is reported");
  console.log("PASS [7] WCAG contrast ratios and low-contrast import warnings");

  // 7b. :root importer takes only top-level base declarations (#194)
  const scoped = importCssVars(`
    :root { --font-size-h1: 2rem; }
    @media (min-width: 1024px) { :root { --font-size-h1: 3rem; } }
    @supports (color: oklch(0 0 0)) { :root { --color-text: #111111; } }
    @container (min-width: 40rem) { :root { --font-size-h2: 2rem; } }
    [data-theme="dark"] { --color-text: #eeeeee; }
    .dark { --color-text: #fafafa; }
    @layer base { :root { --font-size-h3: 1.5rem; } }
  `);
  const h1 = scoped.tokens.find((t) => t.origin === "--font-size-h1");
  assert.deepEqual(h1?.value, { value: 2, unit: "rem" }, "base is the top-level value, not the @media one");
  assert.ok(scoped.tokens.some((t) => t.origin === "--font-size-h3"), ":root inside @layer is still base");
  assert.ok(!scoped.tokens.some((t) => t.origin === "--color-text" || t.origin === "--font-size-h2"));
  const skipped = scoped.warnings.filter((w) => w.code === "mode-mismatch").map((w) => w.message);
  assert.equal(skipped.length, 5, "each skipped block is named in a warning");
  assert.ok(skipped.some((m) => m.includes("@media (min-width: 1024px)")));
  assert.ok(skipped.some((m) => m.includes('[data-theme="dark"]')));
  assert.ok(skipped.some((m) => m.includes(".dark")));
  const listed = importCssVars(`:root, [data-theme="light"] { --color-text: #111111; }\n[data-theme="dark"] { --color-text: #eeeeee; }`);
  assert.equal(listed.tokens.filter((t) => t.origin === "--color-text").length, 1, "a selector list with :root is base");
  assert.equal(listed.warnings.filter((w) => w.code === "mode-mismatch").length, 1, "only the dark block is skipped");
  console.log("PASS [7b] :root importer skips @media/@supports/@container and theme-mode blocks");

  // 8. Brand-aware export
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "enja-export-"));
  try {
    const brandRun = exportStarter({
      manifestPath: path.join(BRANDS, "export", "project-guardrails.yaml"),
      outDir: path.join(tmp, "brand"),
      rootDir: ROOT,
    });
    const brandTokens = fs.readFileSync(path.join(tmp, "brand", "tokens.dtcg.json"), "utf8");
    const brandMd = fs.readFileSync(path.join(tmp, "brand", "DESIGN.md"), "utf8");
    const tokens = JSON.parse(brandTokens);
    assert.equal(tokens.color.primary.$value.hex, "#2b5fd9", "the project's own primary is passed through");
    assert.ok(tokens.color.secondary, "the project's other colours are passed through");
    assert.equal(tokens.color.primitive, undefined, "no starter primitives when a token source is present");
    assert.ok(!brandTokens.includes("1d4ed8") && !brandMd.includes("#1d4ed8"), "no stock blue-700 value remains");
    assert.ok(brandMd.includes("#2b5fd9"));
    assert.deepEqual(tokens.font.family.sans.$value, ["Inter", "system-ui", "sans-serif"], "brand latin stack");
    const ext = tokens.$extensions["dev.enja"];
    const fallback = ext.layer_overrides.filter((o: { class: string; evidence: { source: string } }) => o.class === "script-dependent" && o.evidence.source === "guardrail");
    assert.equal(fallback.length, 1, "missing brand.fonts.ja records one fallback override");
    assert.ok(ext.layer_overrides.some((o: { class: string }) => o.class === "review"), "three weights are proposed for review, not applied");
    assert.ok(brandRun.messages.some((m) => m.includes("fallback stack")));
    assert.ok(!brandRun.messages.includes(NO_BRAND_MESSAGE));

    const onlyDtcg = exportStarter({ outDir: path.join(tmp, "only"), rootDir: ROOT, formats: ["dtcg"] });
    assert.deepEqual(onlyDtcg.files.map((f) => path.basename(f)), ["tokens.dtcg.json"], "--format limits emitters");
    assert.ok(!fs.existsSync(path.join(tmp, "only", "DESIGN.md")));
    assert.throws(() => exportStarter({ outDir: path.join(tmp, "bad"), rootDir: ROOT, formats: ["nope"] }), /Unknown --format/);

    // Round trip: the emitted Tailwind v4 theme is readable by our own importer.
    const twRun = exportStarter({
      manifestPath: path.join(BRANDS, "export", "project-guardrails.yaml"),
      outDir: path.join(tmp, "tw"),
      rootDir: ROOT,
      formats: ["tailwind-v4"],
    });
    const twSet = importTailwindV4File(twRun.files[0]);
    const twBrand = twSet.tokens.find((t) => t.path === "color.primary");
    assert.ok(twBrand, "tailwind-v4 emitter output round-trips the brand primary through the importer");
    assert.ok(twSet.tokens.some((t) => t.path === "font.lineHeight.body.md"));

    const plainRun = exportStarter({ outDir: path.join(tmp, "plain"), rootDir: ROOT });
    assert.ok(plainRun.messages.includes(NO_BRAND_MESSAGE), "no brand prints the placeholder message");
    assert.ok(fs.readFileSync(path.join(tmp, "plain", "tokens.dtcg.json"), "utf8").includes("1d4ed8"));

    // A low-contrast primary only warns; the color is exported unchanged.
    const lowManifest = path.join(tmp, "low.yaml");
    fs.writeFileSync(
      lowManifest,
      fs
        .readFileSync(path.join(BRANDS, "export", "project-guardrails.yaml"), "utf8")
        .replace("tokens_path: \"../design-md/DESIGN.md\"", "tokens_path: \"" + path.join(BRANDS, "design-md", "DESIGN.md") + "\"")
        .replace('primary: "#2b5fd9"', 'primary: "#a0a0a0"')
    );
    const lowRun = exportStarter({ manifestPath: lowManifest, outDir: path.join(tmp, "low"), rootDir: ROOT });
    assert.ok(lowRun.warnings.some((w) => w.code === "low-contrast" && w.path === "color.primary"));
    const lowTokens = JSON.parse(fs.readFileSync(path.join(tmp, "low", "tokens.dtcg.json"), "utf8"));
    assert.equal(lowTokens.color.brand.primary.$value.hex, "#a0a0a0", "brand color is never changed");
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  console.log("PASS [8] brand export uses the supplied palette, falls back for ja fonts, and warns on low contrast");
}

try {
  runTests();
} catch (err) {
  console.error("test-importers failed:", err);
  process.exit(1);
}
