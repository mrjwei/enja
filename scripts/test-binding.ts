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
  assert.match(root, /--leading-heading: 1\.2;/, "the base keeps the project's value under its own name");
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
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
