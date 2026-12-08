/** Advisory judge: parsing, failure handling, and that it never touches findings or the exit code. Needs Chromium for the last case. */
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { judgeableRules, parseJudgeReply, runJudge, type JudgeClient } from "../core/check/judge.js";
import { loadPacks } from "../core/rules/load.js";
import { runCheck } from "../cli/check.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rules = loadPacks(["core"]);
const judged = judgeableRules(rules);
assert.deepEqual(judged.map((r) => r.guardrail_id).sort(), ["avoid-nested-card-clutter", "hierarchy-via-multi-signal-contrast", "single-primary-action-per-region"]);

assert.deepEqual(parseJudgeReply('noise {"verdict":"concern","rationale":"two primary buttons"} tail'), { verdict: "concern", rationale: "two primary buttons" });
assert.equal(parseJudgeReply("not json"), undefined);
assert.equal(parseJudgeReply('{"verdict":"maybe","rationale":"x"}'), undefined);

const shots = { en: "data:image/png;base64,AAAA", ja: "data:image/png;base64,BBBB" };
const ok: JudgeClient = async () => '{"verdict":"pass","rationale":"fine"}';
const out = await runJudge({ rules, rubrics: {}, screenshots: shots, client: ok });
assert.equal(out.length, 3);
assert.ok(out.every((j) => j.advisory === true && j.verdict === "pass" && j.locales.join() === "en,ja"));

const boom: JudgeClient = async () => { throw new Error("offline"); };
assert.ok((await runJudge({ rules, rubrics: {}, screenshots: shots, client: boom })).every((j) => j.verdict === "unavailable"));
assert.ok((await runJudge({ rules, rubrics: {}, screenshots: {}, client: ok })).every((j) => j.verdict === "unavailable"));

// A judge that always reports concerns leaves findings and summary identical to a run without it.
const concern: JudgeClient = async () => '{"verdict":"concern","rationale":"bad"}';
const page = path.join(ROOT, "tests", "fixtures", "pages", "good.html");
const base = { url: page, mode: { kind: "set-lang" } as const, screenshots: true, today: "2026-01-01" };
const plain = await runCheck(base);
const judgedRun = await runCheck({ ...base, judge: true, judgeClient: concern });
assert.deepEqual(judgedRun.findings, plain.findings);
assert.deepEqual(judgedRun.summary, plain.summary);
assert.equal(judgedRun.advisory?.length, 3);
assert.ok(!plain.advisory);
console.log("judge tests passed");
