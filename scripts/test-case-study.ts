/** Pure tests for the HP case-study label check (evals/case-studies/nextjs-hp/check-labels.ts); no browser. */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkLabels, type LabelGroup } from "../evals/case-studies/nextjs-hp/check-labels.js";
import { attribute, isExplained, parseChangeLog } from "../evals/case-studies/nextjs-hp/change-log.js";
import { keyRounds, PILOT_ROUNDS, RERUN_ROUNDS } from "../evals/case-studies/nextjs-hp/rating-key.js";
import { diffMarkdown, diffStyles } from "../evals/case-studies/nextjs-hp/design-diff.js";
import { BUILD_TIME_ROUNDS, keyRounds } from "../evals/case-studies/nextjs-hp/rating-key.js";
import { buildTimeSection, pairedSection, summarise } from "../evals/case-studies/nextjs-hp/summarise.js";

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
// paired rerun: per-pair verdicts against the pre-registered thresholds.
const must = (n: number, ja = 100) => [{ page: "/", viewport: "1280x800", elements: { ja: { ja } }, findings: [
  ...Array.from({ length: n }, () => ({ ruleId: "ja-body-leading-too-tight", lang: "ja", severity: "must" })),
] }];
const withEn = (n: number, parity = 0) => [{ page: "/", viewport: "1280x800", elements: { ja: { ja: 100 } }, findings: [
  ...Array.from({ length: n }, () => ({ ruleId: "axe:color-contrast", lang: "en", severity: "must" })),
  ...Array.from({ length: parity }, () => ({ ruleId: "locale-parity-drift", lang: "en", severity: "must" })),
] }];
const paired = (e: [number, number, number]) => pairedSection({
  A1: [must(10)], AE1: [must(e[0])], A2: [must(10)], AE2: [must(e[1])], A3: [must(10)], AE3: [must(e[2])],
}).join("\n");
const ok = paired([4, 3, 9]); // 60%, 70%, 10% fewer: two of three pairs reach 60%; pooled (16 vs 30 per 300) is 46.7% fewer
assert.ok(ok.includes("| A1 → AE1 | 10.00 | 4.00 | 60% |") && ok.includes("| A3 → AE3 | 10.00 | 9.00 | 10% |"), "per-pair reduction");
assert.ok(ok.includes("2 of 3 pairs; **not met**"), "two pairs met but the pooled mean falls short, so criterion 1 is not met");
const good = paired([4, 3, 4]);
assert.ok(good.includes("3 of 3 pairs; **met**"), "criterion 1 met when every pair and the pool reach 60%");
const one = [["A1", "AE1"]] as const;
const same = pairedSection({ A1: [must(10)], AE1: [must(5)] }, one).join("\n");
assert.ok(same.includes("50%") && same.includes("0 of 1 pairs; **not met**"), "50% fewer is below the 60% threshold");
const enUp = pairedSection({ A1: [withEn(3)], AE1: [withEn(4)] }, one).join("\n");
assert.ok(enUp.includes("**Criterion 2, findings**") && enUp.includes("every pair): **not met**"), "an EN increase fails criterion 2");
const parityUp = pairedSection({ A1: [withEn(3)], AE1: [withEn(3, 1)] }, one).join("\n");
assert.ok(parityUp.includes("every pair): **not met**"), "a parity increase fails criterion 2");
assert.deepEqual(pairedSection({ A1: [must(1)] }), [], "no pair without both sides");
const partial = pairedSection({ A1: [must(10)], AE1: [must(1)] }).join("\n");
assert.ok(partial.includes("1 of 3 pairs; **incomplete** (1 of 3 pairs measured; missing A2 → AE2, A3 → AE3)") && partial.includes("every pair): **incomplete**"), "a partial rerun is never met: verdicts wait for all three pairs");
const twoOfThree = pairedSection({ A1: [must(10)], AE1: [must(1)], A2: [must(10)], AE2: [must(1)] }).join("\n");
assert.ok(twoOfThree.includes("**incomplete**") && !twoOfThree.includes("**met**"), "two pairs at 90% are still incomplete without the third");

