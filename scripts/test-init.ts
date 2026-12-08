import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FIX = path.join(ROOT, "tests", "fixtures", "brands");
const run = (cwd: string, ...args: string[]) =>
  spawnSync(path.join(ROOT, "node_modules", ".bin", "tsx"), [path.join(ROOT, "cli", "index.ts"), "init", ...args], { cwd, encoding: "utf8", input: "" });
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "enja-init-"));
const manifest = (d: string) => yaml.load(fs.readFileSync(path.join(d, "project-guardrails.yaml"), "utf8")) as Record<string, any>;

// Empty dir, defaults
{
  const d = tmp();
  const r = run(d, "--yes");
  assert.equal(r.status, 0, r.stderr);
  const m = manifest(d);
  assert.equal(m.locale_mode, "bilingual-en-ja");
  assert.equal(m.surface_scope, "web-app");
  assert.equal(m.empirical_sector, "tech");
  assert.equal(m.brand, undefined);
  for (const f of ["DESIGN.md", "tokens.dtcg.json", "tokens.css"]) assert.ok(fs.existsSync(path.join(d, "enja-layer", f)), f);
}

// Flags, no layer
{
  const d = tmp();
  const r = run(d, "--yes", "--locales", "ja", "--surface", "marketing", "--sector", "retail", "--name", "Shop", "--no-layer");
  assert.equal(r.status, 0, r.stderr);
  const m = manifest(d);
  assert.deepEqual([m.project_name, m.locale_mode, m.surface_scope, m.empirical_sector], ["Shop", "ja", "marketing", "retail"]);
  assert.ok(!fs.existsSync(path.join(d, "enja-layer")));
  // existing manifest is protected
  assert.equal(run(d, "--yes").status, 1);
  assert.equal(run(d, "--yes", "--force", "--no-layer").status, 0);
}

// Tailwind v4 and DTCG detection, then a layer that uses the brand
for (const [fixture, file, format] of [
  ["tailwind-v4", "theme.css", "tailwind-v4"],
  ["dtcg", "tokens.json", "dtcg"],
  ["css-vars", "tokens.css", "css-vars"],
  ["design-md", "DESIGN.md", "design-md"],
] as const) {
  const d = tmp();
  fs.mkdirSync(path.join(d, "src", "styles"), { recursive: true });
  fs.copyFileSync(path.join(FIX, fixture, file), path.join(d, "src", "styles", file));
  const r = run(d, "--yes", "--locales", "en");
  assert.equal(r.status, 0, `${fixture}: ${r.stderr}`);
  const m = manifest(d);
  assert.deepEqual(m.brand, { tokens_path: `src/styles/${file}`, tokens_format: format }, fixture);
  assert.ok(fs.existsSync(path.join(d, "enja-layer", "tokens.dtcg.json")), fixture);
  // re-running with --force must not pick up its own output as the token source
  assert.equal(run(d, "--yes", "--force", "--locales", "en").status, 0);
  assert.equal(manifest(d).brand.tokens_format, format);
}

// A previous layer in another directory is enja output, not the project's token source
{
  const d = tmp();
  assert.equal(run(d, "--yes").status, 0);
  const r = run(d, "--yes", "--force", "--out", "design");
  assert.equal(r.status, 0, r.stderr);
  assert.equal(manifest(d).brand, undefined, `enja-layer/ output must not be detected: ${r.stdout}`);
}

// `enja layer` without --manifest uses the ./project-guardrails.yaml that init wrote
{
  const d = tmp();
  assert.equal(run(d, "--yes", "--no-layer", "--name", "layer-default").status, 0);
  const r = spawnSync(path.join(ROOT, "node_modules", ".bin", "tsx"), [path.join(ROOT, "cli", "index.ts"), "layer", "--out", "out"], { cwd: d, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  assert.match(fs.readFileSync(path.join(d, "out", "DESIGN.md"), "utf8"), /layer-default/);
}

// Usage errors exit 2
assert.equal(run(tmp(), "--yes", "--sector", "nope").status, 2);
assert.equal(run(tmp(), "--yes", "--locales", "fr").status, 2);
assert.equal(run(tmp(), "--bogus").status, 2);
assert.equal(run(tmp(), "--help").status, 0);

console.log("PASS enja init: empty dir, flags, Tailwind v4 / DTCG / css-vars / DESIGN.md detection, usage errors");
