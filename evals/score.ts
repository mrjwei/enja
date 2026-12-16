/**
 * Score generated pages the same way for every condition (P7-16).
 *
 *   npm run eval:score -- [--runs-dir evals/runs] [--out-json file] [--out-md file] [--viewport WxH]
 *
 * Layout: <runs-dir>/<condition>/<run>/<prompt>.{en,ja}.html. Each run folder is served locally as
 * /<prompt>.html (EN) and /ja/<prompt>.html (JA) and checked with `enja check --pages`. Output: per-rule counts,
 * counts per 100 JA elements and totals per condition, as JSON and Markdown. No generation happens here.
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export interface ScoreFinding { ruleId: string; lang: string; severity?: string; waived?: unknown }
export interface ScoreEntry { page: string; viewport: string; elements?: Partial<Record<"en" | "ja", { ja: number }>>; findings: ScoreFinding[] }
/** Rates are null when the condition has no JA elements (as `per100Ja` in core/check/denominators.ts): a run whose JA pages did not render must not read as clean. */
export interface RuleScore { count: number; ja_count: number; per_100_ja: number | null }
export interface ConditionScore {
  runs: number;
  pages: number;
  ja_elements: number;
  rules: Record<string, RuleScore>;
  totals: { findings: number; must: number; ja_findings: number; ja_must: number; ja_findings_per_100_ja: number | null; ja_must_per_100_ja: number | null };
}
export interface Score { conditions: Record<string, ConditionScore> }

const isJa = (f: ScoreFinding) => f.lang.toLowerCase().split("-")[0] === "ja";
const round2 = (n: number) => Math.round(n * 100) / 100;
const per100 = (n: number, d: number): number | null => (d > 0 ? round2((n / d) * 100) : null);
const fmt = (x: number | null) => (x === null ? "n/a" : x.toFixed(2));
const jaElements = (e: ScoreEntry) => Object.values(e.elements ?? {}).reduce((n, c) => n + (c?.ja ?? 0), 0);

/** Pure aggregation: reports[condition] is one entry list per run. Waived findings are not counted. Deterministic key order. */
export function aggregate(reports: Record<string, ScoreEntry[][]>): Score {
  const conditions: Record<string, ConditionScore> = {};
  for (const cond of Object.keys(reports).sort()) {
    const runs = reports[cond];
    const entries = runs.flat();
    const d = entries.reduce((n, e) => n + jaElements(e), 0);
    const live = entries.flatMap((e) => e.findings.filter((f) => !f.waived));
    const ruleIds = [...new Set(live.map((f) => f.ruleId))].sort();
    const rules: Record<string, RuleScore> = {};
    for (const id of ruleIds) {
      const hits = live.filter((f) => f.ruleId === id);
      const ja = hits.filter(isJa).length;
      rules[id] = { count: hits.length, ja_count: ja, per_100_ja: per100(ja, d) };
    }
    const ja = live.filter(isJa);
    const jaMust = ja.filter((f) => f.severity === "must").length;
    conditions[cond] = {
      runs: runs.length,
      pages: new Set(entries.map((e) => `${e.page}\t${e.viewport}`)).size,
      ja_elements: d,
      rules,
      totals: {
        findings: live.length,
        must: live.filter((f) => f.severity === "must").length,
        ja_findings: ja.length,
        ja_must: jaMust,
        ja_findings_per_100_ja: per100(ja.length, d),
        ja_must_per_100_ja: per100(jaMust, d),
      },
    };
  }
  return { conditions };
}

export function toMarkdown(score: Score): string {
  const conds = Object.keys(score.conditions);
  const out = ["## Totals per condition", "", "| Condition | Runs | Pages | JA elements | Findings | JA findings | JA findings /100 JA | JA must | JA must /100 JA |", "|---|---|---|---|---|---|---|---|---|"];
  for (const c of conds) {
    const s = score.conditions[c];
    out.push(`| ${c} | ${s.runs} | ${s.pages} | ${s.ja_elements} | ${s.totals.findings} | ${s.totals.ja_findings} | ${fmt(s.totals.ja_findings_per_100_ja)} | ${s.totals.ja_must} | ${fmt(s.totals.ja_must_per_100_ja)} |`);
  }
  out.push("", "## Per rule (JA findings, and per 100 JA elements)", "");
  const rules = [...new Set(conds.flatMap((c) => Object.keys(score.conditions[c].rules)))].sort();
  if (!rules.length) return out.concat("None.", "").join("\n");
  out.push(`| Rule | ${conds.map((c) => `${c} count | ${c} /100 JA`).join(" | ")} |`, `|---|${conds.map(() => "---|---").join("|")}|`);
  for (const r of rules) {
    out.push(`| \`${r}\` | ${conds.map((c) => { const x = score.conditions[c].rules[r]; return x ? `${x.ja_count} | ${fmt(x.per_100_ja)}` : `0 | ${score.conditions[c].ja_elements ? "0.00" : "n/a"}`; }).join(" | ")} |`);
  }
  return out.concat("").join("\n");
}

