/** Scores the stored fixture folder (evals/fixtures/runs) with the real `enja check --pages` and compares it with the golden file. Needs Chromium. */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { scoreRuns } from "../evals/score.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const golden = JSON.parse(fs.readFileSync(path.join(ROOT, "evals", "fixtures", "golden-score.json"), "utf8"));
const score = await scoreRuns(path.join(ROOT, "evals", "fixtures", "runs"));
assert.deepEqual(score, golden, "fixture score matches evals/fixtures/golden-score.json");
assert.deepEqual(await scoreRuns(path.join(ROOT, "evals", "fixtures", "runs")), score, "scoring is deterministic");
assert.ok(score.conditions.without.totals.ja_must > score.conditions.with.totals.ja_must, "the fixture's 'without' run is worse than its 'with' run");
console.log("PASS eval score fixture: deterministic, matches golden");
