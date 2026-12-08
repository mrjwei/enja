import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadPack, loadPacks } from "../core/rules/load.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fx = path.join(ROOT, "tests", "fixtures", "rule-packs");
const readJson = (...p: string[]) => JSON.parse(fs.readFileSync(path.join(ROOT, ...p), "utf8"));

// Valid YAML pack loads by path.
const pack = loadPack("./valid-pack.yaml", fx);
assert.equal(pack.rules.length, 2);
assert.equal(pack.rules[0].check.kind, "dom");

// Every rule's guardrail_id exists in guardrails.json.
const ids = new Set((readJson("guardrails.json").guardrails as Array<{ id: string }>).map((g) => g.id));
for (const r of pack.rules) if (r.guardrail_id) assert.ok(ids.has(r.guardrail_id), `unknown guardrail ${r.guardrail_id}`);

// Invalid pack is rejected with schema errors.
assert.throws(() => loadPack("./invalid-pack.yaml", fx), /Invalid rule pack/);

// Duplicate ids within a pack, and across packs, are rejected.
assert.throws(() => loadPack("./duplicate-ids.json", fx), /duplicate rule id "dup"/);
assert.throws(() => loadPacks(["./valid-pack.yaml", "./valid-pack.yaml"], fx), /appears in both/);
assert.equal(loadPacks(["./valid-pack.yaml"], fx).length, 2);

// Missing files and unknown built-in ids fail clearly.
assert.throws(() => loadPack("./nope.yaml", fx), /not found/);
assert.throws(() => loadPack("no-such-pack"), /Unknown built-in rule pack/);
assert.throws(() => loadPack("../escape"), /not found/);

// Enum slugs added by the schema exist in locales/ja.json and match the schema.
const schema = readJson("schemas", "rule-pack.schema.json");
const rule = schema.$defs.rule.properties;
const ja = readJson("locales", "ja.json");
const groups: Record<string, string[]> = {
  rule_check_kind: rule.check.properties.kind.enum,
  rule_locale: rule.locales.items.enum,
  guardrail_severity: rule.severity.enum,
};
for (const [group, slugs] of Object.entries(groups)) {
  for (const s of slugs) assert.ok(typeof ja[group]?.[s] === "string" && ja[group][s].length > 0, `ja.json missing ${group}.${s}`);
}
const gSchema = readJson("schemas", "guardrail.schema.json");
assert.deepEqual(rule.severity.enum, gSchema.properties.severity.enum);
assert.deepEqual(rule.surface_scope.enum, gSchema.properties.surface_scope.enum);

console.log("PASS rule-pack schema + loader");

// Built-in core pack: every guardrail has a rule, severities match, snapshot rules exist, and every built-in snapshot rule is selected.
{
  const { ALL_RULES } = await import("../core/check/rules/all.js");
  const guardrails = readJson("guardrails.json").guardrails as Array<{ id: string; severity: string }>;
  const core = loadPack("core").rules;
  for (const g of guardrails) {
    const rules = core.filter((r) => r.guardrail_id === g.id);
    assert.ok(rules.length > 0, `core pack has no rule for guardrail ${g.id}`);
    for (const r of rules) assert.equal(r.severity, g.severity, `${r.id} severity must match ${g.id}`);
  }
  const snapshotIds = new Set(core.filter((r) => r.check.kind === "snapshot").map((r) => r.check.params?.rule));
  for (const r of ALL_RULES) assert.ok(snapshotIds.has(r.id), `core pack is missing snapshot rule ${r.id}`);
  for (const id of snapshotIds) assert.ok(ALL_RULES.some((r) => r.id === id), `core pack names unknown snapshot rule ${String(id)}`);
  const kinds = core.reduce<Record<string, number>>((n, r) => ((n[r.check.kind] = (n[r.check.kind] ?? 0) + 1), n), {});
  assert.ok(kinds.manual > 0 && kinds.axe > 0 && kinds.snapshot > 0, "core pack mixes snapshot, axe and manual rules");
}

