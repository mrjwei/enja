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
