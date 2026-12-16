/** Pure tests of evals/score.ts aggregation and Markdown; no browser (the fixture folder test is test-eval-score-fixture.ts). */
import assert from "node:assert/strict";
import { aggregate, toMarkdown, type ScoreEntry } from "../evals/score.js";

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
assert.equal(aggregate({ x: [[entry(0, [f("a", "ja")])]] }).conditions.x.totals.ja_findings_per_100_ja, 0, "no JA elements gives 0, not NaN");
assert.deepEqual(aggregate(JSON.parse(JSON.stringify({ without: [[entry(50, [f("b", "ja")])]] }))), aggregate({ without: [[entry(50, [f("b", "ja")])]] }), "deterministic");
const md = toMarkdown(score);
assert.ok(md.includes("| without | 2 | 1 | 100 | 5 | 4 | 4.00 | 3 | 3.00 |"), "totals row");
assert.ok(md.includes("| `ja-body-leading-too-tight` | 0 | 0.00 | 3 | 3.00 |"), "per-rule row");
console.log("PASS eval score: aggregation per condition, per-rule counts, per 100 JA elements");
