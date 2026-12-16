/** evals/rating/rate.ts: kit building, sheet parsing, agreement statistics, and the analysis on the stored example. */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { agreement, analyse, buildKey, parseSheet, raterNames, SHEET_HEADER, toCondition, type Key } from "../evals/rating/rate.js";

const dir = path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), "evals", "rating");
const key: Key = JSON.parse(fs.readFileSync(path.join(dir, "example", "key.json"), "utf8"));
const read = (f: string) => fs.readFileSync(path.join(dir, f), "utf8");

// kit: pairs by (prompt, run), shuffled and deterministic, condition hidden behind A/B
const pages = { without: [{ run: "1", prompt: "a" }, { run: "1", prompt: "b" }, { run: "2", prompt: "a" }, { run: "1", prompt: "only-without" }], with: [{ run: "1", prompt: "a" }, { run: "1", prompt: "b" }, { run: "2", prompt: "a" }] };
const k1 = buildKey(pages, ["without", "with"], 7);
assert.equal(k1.pairs.length, 3, "only pages present in both conditions are paired");
assert.deepEqual(k1, buildKey(pages, ["without", "with"], 7), "same seed, same kit");
assert.ok(k1.pairs.every((p) => [p.a, p.b].sort().join() === "with,without") && k1.pairs.map((p) => p.id).join() === "p001,p002,p003");
const big = Object.fromEntries(["without", "with"].map((c) => [c, Array.from({ length: 40 }, (_, i) => ({ run: "1", prompt: `p${i}` }))]));
const sides = buildKey(big, ["without", "with"], 1).pairs.filter((p) => p.a === "with").length;
assert.ok(sides > 8 && sides < 32, "the condition is randomly on side A or B");

// sheet parsing
assert.equal(SHEET_HEADER, read("template.csv").split("\n")[0], "the template has the sheet header");
const r = parseSheet(read("example/rater-2.csv"), key);
assert.equal(r.p004.overall, "same");
assert.equal(r.p001.hierarchy, "same", "same is case-insensitive in the sheet");
assert.deepEqual(parseSheet("pair_id,readability,line_breaks,hierarchy,overall,comment\np001,a,,B,,\"x, y\"\n", key).p001, { readability: "A", hierarchy: "B" }, "lower case accepted, blanks skipped, quoted comment");
assert.throws(() => parseSheet("pair_id,readability,line_breaks,hierarchy,overall\np001,C,,,\n", key), /pair p001, readability: "C"/);
assert.throws(() => parseSheet("pair_id,readability,line_breaks,hierarchy,overall\np999,A,,,\n", key), /unknown pair_id/);
assert.throws(() => parseSheet("pair_id,readability\np001,A\n", key), /missing the "line_breaks" column/);
assert.equal(toCondition(key.pairs[0], "A"), "with");
assert.equal(toCondition(key.pairs[0], "same"), "same");

// rater names: every rater returns sheet.csv, so repeated file names are told apart by folder
assert.deepEqual(raterNames(["r1.csv", "r2.csv"]), ["r1", "r2"]);
assert.deepEqual(raterNames(["a/sheet.csv", "b/sheet.csv", "c/other.csv"]), ["a/sheet", "b/sheet", "other"], "same file name in two folders stays two raters");
assert.throws(() => raterNames(["a/sheet.csv", "a/sheet.csv"]), /given twice/);
assert.throws(() => raterNames(["x/a/sheet.csv", "y/a/sheet.csv"]), /both named "a\/sheet"/);

// statistics
assert.deepEqual(agreement(["a", "b", "a", "b"], ["a", "b", "a", "b"]), { n: 4, percent: 1, kappa: 1 });
const k = agreement(["a", "a", "b", "b"], ["a", "b", "a", "b"]);
assert.equal(k.percent, 0.5); assert.equal(k.kappa, 0, "chance-level agreement gives kappa 0");
assert.equal(agreement(["a", "a"], ["a", "a"]).kappa, null, "kappa is n/a when chance agreement is 1");
assert.deepEqual(agreement(["a", undefined, "b"], ["a", "a", undefined]), { n: 1, percent: 1, kappa: null }, "only pairs rated by both count");

// the stored example
const raters = { "rater-1": parseSheet(read("example/rater-1.csv"), key), "rater-2": parseSheet(read("example/rater-2.csv"), key) };
const md = analyse(key, raters, parseSheet(read("example/judge.csv"), key));
assert.ok(md.includes("2 raters: rater-1, rater-2; 6 pairs"));
assert.ok(md.includes("| overall | 11 | 0 | 1 | 12 | 100% |"), "preference counts");
assert.ok(md.includes("| overall | rater-1 / rater-2 | 6 | 83% | 0.00 |"), "rater agreement");
assert.ok(md.includes("### LLM judge against the human majority") && md.includes("| hierarchy | 4 | 75% | 0.00 |"), "judge agreement with the human majority");
assert.ok(!analyse(key, { only: raters["rater-1"] }).includes("Cohen's kappa |\n|---|---|---|---|---|\n| readability"), "one rater has no agreement table");
console.log("PASS rating: kit, sheet parsing, kappa and the filled example");
