import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { EXPLAINABLE_TOKENS } from "../core/explain/explain.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const explain = (...args: string[]) =>
  spawnSync(path.join(ROOT, "node_modules", ".bin", "tsx"), [path.join(ROOT, "cli", "index.ts"), "explain", ...args], { cwd: ROOT, encoding: "utf8" });

// Token path, EN
{
  const r = explain("font.lineHeight.heading");
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /Token class: script-dependent/);
  assert.match(r.stdout, /EN median 1\.2 \(range 1\.2–1\.2\) \/ JA median 1\.4/);
  assert.match(r.stdout, /n = 379 EN \/ 379 JA/);
  assert.match(r.stdout, /public-web-css/);
  assert.match(r.stdout, /github\.com\/mrjwei\/enja\/blob\/main\/guardrails\/typography-and-cjk\/cjk-heading-leading/);
  assert.match(r.stdout, /core\/ja-heading-leading-too-tight/);
}
// Token path, JA
{
  const r = explain("font.lineHeight.heading", "--lang", "ja");
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /トークン分類: 言語依存/);
  assert.match(r.stdout, /中央値 1\.2 \(範囲 1\.2–1\.2\)/);
  assert.match(r.stdout, /ガードレール: /);
}
// Share statistics carry their % unit
{
  const r = explain("font.letterSpacing.heading");
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /EN median 44\.2% \(range 41\.1–48\.8%\)/);
}
// Rule id, EN and JA
{
  const en = explain("ja-heading-leading-too-tight");
  assert.equal(en.status, 0, en.stderr);
  assert.match(en.stdout, /Severity: must/);
  assert.match(en.stdout, /Pack: core \(built-in, rules\/packs\/core\.yaml\)/);
  assert.match(en.stdout, /Guardrail: /);
  const ja = explain("ja-heading-leading-too-tight", "--lang", "ja");
  assert.equal(ja.status, 0, ja.stderr);
  assert.match(ja.stdout, /重要度: must/);
  assert.match(ja.stdout, /ルールパック: core/);
  assert.match(ja.stdout, /日本語見出しの行間/);
}
// Per-rule severity differs from the guardrail and is explained
{
  const en = explain("ja-missing-strict-line-break");
  assert.equal(en.status, 0, en.stderr);
  assert.match(en.stdout, /Severity: should/);
  assert.match(en.stdout, /Rule severity differs from the guardrail: should \/ must/);
  assert.match(en.stdout, /Only must findings fail the run/);
  const ja = explain("ja-missing-strict-line-break", "--lang", "ja");
  assert.match(ja.stdout, /重要度: should/);
  assert.match(ja.stdout, /ガードレールとは異なる/);
}
// Every explainable token resolves, and JSON output parses
for (const t of EXPLAINABLE_TOKENS) {
  const r = explain(t, "--json");
  assert.equal(r.status, 0, `${t}: ${r.stderr}`);
  assert.equal(JSON.parse(r.stdout).id, t);
}
assert.equal(explain("font.weight.bold").status, 0, "sub-paths of font.weight resolve");
// Shares are shown as percentages
assert.match(explain("font.letterSpacing.heading").stdout, /44\.2%/);
// Errors
assert.equal(explain("no-such-id").status, 2);
assert.equal(explain().status, 2);
assert.equal(explain("x", "--lang", "fr").status, 2);

console.log("PASS enja explain: token + rule in EN and JA, JSON, unknown id exits 2");
