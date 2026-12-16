/** Pure tests of evals/score.ts aggregation and Markdown; no browser (the fixture folder test is test-eval-score-fixture.ts). */
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { aggregate, checkSamePrompts, promptIds, toMarkdown, type ScoreEntry } from "../evals/score.js";

const f = (ruleId: string, lang: string, severity = "must", waived?: boolean) => ({ ruleId, lang, severity, ...(waived ? { waived: true } : {}) });
const entry = (ja: number, findings: ReturnType<typeof f>[]): ScoreEntry => ({ page: "/settings.html", viewport: "1280x800", elements: { en: { ja: 0 }, ja: { ja } }, findings });

const score = aggregate({
  without: [[entry(50, [f("ja-body-leading-too-tight", "ja"), f("ja-body-leading-too-tight", "ja"), f("axe:color-contrast", "en"), f("ja-measure-too-long", "ja", "should"), f("ja-faux-italic", "ja", "must", true)])], [entry(50, [f("ja-body-leading-too-tight", "ja")])]],
  with: [[entry(100, [])]],
});
assert.deepEqual(Object.keys(score.conditions), ["with", "without"], "conditions sorted");
const w = score.conditions.without;
assert.equal(w.runs, 2);
assert.equal(w.ja_elements, 100);
assert.deepEqual(w.rules["ja-body-leading-too-tight"], { count: 3, ja_count: 3, per_100_ja: 3 }, "per 100 JA elements over both runs");
assert.equal(w.rules["axe:color-contrast"].ja_count, 0, "an EN finding is counted but not as JA");
assert.ok(!("ja-faux-italic" in w.rules), "waived findings are not counted");
assert.deepEqual(w.totals, { findings: 5, must: 4, ja_findings: 4, ja_must: 3, ja_findings_per_100_ja: 4, ja_must_per_100_ja: 3 });
assert.equal(score.conditions.with.totals.ja_findings_per_100_ja, 0);
const noJa = aggregate({ x: [[entry(0, [f("a", "ja")])]] }).conditions.x;
assert.equal(noJa.totals.ja_findings_per_100_ja, null, "no JA elements gives null (n/a), not a clean 0");
assert.equal(noJa.rules.a.per_100_ja, null);
assert.ok(toMarkdown({ conditions: { x: noJa } }).includes("| x | 1 | 1 | 0 | 1 | 1 | n/a | 1 | n/a |"), "n/a in the totals row");
assert.deepEqual(aggregate(JSON.parse(JSON.stringify({ without: [[entry(50, [f("b", "ja")])]] }))), aggregate({ without: [[entry(50, [f("b", "ja")])]] }), "deterministic");
const md = toMarkdown(score);
assert.ok(md.includes("| without | 2 | 1 | 100 | 5 | 4 | 4.00 | 3 | 3.00 |"), "totals row");
assert.ok(md.includes("| `ja-body-leading-too-tight` | 0 | 0.00 | 3 | 3.00 |"), "per-rule row");
// prompt sets: one-locale pages and runs with different prompts are errors, not silent skips
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "enja-score-test-"));
for (const f of ["a.en.html", "a.ja.html", "b.en.html", "c.ja.html"]) fs.writeFileSync(path.join(tmp, f), "");
assert.throws(() => promptIds(tmp), /b\.en\.html has no b\.ja\.html; c\.ja\.html has no c\.en\.html/);
for (const f of ["b.en.html", "c.ja.html"]) fs.rmSync(path.join(tmp, f));
assert.deepEqual(promptIds(tmp), ["a"]);
checkSamePrompts({ "without/1": ["a", "b"], "with/1": ["a", "b"] });
assert.throws(() => checkSamePrompts({ "without/1": ["a", "b"], "with/1": ["a"] }), /with\/1 has \[a\]/);
console.log("PASS eval score: aggregation per condition, per-rule counts, per 100 JA elements");
