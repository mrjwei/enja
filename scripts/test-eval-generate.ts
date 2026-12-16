/** evals/generate.ts: planning, prompt assembly, reply parsing, feedback text, and a run against a local mock of the API (no key, no network, no browser). */
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { assemblePrompt, buildPlan, callRange, extractHtml, feedbackMessage, isTruncated, retrofitMessage, layerFiles, parseOptions, withSystem } from "../evals/generate.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const o = parseOptions([]);
const plan = buildPlan(o);
assert.equal(plan.length, 10 * 2 * 3, "10 prompts x 2 locales x 3 conditions x 1 run");
assert.deepEqual(plan.slice(0, 20).map((i) => i.condition).filter((c, i, a) => a.indexOf(c) === i), ["without"], "'without' comes first, so the retrofit finds its base pages");
assert.deepEqual(buildPlan(parseOptions(["--conditions", "with-scratch,with,without", "--prompts", "settings", "--locales", "en"])).map((i) => i.condition), ["without", "with", "with-scratch"], "plan order is canonical whatever the flag order");
assert.deepEqual(callRange(plan, 3), { min: 20 + 20, max: 20 + 20 * 3 + 20 * 4 }, "retrofit: 0 to rounds calls; scratch: 1 to 1+rounds; without: 1");
assert.equal(buildPlan(parseOptions(["--runs", "3", "--prompts", "settings", "--conditions", "with"])).length, 6);
assert.throws(() => parseOptions(["--prompts", "nope"]), /Unknown prompt/);
assert.throws(() => parseOptions(["--runs", "0"]), /at least 1/);
assert.throws(() => parseOptions(["--bogus"]), /Unknown option/);

const ja = assemblePrompt("signup", "ja", "brand");
const rf = retrofitMessage("PROMPT TEXT", "<p>page</p>", [{ ruleId: "ja-body-leading-too-tight", severity: "must", message: "leading too tight", selector: "p" }], "en");
assert.ok(rf?.includes("PROMPT TEXT") && rf.includes("<p>page</p>") && rf.includes("ja-body-leading-too-tight at p") && rf.includes("journey 3") && rf.includes("page | selector | property | before | after | finding"), "retrofit message: prompt, page, findings, change-log table for EN");
assert.ok(!retrofitMessage("P", "<p/>", [{ ruleId: "x", severity: "must", message: "m" }], "ja")?.includes("change"), "no change-log request for the JA page");
assert.equal(retrofitMessage("P", "<p/>", [], "ja"), undefined, "a clean base page needs no call");
assert.ok(ja.includes("ふりがな") && ja.includes('"color"') && !ja.includes("{{") && !ja.includes("id: signup"), "JA prompt with the token file inlined, no front matter");
const np = assemblePrompt("signup", "en", "new-project");
assert.ok(np.includes("no existing brand") && !np.includes('"$value"'), "new-project variant has no brand file");

assert.equal(extractHtml("Here:\n```html\n<!doctype html><p>x</p>\n```\nDone"), "<!doctype html><p>x</p>\n");
assert.equal(extractHtml("<!DOCTYPE html><html></html>"), "<!DOCTYPE html><html></html>\n", "bare document accepted");
assert.throws(() => extractHtml("sorry, no"), /no HTML/);
const fb = feedbackMessage([{ ruleId: "ja-body-leading-too-tight", severity: "must", message: "leading too tight", selector: "p", observed: 1.3, expected: 1.65 }, { ruleId: "x", severity: "should", message: "m" }, { ruleId: "y", severity: "must", message: "w", waived: true }], "ja");
assert.ok(fb?.includes("ja-body-leading-too-tight at p") && fb.includes("1 must finding") && !fb.includes("- x"), "feedback lists unwaived must findings only");
assert.equal(feedbackMessage([{ ruleId: "x", severity: "should", message: "m" }], "en"), undefined, "no feedback when clean");

assert.ok(isTruncated({ stop_reason: "max_tokens" }) && !isTruncated({ stop_reason: "end_turn" }) && !isTruncated({}), "max_tokens marks a cut-off reply");
assert.deepEqual(layerFiles("brand"), ["DESIGN.md", "tokens.css"]);
assert.deepEqual(layerFiles("new-project"), [], "new-project: no layer, so 'with' gets no palette 'without' lacks");
const npSystem = withSystem({ variant: "new-project" });
assert.ok(npSystem.includes("enja skill") && !npSystem.includes("\n# enja-layer/"), "new-project system prompt is SKILL.md alone");

const run = (args: string[], env: Record<string, string | undefined>) =>
  new Promise<{ status: number | null; out: string }>((resolve) => {
    const e = { ...process.env, ...env } as NodeJS.ProcessEnv;
    for (const k of Object.keys(env)) if (env[k] === undefined) delete e[k];
    const p = spawn("npx", ["tsx", "evals/generate.ts", ...args], { cwd: ROOT, env: e });
    let out = "";
    p.stdout.on("data", (d) => (out += d)); p.stderr.on("data", (d) => (out += d));
    p.on("close", (status) => resolve({ status, out }));
  });

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "enja-gen-test-"));
const dry = await run(["--prompts", "settings", "--out", tmp], { ANTHROPIC_API_KEY: undefined });
assert.equal(dry.status, 0, "dry run without a key exits 0");
assert.ok(dry.out.includes("Plan: 6 page(s)") && dry.out.includes("nothing was generated"), "prints the plan");
assert.equal(fs.readdirSync(tmp).length, 0, "and writes nothing");

