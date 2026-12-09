import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { JA_FALLBACK_GUARDRAIL_ID, splitFontStack } from "../core/brand/resolve-brand.js";
import { exportStarter } from "../cli/layer.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BRANDS = path.join(ROOT, "tests", "fixtures", "brands");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "enja-roles-"));
const layer = (fixture: string, manifest = "project-guardrails.yaml") => {
  const out = path.join(tmp, fixture);
  const res = exportStarter({ manifestPath: path.join(BRANDS, fixture, manifest), outDir: out, rootDir: ROOT });
  return { res, tokens: JSON.parse(fs.readFileSync(path.join(out, "tokens.dtcg.json"), "utf8")), out };
};

const fallbackOverrides = (tokens: any) =>
  (tokens.$extensions["dev.enja"].layer_overrides ?? []).filter((o: any) => o.evidence.key === JA_FALLBACK_GUARDRAIL_ID);

// splitFontStack
{
  const s = splitFontStack(["Inter", "IBM Plex Sans JP", "system-ui", "sans-serif"]);
  assert.deepEqual(s, { latin: ["Inter", "system-ui", "sans-serif"], ja: ["IBM Plex Sans JP"], mixed: true });
  assert.equal(splitFontStack(["Inter", "sans-serif"]).mixed, false);
}

// Theme-grouped DTCG with brand.roles: primary, hover and both stacks resolve; no placeholder palette.
{
  const { res, tokens, out } = layer("theme-grouped");
  assert.equal(tokens["color-light"].solid["9"].$value.hex.toLowerCase(), "#2b5fd9");
  assert.equal(tokens["color-light"].solid["10"].$value.hex.toLowerCase(), "#2352bd");
  assert.equal(tokens.color, undefined, "no placeholder palette");
  assert.deepEqual(tokens.fontFamily.sans.$value, ["Inter", "system-ui", "sans-serif"]);
  assert.equal(fallbackOverrides(tokens).length, 0, "a declared font-ja needs no fallback override");
  const ja = JSON.parse(fs.readFileSync(path.join(out, "tokens.ja.json"), "utf8"));
  assert.ok(JSON.stringify(ja).includes("Noto Sans JP"), "JA output carries the declared JA stack");
  assert.ok(!res.warnings.some((w) => w.code === "unresolved-role"));
}

// The same tokens without roles: naming heuristics find the solid scale (base 9, not the dark theme) and the fonts.
{
  const dir = path.join(tmp, "no-roles");
  fs.mkdirSync(dir);
  fs.copyFileSync(path.join(BRANDS, "theme-grouped", "tokens.json"), path.join(dir, "tokens.json"));
  fs.writeFileSync(
    path.join(dir, "project-guardrails.yaml"),
    fs.readFileSync(path.join(BRANDS, "theme-grouped", "project-guardrails.yaml"), "utf8").replace(/  roles:[^]*$/, ""),
  );
  const r = exportStarter({ manifestPath: path.join(dir, "project-guardrails.yaml"), outDir: path.join(dir, "out"), rootDir: ROOT });
  const t = JSON.parse(fs.readFileSync(path.join(dir, "out", "tokens.dtcg.json"), "utf8"));
  assert.equal(t["color-light"].solid["9"].$value.hex.toLowerCase(), "#2b5fd9");
  assert.deepEqual(t.fontFamily.sans.$value, ["Inter", "system-ui", "sans-serif"]);
  assert.ok(fs.readFileSync(path.join(dir, "out", "tokens.ja.json"), "utf8").includes("Noto Sans JP"), "font-ja found by name");
  assert.ok(!r.warnings.some((w) => w.code === "unresolved-role"));
}

