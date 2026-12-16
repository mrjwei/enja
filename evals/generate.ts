/**
 * Generate eval pages through the Anthropic API for both conditions (P7-17). Manual generation is the documented fallback (evals/README.md).
 *
 *   npm run eval:generate -- [--prompts settings,signup|all] [--locales en,ja] [--conditions without,with]
 *       [--runs 1] [--rounds 3] [--variant brand|new-project] [--model claude-sonnet-5-5] [--out evals/runs] [--yes] [--dry-run]
 *
 * - "without": the prompt and the brand tokens only (the new-project variant has no brand file).
 * - "with": the same prompt, plus SKILL.md and the enja layer files as the system prompt, plus up to --rounds rounds of
 *   `enja check` feedback on the generated page. With new-project the system prompt is SKILL.md alone (no layer: it would
 *   carry enja's placeholder palette, which "without" never sees).
 * - A reply that stops at max_tokens is never saved: a first reply writes no page (the run exits 1 and lists it), a feedback
 *   round keeps the page from the round before and records `truncated_round` in the metadata.
 * - ANTHROPIC_API_KEY is read from the environment only. Without it, or with --dry-run, this prints the plan and exits 0.
 *   With a key it still prints the plan and stops unless --yes is given: the call count is the spend.
 * - Every page gets a <prompt>.<locale>.meta.json: model, settings, prompt and token hashes, rounds, token usage.
 */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PROMPTS = path.join(ROOT, "evals", "prompts");
export const PROMPT_IDS = ["settings", "signup", "table", "pricing", "dashboard", "empty-state", "error-state", "article", "address", "toast"];
export const DEFAULT_MODEL = "claude-sonnet-5-5";
export const MAX_TOKENS = 16000;

export type Condition = "without" | "with";
export type Locale = "en" | "ja";
export interface Options {
  prompts: string[]; locales: Locale[]; conditions: Condition[]; runs: number; rounds: number;
  variant: "brand" | "new-project"; model: string; out: string; yes: boolean; dryRun: boolean;
}
export interface PlanItem { condition: Condition; run: number; prompt: string; locale: Locale; file: string }

export function parseOptions(argv: string[]): Options {
  const o: Options = { prompts: PROMPT_IDS, locales: ["en", "ja"], conditions: ["without", "with"], runs: 1, rounds: 3, variant: "brand", model: DEFAULT_MODEL, out: path.join(ROOT, "evals", "runs"), yes: false, dryRun: false };
  const list = <T extends string>(v: string, ok: readonly T[], what: string): T[] => v.split(",").map((x) => {
    if (!ok.includes(x as T)) throw new Error(`Unknown ${what} "${x}"; expected ${ok.join(", ")}`);
    return x as T;
  });
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => { const v = argv[++i]; if (!v) throw new Error(`${a} needs a value`); return v; };
    if (a === "--prompts") { const v = next(); o.prompts = v === "all" ? PROMPT_IDS : list(v, PROMPT_IDS, "prompt"); }
    else if (a === "--locales") o.locales = list(next(), ["en", "ja"] as const, "locale");
    else if (a === "--conditions") o.conditions = list(next(), ["without", "with"] as const, "condition");
    else if (a === "--runs") o.runs = positive(next(), a);
    else if (a === "--rounds") o.rounds = positive(next(), a, 0);
    else if (a === "--variant") { const v = next(); if (v !== "brand" && v !== "new-project") throw new Error(`Unknown variant "${v}"`); o.variant = v; }
    else if (a === "--model") o.model = next();
    else if (a === "--out") o.out = path.resolve(next());
    else if (a === "--yes") o.yes = true;
    else if (a === "--dry-run") o.dryRun = true;
    else throw new Error(`Unknown option ${a}`);
  }
  return o;
}
const positive = (v: string, flag: string, min = 1) => {
  const n = Number(v);
  if (!Number.isInteger(n) || n < min) throw new Error(`${flag} needs an integer of at least ${min}`);
  return n;
};

/** The pages to generate: prompts x locales x conditions x runs. */
export function buildPlan(o: Options): PlanItem[] {
  const items: PlanItem[] = [];
  for (const condition of o.conditions) for (let run = 1; run <= o.runs; run++) for (const prompt of o.prompts) for (const locale of o.locales) {
    items.push({ condition, run, prompt, locale, file: path.join(o.out, condition, String(run), `${prompt}.${locale}.html`) });
  }
  return items;
}

/** Most API calls for a plan: each page is one call, and a "with" page may add one call per feedback round. */
export function callRange(items: PlanItem[], rounds: number): { min: number; max: number } {
  return { min: items.length, max: items.reduce((n, i) => n + 1 + (i.condition === "with" ? rounds : 0), 0) };
}