// Glossary 表記ゆれ matching ignores variants that are really the preferred spelling.
{
  const { glossaryHits } = await import("../core/check/dispatch.js");
  const glossary = [{ preferred: "ユーザー", variants: ["ユーザ"] }];
  assert.equal(glossaryHits("ユーザーを追加", glossary).length, 0, "preferred spelling is not a variant");
  assert.deepEqual(glossaryHits("ユーザを追加", glossary), [{ variant: "ユーザ", preferred: "ユーザー" }]);
  assert.equal(loadPack("ja-microcopy").rules.length, 2);
  assert.equal(loadPack("ja-forms").rules.length, 7);
}

// Domain packs: each rule names an existing playbook heading and a guardrail (when mapped).
for (const id of ["fintech", "healthcare", "public-sector", "data-saas"]) {
  for (const r of loadPack(id).rules) {
    assert.ok(r.playbook, `${r.id} must cite a playbook section`);
    const lines = fs.readFileSync(path.join(ROOT, "playbooks", `${r.playbook!.id}.md`), "utf8").split("\n");
    assert.ok(lines.some((l) => l.startsWith("#") && l.includes(r.playbook!.section)), `${r.id}: heading "${r.playbook!.section}" not found in playbooks/${r.playbook!.id}.md`);
    if (r.guardrail_id) assert.ok(ids.has(r.guardrail_id), `${r.id}: unknown guardrail ${r.guardrail_id}`);
  }
}

// Team-local pack loads through a manifest, resolved relative to the manifest, and uses the shared schema.
{
  const { loadManifestRuleConfig } = await import("../core/rules/manifest.js");
  const cfg = loadManifestRuleConfig(path.join(ROOT, "tests", "fixtures", "rules", "acme-manifest.yaml"));
  assert.deepEqual(cfg.rulePacks, ["ja-microcopy", "./acme.yaml"]);
  const rules = loadPacks(cfg.rulePacks, cfg.baseDir);
  assert.ok(rules.some((r) => r.id === "acme-banned-words") && rules.some((r) => r.id === "ja-microcopy-glossary-variants"));
}

// Compliance matrix: pass / fail / waived / needs-review, n/a per locale, and a separate parity section.
{
  const { buildCompliance, toWaivers, activeWaiverFor, expiredWaiverFindings } = await import("../core/check/compliance.js");
  const mk = (id: string, locales: Array<"en" | "ja" | "both">, kind: "dom" | "manual") => ({
    id, title: id, title_ja: id, severity: "must" as const, locales, surface_scope: "both" as const, check: { kind }, sources: [{ title: "t", type: "community-spec" }],
  });
  const rules = [mk("r-ja", ["ja"], "dom"), mk("r-both", ["both"], "dom"), mk("r-man", ["both"], "manual")];
  const waivers = toWaivers([{ rule_id: "r-both", reason: "documented waiver reason", owner: "team", expires: "2026-12-31" }, { rule_id: "gone", reason: "documented waiver reason", owner: "team", expires: "2026-01-01" }], "2026-12-07");
  assert.deepEqual(waivers.map((w) => w.expired), [false, true]);
  const f = (ruleId: string, lang: string) => ({ ruleId, guardrailId: "", severity: "must" as const, selector: "x", lang, message: "m" });
  const findings = [f("r-ja", "ja"), { ...f("r-both", "en"), waived: activeWaiverFor(f("r-both", "en"), waivers) }, f("locale-parity-drift", "ja")];
  const c = buildCompliance({ rules, locales: ["en", "ja"], findings, manual: [{ ruleId: "r-man", title: "", title_ja: "", severity: "must", lang: "en" }], waivers, pairRules: [{ id: "locale-parity-drift", description: "d" }], today: "2026-12-07" });
  const cell = (id: string, l: "en" | "ja") => c.rows.find((r) => r.ruleId === id)!.cells[l];
  assert.equal(cell("r-ja", "en"), "n/a");
  assert.equal(cell("r-ja", "ja"), "fail");
  assert.equal(cell("r-both", "en"), "waived");
  assert.equal(cell("r-both", "ja"), "pass");
  assert.equal(cell("r-man", "ja"), "needs-review");
  assert.equal(c.parity[0].status, "fail");
  assert.equal(expiredWaiverFindings(waivers).length, 1);
}