// CSS vars with a mixed stack: IBM Plex Sans JP stays in the JA output; Latin output drops it.
{
  const { res, tokens, out } = layer("css-vars-mixed");
  assert.deepEqual(tokens.font.family.sans.$value, ["Inter", "IBM Plex Sans JP", "system-ui", "sans-serif"], "the project's stack is passed through as it is");
  const ja = JSON.parse(fs.readFileSync(path.join(out, "tokens.ja.json"), "utf8"));
  assert.ok(JSON.stringify(ja).includes("IBM Plex Sans JP"), "mixed stack keeps its JA family");
  assert.equal(fallbackOverrides(tokens).length, 0, "no fallback override when a JA family is present");
  assert.ok(!res.messages.some((m) => m.includes("proposing the fallback")));
  assert.equal(tokens.color.brand.$root.$value.hex.toLowerCase(), "#0b7a75", "a token that is also a group keeps its value under $root");
  assert.equal(tokens.color.brand.hover.$value.hex.toLowerCase(), "#09645f");
}

// A token file with no resolvable primary: warning that names what was searched, no "No brand tokens" message.
{
  const dir = path.join(tmp, "no-primary");
  fs.mkdirSync(dir);
  fs.copyFileSync(path.join(BRANDS, "no-primary", "tokens.css"), path.join(dir, "tokens.css"));
  const manifest = path.join(dir, "project-guardrails.yaml");
  fs.writeFileSync(manifest, fs.readFileSync(path.join(BRANDS, "css-vars-mixed", "project-guardrails.yaml"), "utf8"));
  const r = exportStarter({ manifestPath: manifest, outDir: path.join(dir, "out"), rootDir: ROOT });
  const w = r.warnings.find((x) => x.code === "unresolved-role");
  assert.ok(w, "warns when no primary resolves");
  assert.ok(w!.message.includes("Searched:") && w!.message.includes("brand.roles.primary") && w!.message.includes("color.primary") && w!.message.includes("roles:"));
  assert.ok(!r.messages.some((m) => m.includes("No brand tokens supplied")));
  // A role that points nowhere is reported by name.
  fs.writeFileSync(manifest, fs.readFileSync(manifest, "utf8") + '  roles:\n    primary: "color.nope"\n');
  const r2 = exportStarter({ manifestPath: manifest, outDir: path.join(dir, "out2"), rootDir: ROOT });
  assert.ok(r2.warnings.some((x) => x.code === "unresolved-role" && x.path === "color.nope"));
}

// `enja init`: errors without --yes, warns with --yes, names paths and a roles example.
{
  const run = (cwd: string, ...args: string[]) =>
    spawnSync(path.join(ROOT, "node_modules", ".bin", "tsx"), [path.join(ROOT, "cli", "index.ts"), "init", ...args], { cwd, encoding: "utf8", input: "" });
  const mk = () => {
    const d = fs.mkdtempSync(path.join(tmp, "init-"));
    fs.copyFileSync(path.join(BRANDS, "no-primary", "tokens.css"), path.join(d, "tokens.css"));
    return d;
  };
  const strict = mk();
  const e = run(strict, "--locales", "en");
  assert.equal(e.status, 1, e.stdout + e.stderr);
  assert.ok(e.stderr.includes("Searched:") && e.stderr.includes("brand:") && e.stderr.includes("roles:") && e.stderr.includes("primary:"), e.stderr);
  assert.ok(!fs.existsSync(path.join(strict, "enja-layer")), "no layer is written on the error path");
  const lenient = mk();
  const w = run(lenient, "--yes", "--locales", "en");
  assert.equal(w.status, 0, w.stderr);
  assert.ok(w.stderr.includes("unresolved-role") && w.stderr.includes("Searched:"), w.stderr);
  assert.ok(fs.existsSync(path.join(lenient, "enja-layer", "tokens.dtcg.json")));
  // A resolvable file is unaffected.
  const ok = fs.mkdtempSync(path.join(tmp, "init-ok-"));
  fs.copyFileSync(path.join(BRANDS, "css-vars-mixed", "tokens.css"), path.join(ok, "tokens.css"));
  assert.equal(run(ok, "--locales", "bilingual").status, 0);
}
console.log("PASS brand role resolution (roles, heuristics, mixed stacks, honest messages)");
