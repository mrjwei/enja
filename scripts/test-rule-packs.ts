import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadPack, loadPacks } from "../cli/io/rules.js";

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
    for (const r of rules) {
      // a snapshot rule may declare its own severity; the pack must agree with it, otherwise with the guardrail
      const impl = r.check.kind === "snapshot" ? ALL_RULES.find((x) => x.id === r.check.params?.rule) : undefined;
      assert.equal(r.severity, impl?.severity ?? g.severity, `${r.id} severity must match ${impl?.severity ? "its rule" : g.id}`);
    }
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
  const { loadManifestRuleConfig } = await import("../cli/io/rules.js");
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

// Layer-side enforcement: auto-fix script-dependent tokens, warn (never change) for brand colours.
{
  const { enforceLayer } = await import("../core/rules/enforce-layer.js");
  const { calibrateEnToJa } = await import("../core/calibrate/en-to-ja.js");
  const { thresholdsFromPriors } = await import("../core/check/thresholds.js");
  const priors = readJson("locales", "en-ja-token-priors.json");
  const thresholds = thresholdsFromPriors(priors);
  const layer = calibrateEnToJa({ surface_scope: "web-app", empirical_sector: "tech" }, priors);

  // A clean calibrated layer needs no fixes.
  assert.equal(enforceLayer(layer, { thresholds, jaStack: ["Noto Sans JP", "sans-serif"] }).fixes.length, 0);

  // Script-dependent tokens are repaired: heading leading, heading tracking, Latin-only stack.
  const broken = structuredClone(layer);
  const set = (path: string, v: unknown) => { broken.overrides.find((o) => o.path === path)!.target_value = v as never; };
  set("font.lineHeight.heading", 1.1);
  set("font.letterSpacing.heading", { value: -0.03, unit: "rem" });
  const fixed = enforceLayer(broken, { thresholds, jaStack: ["Inter", "system-ui", "sans-serif"], brandColors: { primary: "#ffdd00" } });
  const byPath = (p: string) => fixed.layer.overrides.find((o) => o.path === p)!;
  assert.equal(byPath("font.lineHeight.heading").target_value, thresholds.jaHeadingLineHeightMin, "heading leading raised to the priors floor");
  assert.deepEqual(byPath("font.letterSpacing.heading").target_value, { value: 0, unit: "rem" }, "negative heading tracking reset");
  const stack = byPath("font.family.sans").target_value as string[];
  assert.ok(stack.includes("Noto Sans JP") && stack[stack.length - 1] === "sans-serif", "Japanese families added before the generic fallback");
  assert.deepEqual(fixed.fixes.map((f) => f.rule).sort(), ["ja-heading-leading-too-tight", "ja-heading-negative-tracking", "ja-latin-only-font-stack"]);
  assert.equal(broken.overrides.find((o) => o.path === "font.lineHeight.heading")!.target_value, 1.1, "input layer is not mutated");

  // A brand colour that fails contrast only warns; nothing about it is rewritten.
  const warned = fixed.warnings.find((w) => w.code === "low-contrast");
  assert.ok(warned && warned.path === "color.primary", "low-contrast brand primary warns");
  assert.ok(!fixed.fixes.some((f) => f.path.startsWith("color.")), "brand colours are never fixed");

  // A non-script-dependent override that breaks a rule is reported, not rewritten.
  const review = structuredClone(layer);
  review.overrides.push({ path: "font.lineHeight.heading", base_value: 1.2, target_value: 1.0, class: "review", evidence: { source: "guardrail", key: "x" } });
  const r = enforceLayer({ ...review, overrides: review.overrides.slice(-1) }, { thresholds });
  assert.equal(r.fixes.length, 0);
  assert.equal(r.warnings[0].code, "not-script-dependent");
}
{
  const { generateJaLayer } = await import("../core/rules/enforce-layer.js");
  const out = generateJaLayer({ surface_scope: "web-app", empirical_sector: "tech" }, readJson("locales", "en-ja-token-priors.json"), { jaStack: ["Inter", "sans-serif"], brandColors: { primary: "#ffdd00" } });
  assert.ok(out.fixes.some((f) => f.rule === "ja-latin-only-font-stack") && out.warnings.some((w) => w.code === "low-contrast"), "generateJaLayer enforces on generation");
}