/** Serve one run folder as /<prompt>.html and /ja/<prompt>.html. */
function serve(dir: string) {
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname);
    const m = /^\/(ja\/)?([\w-]+)\.html$/.exec(p);
    const file = m ? path.join(dir, `${m[2]}.${m[1] ? "ja" : "en"}.html`) : "";
    if (!file || !fs.existsSync(file)) return void res.writeHead(404).end();
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(fs.readFileSync(file));
  });
  return new Promise<{ base: string; close: () => void }>((resolve) =>
    server.listen(0, "127.0.0.1", () => resolve({ base: `http://127.0.0.1:${(server.address() as { port: number }).port}`, close: () => server.close() })));
}

/** Prompt ids of a run folder, sorted. Every page needs its other locale: a prompt with only one is an error, not a silent skip. */
export function promptIds(dir: string): string[] {
  const files = new Set(fs.readdirSync(dir));
  const ids = (loc: string) => [...files].filter((f) => f.endsWith(`.${loc}.html`)).map((f) => f.slice(0, -`.${loc}.html`.length));
  const en = ids("en"), ja = ids("ja");
  const unpaired = [...en.filter((id) => !ja.includes(id)).map((id) => `${id}.en.html has no ${id}.ja.html`), ...ja.filter((id) => !en.includes(id)).map((id) => `${id}.ja.html has no ${id}.en.html`)];
  if (unpaired.length) throw new Error(`${dir}: ${unpaired.join("; ")}. Generate the missing pages, or move the prompt out of every run, so all runs score the same prompts.`);
  return en.sort();
}

/** Every run folder must hold the same prompts, so the conditions are compared on the same set. Throws naming the folders that differ. */
export function checkSamePrompts(sets: Record<string, string[]>): void {
  const entries = Object.entries(sets);
  if (!entries.length) return;
  const [refDir, ref] = entries[0];
  const bad = entries.filter(([, ids]) => ids.join() !== ref.join());
  if (bad.length) throw new Error(`run folders score different prompts: ${refDir} has [${ref.join(", ")}], ${bad.map(([d, ids]) => `${d} has [${ids.join(", ")}]`).join("; ")}`);
}

async function checkRun(dir: string, viewport: string, tmp: string, tag: string): Promise<ScoreEntry[]> {
  const ids = promptIds(dir);
  if (!ids.length) throw new Error(`${dir}: no <prompt>.en.html + <prompt>.ja.html pairs`);
  const pagesFile = path.join(tmp, `${tag}.pages.txt`);
  const reportFile = path.join(tmp, `${tag}.json`);
  fs.writeFileSync(pagesFile, ids.map((id) => `/${id}.html`).join("\n") + "\n");
  const { base, close } = await serve(dir);
  try {
    // exit code 1 only means must findings exist; any other failure leaves no report.
    await new Promise<void>((resolve) => {
      const p = spawn("npx", ["tsx", "cli/index.ts", "check", base, "--pages", pagesFile, "--ja-pattern", "/ja{path}", "--viewport", viewport, "--out", reportFile], { cwd: ROOT, stdio: process.env.EVAL_DEBUG ? "inherit" : "ignore" });
      p.on("close", () => resolve());
    });
  } finally {
    close();
  }
  if (!fs.existsSync(reportFile)) throw new Error(`${dir}: enja check wrote no report (is playwright installed? set EVAL_DEBUG=1 to see the CLI output)`);
  return JSON.parse(fs.readFileSync(reportFile, "utf8")).results as ScoreEntry[];
}

/** Score every <condition>/<run> folder under runsDir. */
export async function scoreRuns(runsDir: string, viewport = "1280x800"): Promise<Score> {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "enja-eval-"));
  const reports: Record<string, ScoreEntry[][]> = {};
  const sub = (d: string) => fs.readdirSync(d, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort();
  const sets: Record<string, string[]> = {};
  for (const cond of sub(runsDir)) for (const run of sub(path.join(runsDir, cond))) sets[`${cond}/${run}`] = promptIds(path.join(runsDir, cond, run));
  checkSamePrompts(sets);
  for (const cond of sub(runsDir)) {
    for (const run of sub(path.join(runsDir, cond))) {
      (reports[cond] ??= []).push(await checkRun(path.join(runsDir, cond, run), viewport, tmp, `${cond}-${run}`));
    }
  }
  if (!Object.keys(reports).length) throw new Error(`No <condition>/<run> folders in ${runsDir}`);
  return aggregate(reports);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const take = (flag: string, dflt?: string) => {
    const i = args.indexOf(flag);
    if (i < 0) return dflt;
    const v = args.splice(i, 2)[1];
    if (!v) { console.error(`${flag} needs a value`); process.exit(2); }
    return v;
  };
  const runsDir = path.resolve(take("--runs-dir", path.join(ROOT, "evals", "runs"))!);
  const outJson = take("--out-json");
  const outMd = take("--out-md");
  const viewport = take("--viewport", "1280x800")!;
  if (!fs.existsSync(runsDir)) { console.error(`No runs folder at ${runsDir}`); process.exit(2); }
  const score = await scoreRuns(runsDir, viewport);
  const json = JSON.stringify(score, null, 2) + "\n";
  const md = toMarkdown(score);
  if (outJson) fs.writeFileSync(outJson, json); else console.log(json);
  if (outMd) fs.writeFileSync(outMd, md); else if (!outJson) console.log(md);
}
