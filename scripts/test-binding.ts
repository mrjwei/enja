import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { exportStarter, runBindingReport } from "../cli/layer.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FIXTURE = path.join("tests", "fixtures", "brands", "css-vars-project");
const manifestPath = path.join(FIXTURE, "project-guardrails.yaml");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "enja-binding-"));

try {
  // The JA block rewrites the custom properties the project's CSS reads, under their original names.
  const res = exportStarter({ manifestPath, outDir: path.join(tmp, "out"), rootDir: ROOT, formats: ["css-lang", "tailwind-v4", "dtcg"] });
  assert.ok(res.files.length >= 3);
  const jaBlock = (css: string) => [...css.matchAll(/:lang\(ja\)\s*\{([^}]*)\}/g)].map((m) => m[1]).join("\n");
  for (const [file, label] of [["tokens.css", "css-lang"], ["theme.css", "tailwind-v4"]] as const) {
    const ja = jaBlock(fs.readFileSync(path.join(tmp, "out", file), "utf8"));
    assert.match(ja, /--font-sans: [^;]*Noto Sans JP/, `${label}: JA block sets --font-sans`);
    assert.match(ja, /--leading-heading: 1\.35;/, `${label}: JA block sets --leading-heading`);
    assert.match(ja, /--leading-body: 1\.6;/, `${label}: JA block sets --leading-body`);
    assert.match(ja, /--tracking-heading: 0em;/, `${label}: JA block sets --tracking-heading`);
    assert.doesNotMatch(ja, /--font-line-height|--font-family-sans/, `${label}: no invented names next to the project's`);
  }
  const root = fs.readFileSync(path.join(tmp, "out", "tokens.css"), "utf8").split(":lang(ja)")[0];
  assert.doesNotMatch(root, /--leading-heading:/, "the layer does not repeat the project's base value");
  // Provenance is recorded on the exported tokens.
  const dtcg = JSON.parse(fs.readFileSync(path.join(tmp, "out", "tokens.dtcg.json"), "utf8"));
  assert.equal(dtcg.font.lineHeight.heading.$extensions["dev.enja.source"].name, "--leading-heading");
  console.log("PASS ja overrides are written under the project's own variable names (css-lang, tailwind-v4)");

  // The binding report lists the literals in component CSS, not the var() reads or the token file.
  const report = runBindingReport(manifestPath, [], undefined, ROOT);
  for (const want of [".card-body { line-height: 1.5 }", ".hero h1 { line-height: 1.2 }", ".banner { line-height: 1.3 }", ".hero h1 { letter-spacing: -0.02em }"]) {
    assert.ok(report.includes(want), `report lists ${want}`);
  }
  assert.ok(!report.includes("var(--leading-heading) }") && !report.includes(".card-title"), "token reads are not findings");
  assert.ok(!report.includes("tokens.css"), "the token file is skipped");
  assert.match(report, /use var\(--leading-body\), which already holds 1\.5/);
  assert.match(report, /expose it as a custom property/);
  const cli = spawnSync(path.join(ROOT, "node_modules", ".bin", "tsx"), [path.join(ROOT, "cli", "index.ts"), "layer", "--manifest", manifestPath, "--binding-report"], { cwd: ROOT, encoding: "utf8" });
  assert.equal(cli.status, 0, cli.stderr);
  assert.equal(cli.stdout.trim(), report.trim(), "enja layer --binding-report prints the report");
  assert.ok(runBindingReport(manifestPath, [path.join(FIXTURE, "tokens.css")], undefined, ROOT).includes("no hard-coded"), "--css limits what is scanned");
  console.log("PASS enja layer --binding-report lists hard-coded script-dependent values with the fix");

  // A project with an attribute-scoped theme keeps its dark values: the layer, loaded last, adds only ja overrides.
  const darkDir = path.join("tests", "fixtures", "brands", "css-vars-dark");
  const dark = exportStarter({ manifestPath: path.join(darkDir, "project-guardrails.yaml"), outDir: path.join(tmp, "dark"), rootDir: ROOT, formats: ["css-lang"] });
  assert.ok(dark.files.length >= 1);
  const layerCss = fs.readFileSync(path.join(tmp, "dark", "tokens.css"), "utf8");
  const projectCss = fs.readFileSync(path.join(darkDir, "tokens.css"), "utf8");
  const rootDecls = [...layerCss.matchAll(/(?:^|\n):root \{([^}]*)\}/g)].flatMap((m) => [...m[1].matchAll(/(--[\w-]+):/g)].map((x) => x[1]));
  for (const name of ["--color-text", "--color-surface", "--font-size-h1", "--font-family-sans"]) {
    assert.ok(!rootDecls.includes(name), `the layer does not re-declare ${name} on :root`);
  }
  // Cascade check: `:root` and `[data-theme="dark"]` have the same specificity, so on <html data-theme="dark"> the last
  // block (project first, layer last) that declares a property wins. It must still be the project's dark block.
  const cascaded = `${projectCss}\n${layerCss}`;
  const winner = (prop: string) => {
    const last = [...cascaded.matchAll(new RegExp(`(?:^|\\n)(:root|\\[data-theme="dark"\\]) \\{[^}]*${prop}: ([^;]+);`, "g"))].pop();
    return last && `${last[1]} ${last[2].trim()}`;
  };
  assert.equal(winner("--color-text"), '[data-theme="dark"] #e8ecf4', "the dark text colour survives with the layer imported last");
  assert.equal(winner("--color-surface"), '[data-theme="dark"] #10141c', "the dark surface colour survives with the layer imported last");
  assert.match(layerCss, /:lang\(ja\) \{[^}]*--font-family-sans:[^}]*Noto Sans JP/s, "the ja override is still emitted");
  console.log("PASS the layer for a project with a token source has no :root block that repeats project values");
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
