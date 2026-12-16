/** Pure tests for the HP case-study label check (evals/case-studies/nextjs-hp/check-labels.ts); no browser. */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkLabels, type LabelGroup } from "../evals/case-studies/nextjs-hp/check-labels.js";
import { summarise } from "../evals/case-studies/nextjs-hp/summarise.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const labels = JSON.parse(fs.readFileSync(path.join(ROOT, "evals", "case-studies", "nextjs-hp", "pilot-2026-12", "pilot-B0", "labels.json"), "utf8")) as { groups: LabelGroup[] };
assert.equal(labels.groups.length, 38, "all 38 labelled pilot groups are kept");
assert.ok(labels.groups.every((g) => g.label === "correct" || g.label === "false-positive"), "every group is labelled");
assert.ok(labels.groups.filter((g) => g.label === "false-positive" && !g.rule.startsWith("axe:")).every((g) => g.expect === "absent"), "enja false positives must stay absent");

const g = (over: Partial<LabelGroup>): LabelGroup => ({
  group: 1, rule: "ja-body-leading-too-tight", lang: "ja", observed: "1.5", pages: ["/about"], example_selector: "main > p", label: "correct", expect: "reported", ...over,
});
const entry = (page: string, findings: object[]) => ({ page, viewport: "1280x800", findings: findings as never[] });
const leading = { ruleId: "ja-body-leading-too-tight", lang: "ja", observed: "1.5", selector: "main > p" };
const drift = { ruleId: "locale-parity-drift", lang: "en", observed: '"rgb(156, 163, 175)"', selector: "html", samples: ["header a[lang=ja]"] };

assert.deepEqual(checkLabels([entry("/about", [leading])], [g({})]), [], "a correct group still reported passes");
assert.equal(checkLabels([entry("/about", [])], [g({})]).length, 1, "a correct group that disappears fails");
assert.equal(checkLabels([entry("/posts", [leading])], [g({})]).length, 1, "reported on another page only does not count");
assert.deepEqual(checkLabels([entry("/about/", [leading])], [g({})]), [], "trailing slash on the page path is ignored");

const fp = g({ rule: "locale-parity-drift", lang: "en", observed: '"rgb(156, 163, 175)"', example_selector: "header a[lang=ja]", label: "false-positive", expect: "absent" });
assert.deepEqual(checkLabels([entry("/about", [])], [fp]), [], "an absent false positive passes");
assert.equal(checkLabels([entry("/about", [drift])], [fp]).length, 1, "a false positive that comes back fails");
assert.equal(checkLabels([entry("/about", [{ ...drift, observed: "x" }])], [fp]).length, 1, "matched by a sample selector when the value changes");
assert.deepEqual(checkLabels([entry("/about", [{ ...drift, observed: "x", samples: ["main a"] }])], [fp]), [], "other drift on the page is not this group");
assert.deepEqual(checkLabels([entry("/about", [])], [g({ expect: "not-checked" })]), [], "not-checked groups are skipped");

// summarise pools runs: rates over pooled JA elements, counts as means per run.
const run = (n: number) => [{ page: "/", viewport: "1280x800", elements: { ja: { ja: 100 } }, findings: [
  ...Array.from({ length: n }, () => ({ ruleId: "ja-body-leading-too-tight", lang: "ja", severity: "must" })),
  { ruleId: "ja-measure-too-long", lang: "ja", severity: "should" },
  { ruleId: "axe:color-contrast", lang: "en", severity: "must" },
  { ruleId: "axe:color-contrast", lang: "ja", severity: "must" },
] }];
const md = summarise({ B0: [run(2), run(4)] });
assert.ok(md.includes("| B0 | 2 | 100 | 4 | 4.00 | 4.00 | 0 | 1 | 2 |"), "two runs pool into one totals row");
console.log("PASS case study: pilot labels, label check and run pooling");