const hits: { key?: string; body: any }[] = [];
const server = http.createServer((req, res) => {
  let b = ""; req.on("data", (d) => (b += d));
  req.on("end", () => {
    hits.push({ key: String(req.headers["x-api-key"]), body: JSON.parse(b) });
    res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify({ content: [{ type: "text", text: "```html\n<!doctype html><html lang=\"x\"><body>ok</body></html>\n```" }], usage: { input_tokens: 10, output_tokens: 5 } }));
  });
});
await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
const env = { ANTHROPIC_API_KEY: "sk-test-key", ANTHROPIC_BASE_URL: `http://127.0.0.1:${(server.address() as { port: number }).port}` };
const noYes = await run(["--prompts", "settings", "--out", tmp], env);
assert.ok(noYes.status === 0 && noYes.out.includes("Add --yes") && hits.length === 0, "with a key but no --yes: plan only, no API call");
const live = await run(["--prompts", "settings", "--out", tmp, "--rounds", "0", "--yes"], env);
assert.equal(live.status, 0, live.out);
server.close();
assert.equal(hits.length, 4, "one call per page");
assert.ok(hits.every((h) => h.key === "sk-test-key" && h.body.model === "claude-sonnet-5-5" && h.body.max_tokens === 16000));
const sys = hits.filter((h) => h.body.system);
assert.equal(sys.length, 2, "only 'with-scratch' sends a system prompt here: the retrofit made no call because it had nothing to fix (rounds 0)");
assert.ok(sys[0].body.system.includes("enja skill") && sys[0].body.system.includes("\n# enja-layer/"), "SKILL.md and layer files");
for (const cond of ["without", "with", "with-scratch"]) for (const loc of ["en", "ja"]) {
  assert.ok(fs.readFileSync(path.join(tmp, cond, "1", `settings.${loc}.html`), "utf8").includes("<body>ok"), `${cond}/${loc} html written`);
  const meta = JSON.parse(fs.readFileSync(path.join(tmp, cond, "1", `settings.${loc}.meta.json`), "utf8"));
  assert.equal(meta.model, "claude-sonnet-5-5"); assert.equal(meta.condition, cond); assert.equal(meta.feedback_rounds, 0);
  assert.equal(meta.usage.output_tokens, cond === "with" ? 0 : 5, "the retrofit made no call");
  if (cond === "with") {
    assert.equal(meta.base_condition, "without");
    assert.ok(/^[0-9a-f]{64}$/.test(meta.base_sha256), "the base page hash is recorded");
    assert.equal(fs.readFileSync(path.join(tmp, "with", "1", `settings.${loc}.html`), "utf8"), fs.readFileSync(path.join(tmp, "without", "1", `settings.${loc}.html`), "utf8"), "an unfixed retrofit page is the base page, byte for byte");
  }
  assert.ok(/^[0-9a-f]{64}$/.test(meta.prompt_sha256) && !JSON.stringify(meta).includes("sk-test-key"), "hashes recorded, no key in metadata");
}
assert.equal(fs.readFileSync(path.join(tmp, "with", "1", "settings.en.changes.md"), "utf8").trim().split("\n").pop(), "None", "no English change, so the log says None");
// the retrofit needs its base page
const noBase = await run(["--prompts", "settings", "--conditions", "with", "--out", fs.mkdtempSync(path.join(os.tmpdir(), "enja-gen-nobase-")), "--yes"], { ANTHROPIC_API_KEY: "sk-test-key", ANTHROPIC_BASE_URL: "http://127.0.0.1:9" });
assert.equal(noBase.status, 2, noBase.out);
assert.ok(noBase.out.includes('needs the "without" page'), "clear error when the base page is missing");
// a reply cut off at max_tokens is never written as a page; the run exits 1 and names it
const cut = http.createServer((req, res) => {
  req.resume();
  req.on("end", () => res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify({ content: [{ type: "text", text: "```html\n<!doctype html><html><body>half" }], stop_reason: "max_tokens", usage: { input_tokens: 10, output_tokens: 16000 } })));
});
await new Promise<void>((r) => cut.listen(0, "127.0.0.1", r));
const tmpCut = fs.mkdtempSync(path.join(os.tmpdir(), "enja-gen-cut-"));
const cutRun = await run(["--prompts", "settings", "--locales", "ja", "--conditions", "without", "--out", tmpCut, "--yes"], { ANTHROPIC_API_KEY: "sk-test-key", ANTHROPIC_BASE_URL: `http://127.0.0.1:${(cut.address() as { port: number }).port}` });
cut.close();
assert.equal(cutRun.status, 1, cutRun.out);
assert.ok(cutRun.out.includes("stopped at max_tokens") && !fs.existsSync(path.join(tmpCut, "without", "1", "settings.ja.html")), "truncated reply: no page written");
console.log("PASS eval generate: plan, prompt assembly, parsing, dry run without a key, mock-API run with metadata");
