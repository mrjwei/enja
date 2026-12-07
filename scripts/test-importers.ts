import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { importTailwindV4File } from "../core/importers/tailwind-v4.js";
import { importDtcg, importDtcgPath } from "../core/importers/dtcg.js";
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
}

try {
  runTests();
} catch (err) {
  console.error("test-importers failed:", err);
  process.exit(1);
}