/** Prompt body (below the front matter) plus the variant text; `{{brand-tokens.json}}` is replaced by the token file. */
export function assemblePrompt(prompt: string, locale: Locale, variant: Options["variant"], dir = PROMPTS): string {
  const body = fs.readFileSync(path.join(dir, `${prompt}.${locale}.md`), "utf8").replace(/^---\n[\s\S]*?\n---\n+/, "").trim();
  const v = fs.readFileSync(path.join(dir, "variants", `${variant}.${locale}.md`), "utf8").trim();
  const tokens = fs.readFileSync(path.join(dir, "brand-tokens.json"), "utf8").trim();
  return `${body}\n\n${v.replace("{{brand-tokens.json}}", tokens)}\n`;
}

/** The HTML document in a model reply: the fenced ```html block when there is one, else from the doctype on. */
export function extractHtml(reply: string): string {
  const fence = /```html\s*\n([\s\S]*?)```/i.exec(reply);
  if (fence) return fence[1].trim() + "\n";
  const i = reply.search(/<!doctype html|<html[\s>]/i);
  if (i < 0) throw new Error("The reply contains no HTML document");
  return reply.slice(i).trim() + "\n";
}

export interface FeedbackFinding { ruleId: string; severity?: string; message: string; selector?: string; observed?: unknown; expected?: unknown; waived?: unknown }
/** The follow-up message for a round of `enja check` feedback: must findings only; undefined when there are none. */
export function feedbackMessage(findings: FeedbackFinding[], locale: Locale): string | undefined {
  const must = findings.filter((f) => f.severity === "must" && !f.waived);
  if (!must.length) return undefined;
  const lines = must.slice(0, 30).map((f) => `- ${f.ruleId}${f.selector ? ` at ${f.selector}` : ""}: ${f.message}${f.observed !== undefined ? ` (found ${JSON.stringify(f.observed)}${f.expected !== undefined ? `, expected ${JSON.stringify(f.expected)}` : ""})` : ""}`);
  return `\`enja check\` reported ${must.length} must finding(s) on your ${locale.toUpperCase()} page:\n\n${lines.join("\n")}\n\nFix them and return the complete corrected HTML document in one \`\`\`html block. Change nothing else.`;
}

const sha = (s: string) => createHash("sha256").update(s).digest("hex");
type Msg = { role: "user" | "assistant"; content: string };

export interface ApiReply { text: string; stop_reason?: string; usage: { input_tokens: number; output_tokens: number } }

/** A reply cut off at max_tokens holds a partial document; it must never be saved as a page. */
export const isTruncated = (r: Pick<ApiReply, "stop_reason">) => r.stop_reason === "max_tokens";

