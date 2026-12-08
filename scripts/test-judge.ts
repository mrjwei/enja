/** Advisory judge: parsing, failure handling, and that it never touches findings or the exit code. Needs Chromium for the last case. */
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { anthropicClient, judgeableRules, parseJudgeReply, runJudge, type JudgeClient } from "../core/check/judge.js";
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

// Default client: a stalled request times out, and an oversized image is refused before sending.
const realFetch = globalThis.fetch;
globalThis.fetch = ((_u: unknown, init?: RequestInit) =>
  new Promise((_, reject) => init?.signal?.addEventListener("abort", () => reject(init.signal!.reason)))) as typeof fetch;
const env = { ANTHROPIC_API_KEY: "test", DSB_JUDGE_TIMEOUT_MS: "50" };
const req = { rule: judged[0], rubric: "r", images: [{ locale: "en" as const, dataUri: shots.en }] };
const keepAlive = setTimeout(() => {}, 5_000); // a real socket keeps the loop alive; the fake fetch does not
await assert.rejects(anthropicClient(env)(req), /no reply within 50 ms/);
clearTimeout(keepAlive);
const huge = { ...req, images: [{ locale: "en" as const, dataUri: `data:image/png;base64,${"A".repeat(7_000_000)}` }] };
await assert.rejects(anthropicClient(env)(huge), /over the 5 MB image limit/);
globalThis.fetch = realFetch;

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
// The judge gets its own top-of-page JPEG per locale, even with screenshots off.
const seen: string[] = [];
const spy: JudgeClient = async (req) => { seen.push(...req.images.map((i) => i.dataUri.slice(0, 23))); return '{"verdict":"pass","rationale":"ok"}'; };
const noShots = await runCheck({ ...base, screenshots: false, judge: true, judgeClient: spy });
assert.deepEqual(noShots.screenshots, {});
assert.ok(noShots.advisory?.every((j) => j.verdict === "pass"));
assert.ok(seen.length === 6 && seen.every((u) => u === "data:image/jpeg;base64,"));
console.log("judge tests passed");