// rating keys carry their rounds; a key without them is the pilot kit (A/B, A2/B2)
const item = (round: string, left: string, right: string) => ({ id: "p01", round, page: "root", viewport: "1280x800", left, right });
assert.deepEqual(keyRounds({ items: [item("1", "B", "A"), item("2", "A2", "B2")] }), PILOT_ROUNDS, "pilot kit is scored as A vs B and A2 vs B2");
assert.deepEqual(keyRounds({ rounds: RERUN_ROUNDS, items: [item("3", "AE3", "A3")] }), RERUN_ROUNDS);
assert.throws(() => keyRounds({ items: [item("1", "A1", "AE1")] }), /does not match the key's rounds/, "a rerun kit without rounds is refused, not misread");

// change-log attribution
const log = parseChangeLog(`# English changes

| page | selector | property | before | after | finding |
|---|---|---|---|---|---|
| /posts | \`.badge\` | color | #999 | #666 | axe:color-contrast |
| * | \`button.icon\` | aria-label | (none) | Menu | axe:button-name |
`);
assert.equal(log.length, 2);
assert.equal(log[0].selector, ".badge");
assert.ok(isExplained("/about", log) && isExplained("/posts/", log), "a site-wide row explains every page");
const pageOnly = log.slice(0, 1);
assert.deepEqual(attribute(["/posts", "/about"], pageOnly), [{ page: "/posts", explained: true }, { page: "/about", explained: false }], "pages are explained one by one");
assert.deepEqual(parseChangeLog("# English changes\n\nNone\n"), [], "None means no changes");
assert.equal(isExplained("/posts", [{ ...log[0], finding: "" }]), false, "a row without a finding explains nothing");
assert.throws(() => parseChangeLog("| selector | finding |\n|---|---|\n| a | b |"), /missing column/, "a table without the page column is rejected");
// build-time vs retrofit (#200)
const bt = (ae: number[], b: number[]) => buildTimeSection({ AE1: [must(ae[0])], B1: [must(b[0])], AE2: [must(ae[1])], B2: [must(b[1])], AE3: [must(ae[2])], B3: [must(b[2])] }).join("\n");
assert.ok(bt([4, 3, 5], [4, 2, 5]).includes("Findings part of the rule: met"), "B no worse than AE in every pair and pooled");
assert.ok(bt([4, 3, 5], [4, 2, 6]).includes("Findings part of the rule: not met"), "one pair where B is worse fails the rule, even when the pool is better");
assert.ok(bt([4, 3, 5], [4, 2, 5]).includes("- B1–B3: 2.00 to 5.00 (range 3.00)"), "agent variance among the B builds");
assert.deepEqual(buildTimeSection({ AE1: [must(1)] }), [], "no section without both sides");
assert.equal(keyRounds({ rounds: BUILD_TIME_ROUNDS, items: [{ id: "p01", round: "1", page: "home", viewport: "1280x800", left: "B1", right: "AE1" }] }).length, 3, "build-time rounds are AE vs B");
const snapA = { styles: { body: { "font-size": "16px", "line-height": "1.8" }, h1: null }, tokens: { "--c": "#111" } } as never;
const snapB = { styles: { body: { "font-size": "16px", "line-height": "1.6" }, h1: null }, tokens: { "--c": "#222", "--d": "1" } } as never;
const dd = diffStyles(snapA, snapB);
assert.deepEqual(dd.styles.map((x) => `${x.selector}.${x.property}`), ["body.line-height"], "only differing computed values");
assert.equal(dd.tokens.length, 2, "token differences, including a token only one build has");
assert.ok(diffMarkdown("EN /", dd).includes("1 of 11 compared style values differ (9.1%)"), "markdown summary");
console.log("PASS case study: pilot labels, label check, run pooling, paired verdicts and change-log attribution");