async function callApi(key: string, o: Options, system: string | undefined, messages: Msg[]): Promise<ApiReply> {
  const base = process.env.ANTHROPIC_BASE_URL ?? "https://api.anthropic.com";
  const res = await fetch(`${base}/v1/messages`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model: o.model, max_tokens: MAX_TOKENS, ...(system ? { system } : {}), messages }),
  });
  if (!res.ok) throw new Error(`Anthropic API ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const j = (await res.json()) as { content: { type: string; text?: string }[]; stop_reason?: string; usage: { input_tokens: number; output_tokens: number } };
  return { text: j.content.filter((c) => c.type === "text").map((c) => c.text).join(""), stop_reason: j.stop_reason, usage: j.usage };
}

/**
 * The layer files that go into the "with" system prompt. With the brand variant: DESIGN.md and tokens.css, built from the
 * same brand tokens "without" receives. With new-project there is no brand file, so `enja init` would fall back to its
 * placeholder palette; handing that to "with" only would give the conditions different design input. So new-project
 * gets SKILL.md alone.
 */
export const layerFiles = (variant: Options["variant"]): string[] => (variant === "brand" ? ["DESIGN.md", "tokens.css"] : []);

/** SKILL.md plus the enja layer for the brand tokens, as the "with" condition's system prompt. */
export function withSystem(o: Pick<Options, "variant">): string {
  const skill = `# enja skill\n\n${fs.readFileSync(path.join(ROOT, "SKILL.md"), "utf8")}`;
  const wanted = layerFiles(o.variant);
  if (!wanted.length) return skill;
  const proj = fs.mkdtempSync(path.join(os.tmpdir(), "enja-gen-"));
  if (o.variant === "brand") fs.copyFileSync(path.join(PROMPTS, "brand-tokens.json"), path.join(proj, "tokens.json"));
  const r = spawnSync("npx", ["tsx", "cli/index.ts", "init", "--yes", "--locales", "bilingual", "--surface", "web-app", "--sector", "tech", "--dir", proj], { cwd: ROOT, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`enja init failed: ${(r.stderr || r.stdout).slice(0, 300)}`);
  const layer = path.join(proj, "enja-layer");
  const files = wanted.filter((f) => fs.existsSync(path.join(layer, f)));
  return [skill, ...files.map((f) => `# enja-layer/${f}\n\n${fs.readFileSync(path.join(layer, f), "utf8")}`)].join("\n\n");
}

function checkPage(file: string, tmp: string): FeedbackFinding[] {
  const report = path.join(tmp, "report.json");
  fs.rmSync(report, { force: true });
  // exit code 1 only means must findings exist; no report means the check itself failed.
  spawnSync("npx", ["tsx", "cli/index.ts", "check", file, "--no-screenshots", "--out", report], { cwd: ROOT, stdio: "ignore" });
  if (!fs.existsSync(report)) throw new Error(`enja check wrote no report for ${file} (is playwright installed?)`);
  return JSON.parse(fs.readFileSync(report, "utf8")).findings as FeedbackFinding[];
}

export function printPlan(o: Options, items: PlanItem[]): string {
  const { min, max } = callRange(items, o.rounds);
  return [
    `Plan: ${items.length} page(s) = ${o.prompts.length} prompt(s) x ${o.locales.length} locale(s) x ${o.conditions.length} condition(s) x ${o.runs} run(s); variant ${o.variant}`,
    `Model ${o.model}, max_tokens ${MAX_TOKENS}, default sampling; feedback rounds for "with": up to ${o.rounds}`,
    `API calls: ${min}${max > min ? ` to ${max}` : ""}. Output: ${path.relative(ROOT, o.out) || o.out}/<condition>/<run>/<prompt>.<locale>.html (+ .meta.json)`,
    ...items.slice(0, 5).map((i) => `  ${path.relative(ROOT, i.file)}`),
    ...(items.length > 5 ? [`  ... and ${items.length - 5} more`] : []),
  ].join("\n");
}

export async function main(argv: string[], env = process.env): Promise<number> {
  const o = parseOptions(argv);
  const items = buildPlan(o);
  console.log(printPlan(o, items));
  const key = env.ANTHROPIC_API_KEY;
  if (!key || o.dryRun) { console.log(`\nDry run: ${key ? "--dry-run given" : "no ANTHROPIC_API_KEY in the environment"}; nothing was generated.`); return 0; }
  if (!o.yes) { console.log("\nAdd --yes to run this plan (it spends API credit). Nothing was generated."); return 0; }
  const system = o.conditions.includes("with") ? withSystem(o) : undefined;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "enja-gen-check-"));
  const truncated: string[] = [];
  for (const item of items) {
    const user = assemblePrompt(item.prompt, item.locale, o.variant);
    const messages: Msg[] = [{ role: "user", content: user }];
    let usage = { input_tokens: 0, output_tokens: 0 };
    let rounds = 0;
    let truncatedRound: number | null = null;
    let call = await callApi(key, o, item.condition === "with" ? system : undefined, messages);
    usage = { input_tokens: call.usage.input_tokens, output_tokens: call.usage.output_tokens };
    if (isTruncated(call)) {
      // No complete page exists: write nothing, so scoring cannot pick up a partial document. eval:score then reports the gap.
      truncated.push(path.relative(ROOT, item.file));
      console.error(`${path.relative(ROOT, item.file)}: reply stopped at max_tokens (${MAX_TOKENS}); no page written`);
      continue;
    }
    let html = extractHtml(call.text);
    fs.mkdirSync(path.dirname(item.file), { recursive: true });
    while (item.condition === "with" && rounds < o.rounds) {
      fs.writeFileSync(item.file, html);
      const fb = feedbackMessage(checkPage(item.file, tmp), item.locale);
      if (!fb) break;
      rounds++;
      messages.push({ role: "assistant", content: call.text }, { role: "user", content: fb });
      call = await callApi(key, o, system, messages);
      usage = { input_tokens: usage.input_tokens + call.usage.input_tokens, output_tokens: usage.output_tokens + call.usage.output_tokens };
      if (isTruncated(call)) {
        // Keep the last complete page (from the round before) and stop the feedback loop for this page.
        truncatedRound = rounds;
        rounds--;
        break;
      }
      html = extractHtml(call.text);
    }
    fs.writeFileSync(item.file, html);
    fs.writeFileSync(item.file.replace(/\.html$/, ".meta.json"), JSON.stringify({
      condition: item.condition, run: item.run, prompt: item.prompt, locale: item.locale, variant: o.variant,
      model: o.model, max_tokens: MAX_TOKENS, sampling: "default", date: new Date().toISOString(),
      prompt_sha256: sha(user), brand_tokens_sha256: o.variant === "brand" ? sha(fs.readFileSync(path.join(PROMPTS, "brand-tokens.json"), "utf8")) : null,
      system_sha256: item.condition === "with" && system ? sha(system) : null, layer_files: item.condition === "with" ? layerFiles(o.variant) : [],
      feedback_rounds: rounds, max_feedback_rounds: item.condition === "with" ? o.rounds : 0, truncated_round: truncatedRound, usage,
    }, null, 2) + "\n");
    console.log(`${path.relative(ROOT, item.file)} (${item.condition}, ${rounds} feedback round(s)${truncatedRound !== null ? `; round ${truncatedRound} stopped at max_tokens, kept the page before it` : ""})`);
  }
  if (truncated.length) {
    console.error(`\n${truncated.length} page(s) not written because the reply stopped at max_tokens:\n${truncated.map((f) => `  ${f}`).join("\n")}\nRegenerate them before scoring (eval:score refuses a run with missing pages).`);
    return 1;
  }
  return 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then((c) => process.exit(c), (e) => { console.error(e instanceof Error ? e.message : e); process.exit(2); });
}
