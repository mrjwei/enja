import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateStyleSnapshot, type StyleSnapshot } from "../core/check/snapshot.js";
import { thresholdsFromPriors, type PriorsForChecks } from "../core/check/thresholds.js";
import { RULES, isJa, runRules, unmappedRules, type GuardrailRef, type Rule } from "../core/check/rules/index.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const readJson = (...p: string[]) => JSON.parse(fs.readFileSync(path.join(ROOT, ...p), "utf8"));

const priors = readJson("locales", "en-ja-token-priors.json") as PriorsForChecks;
const guardrails = readJson("guardrails.json").guardrails as GuardrailRef[];
const thresholds = thresholdsFromPriors(priors);

// Thresholds come from the priors.
assert.equal(thresholds.jaHeadingLineHeightMin, 1.4);

// Registered rules must map to real guardrails.
assert.deepEqual(unmappedRules(RULES, guardrails), [], "every registered rule maps to an existing guardrail id");

// Trivial rule: JA heading line-height below the prior median.
const trivial: Rule = {
  id: "trivial-ja-heading-leading",
  guardrailId: "cjk-heading-leading-and-zero-negative-tracking",
  description: "harness check",
  run: (snap, ctx) =>
    snap.elements
      .filter((e) => isJa(e) && e.role === "heading" && e.lineHeightRatio !== null && e.lineHeightRatio < ctx.thresholds.jaHeadingLineHeightMin)
      .map((element) => ({
        element,
        message: "JA heading line-height is below the empirical JA median.",
        observed: element.lineHeightRatio!,
        expected: ctx.thresholds.jaHeadingLineHeightMin,
      })),
};

const dir = path.join(ROOT, "tests", "fixtures", "snapshots");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));
assert.ok(files.length > 0, "snapshot fixtures exist");
for (const f of files) {
  const snap = readJson("tests", "fixtures", "snapshots", f) as StyleSnapshot;
  assert.deepEqual(validateStyleSnapshot(snap), [], `${f} validates`);
}

const snap = readJson("tests", "fixtures", "snapshots", "trivial-ja-heading.json") as StyleSnapshot;
const findings = runRules(snap, { guardrails, thresholds, rules: [trivial] });
assert.equal(findings.length, 1, "only the JA heading is flagged");
assert.equal(findings[0].selector, "h1");
assert.equal(findings[0].severity, guardrails.find((g) => g.id === trivial.guardrailId)!.severity);
assert.equal(findings[0].guardrailId, trivial.guardrailId);

assert.throws(
  () => runRules(snap, { guardrails, thresholds, rules: [{ ...trivial, guardrailId: "does-not-exist" }] }),
  /unknown guardrails/,
);
console.log(`PASS rule engine runs on ${files.length} stored snapshot(s) without a browser`);
