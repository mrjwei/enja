/**
 * Human rating sheet and agreement analysis for the with-vs-without evaluation (P7-19).
 *
 *   tsx evals/rating/rate.ts build   [--runs-dir evals/runs] [--out evals/rating/kit] [--seed 20261216] [--conditions without,with]
 *   tsx evals/rating/rate.ts analyse --key <key.json> --raters <a.csv,b.csv,...> [--judge <judge.csv>] [--out <file>]
 *
 * build: pairs the JA pages of two conditions (same prompt and run), shuffles them, hides the condition behind sides A and B,
 *   and writes kit/sheet.csv (blank, one row per pair), kit/pairs/<id>-{A,B}.html and kit/key.json (keep it back from raters).
 * analyse: rater agreement (percent and Cohen's kappa per criterion), preference rates, and the agreement of an LLM judge's CSV
 *   (--judge, same columns) with the human majority.
 * Ratings use A, B or same for readability, line_breaks, hierarchy and overall.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const CRITERIA = ["readability", "line_breaks", "hierarchy", "overall"] as const;
export type Criterion = (typeof CRITERIA)[number];
export type Choice = "A" | "B" | "same";
export interface KeyPair { id: string; prompt: string; run: string; a: string; b: string }
export interface Key { seed: number; conditions: [string, string]; pairs: KeyPair[] }
export type Ratings = Record<string, Partial<Record<Criterion, Choice>>>;

/** Deterministic PRNG so a kit can be rebuilt. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pair the JA pages of two conditions by (prompt, run); shuffle the pair order and which condition is side A. */
export function buildKey(pages: Record<string, { run: string; prompt: string }[]>, conditions: [string, string], seed: number): Key {
  const [c1, c2] = conditions;
  const has = (c: string, run: string, prompt: string) => pages[c]?.some((p) => p.run === run && p.prompt === prompt);
  const rand = rng(seed);
  const pairs: KeyPair[] = (pages[c1] ?? []).filter((p) => has(c2, p.run, p.prompt)).sort((x, y) => (x.prompt + x.run).localeCompare(y.prompt + y.run)).map((p) => {
    const swap = rand() < 0.5;
    return { id: "", prompt: p.prompt, run: p.run, a: swap ? c2 : c1, b: swap ? c1 : c2 };
  });
  for (let i = pairs.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [pairs[i], pairs[j]] = [pairs[j], pairs[i]]; }
  pairs.forEach((p, i) => (p.id = `p${String(i + 1).padStart(3, "0")}`));
  return { seed, conditions, pairs };
}

export const SHEET_HEADER = ["pair_id", ...CRITERIA, "comment"].join(",");

function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "", q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) { if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; }
    else if (ch === '"') q = true;
    else if (ch === ",") { out.push(cur); cur = ""; }
    else cur += ch;
  }
  return out.concat(cur);
}

/** Parse a filled sheet. Blank cells are unrated; anything other than A, B or same (case-insensitive) throws, naming the pair. */
export function parseSheet(csv: string, key: Key): Ratings {
  const lines = csv.split(/\r?\n/).filter((l) => l.trim());
  const head = splitCsvLine(lines[0]).map((h) => h.trim());
  for (const c of ["pair_id", ...CRITERIA]) if (!head.includes(c)) throw new Error(`sheet is missing the "${c}" column`);
  const ids = new Set(key.pairs.map((p) => p.id));
  const out: Ratings = {};
  for (const line of lines.slice(1)) {
    const cells = splitCsvLine(line);
    const id = cells[head.indexOf("pair_id")].trim();
    if (!ids.has(id)) throw new Error(`unknown pair_id "${id}"`);
    if (out[id]) throw new Error(`pair ${id} appears twice`);
    out[id] = {};
    for (const c of CRITERIA) {
      const v = (cells[head.indexOf(c)] ?? "").trim();
      if (!v) continue;
      const n = v.toLowerCase() === "same" ? "same" : v.toUpperCase();
      if (n !== "A" && n !== "B" && n !== "same") throw new Error(`pair ${id}, ${c}: "${v}" is not A, B or same`);
      out[id][c] = n;
    }
  }
  return out;
}

/** Map a side choice to the condition it stands for (or "same"). */
export const toCondition = (pair: KeyPair, v: Choice): string => (v === "same" ? "same" : v === "A" ? pair.a : pair.b);

/** Percent agreement and Cohen's kappa over the items both raters rated. kappa is null when chance agreement is 1. */
export function agreement(x: (string | undefined)[], y: (string | undefined)[]): { n: number; percent: number; kappa: number | null } {
  const idx = x.map((_, i) => i).filter((i) => x[i] !== undefined && y[i] !== undefined);
  const n = idx.length;
  if (!n) return { n: 0, percent: 0, kappa: null };
  const agree = idx.filter((i) => x[i] === y[i]).length / n;
  const cats = [...new Set(idx.flatMap((i) => [x[i]!, y[i]!]))];
  const pe = cats.reduce((s, c) => s + (idx.filter((i) => x[i] === c).length / n) * (idx.filter((i) => y[i] === c).length / n), 0);
  return { n, percent: agree, kappa: pe >= 1 ? null : (agree - pe) / (1 - pe) };
}

const fmtPct = (p: number) => `${Math.round(p * 100)}%`;
const fmtK = (k: number | null) => (k === null ? "n/a" : k.toFixed(2));

export function analyse(key: Key, raters: Record<string, Ratings>, judge?: Ratings): string {
  const [c1, c2] = key.conditions;
  const names = Object.keys(raters);
  const label = (r: Ratings, id: string, c: Criterion) => { const v = r[id]?.[c]; return v ? toCondition(key.pairs.find((p) => p.id === id)!, v) : undefined; };
  const out = [`## Human rating (${names.length} rater${names.length === 1 ? "" : "s"}: ${names.join(", ")}; ${key.pairs.length} pairs)`, ""];

  out.push("### Preference", "", `| Criterion | ${c2} preferred | ${c1} preferred | Same | Ratings | ${c2} share of decided |`, "|---|---|---|---|---|---|");
  for (const c of CRITERIA) {
    const all = names.flatMap((nm) => key.pairs.map((p) => label(raters[nm], p.id, c))).filter((v): v is string => v !== undefined);
    const n2 = all.filter((v) => v === c2).length, n1 = all.filter((v) => v === c1).length, ns = all.filter((v) => v === "same").length;
    out.push(`| ${c} | ${n2} | ${n1} | ${ns} | ${all.length} | ${n1 + n2 ? fmtPct(n2 / (n1 + n2)) : "n/a"} |`);
  }
  out.push("");

  out.push("### Rater agreement", "");
  if (names.length < 2) out.push("Needs at least two raters.", "");
  else {
    out.push("| Criterion | Pair of raters | Pairs rated by both | Agreement | Cohen's kappa |", "|---|---|---|---|---|");
    for (const c of CRITERIA) for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) {
      const a = agreement(key.pairs.map((p) => label(raters[names[i]], p.id, c)), key.pairs.map((p) => label(raters[names[j]], p.id, c)));
      out.push(`| ${c} | ${names[i]} / ${names[j]} | ${a.n} | ${fmtPct(a.percent)} | ${fmtK(a.kappa)} |`);
    }
    out.push("");
  }

  if (judge) {
    out.push("### LLM judge against the human majority", "", "A pair's human label is the majority of the raters' labels; pairs with no majority are left out.", "", "| Criterion | Pairs compared | Agreement | Cohen's kappa |", "|---|---|---|---|");
    for (const c of CRITERIA) {
      const human = key.pairs.map((p) => {
        const votes = names.map((nm) => label(raters[nm], p.id, c)).filter((v): v is string => v !== undefined);
        const counts = [...new Set(votes)].map((v) => ({ v, n: votes.filter((x) => x === v).length })).sort((x, y) => y.n - x.n);
        return counts.length && (counts.length === 1 || counts[0].n > counts[1].n) ? counts[0].v : undefined;
      });
      const a = agreement(human, key.pairs.map((p) => label(judge, p.id, c)));
      out.push(`| ${c} | ${a.n} | ${a.n ? fmtPct(a.percent) : "n/a"} | ${fmtK(a.kappa)} |`);
    }
    out.push("");
  }
  return out.join("\n");
}

/**
 * A distinct name per rater sheet: the file name, or parent folder and file name when file names repeat
 * (every rater is handed the same sheet.csv). Throws when two sheets still share a name, or a sheet is given twice.
 */
export function raterNames(files: string[]): string[] {
  const resolved = files.map((f) => path.resolve(f));
  const dup = resolved.find((f, i) => resolved.indexOf(f) !== i);
  if (dup) throw new Error(`${dup} is given twice`);
  const base = (f: string) => path.basename(f).replace(/\.csv$/i, "");
  const names = resolved.map((f) => (resolved.filter((g) => base(g) === base(f)).length > 1 ? `${path.basename(path.dirname(f))}/${base(f)}` : base(f)));
  const clash = names.find((n, i) => names.indexOf(n) !== i);
  if (clash) throw new Error(`two rater sheets are both named "${clash}"; rename one`);
  return names;
}

function listPages(runsDir: string, condition: string) {
  const out: { run: string; prompt: string }[] = [];
  const base = path.join(runsDir, condition);
  if (!fs.existsSync(base)) return out;
  for (const run of fs.readdirSync(base)) {
    if (!fs.statSync(path.join(base, run)).isDirectory()) continue;
    for (const f of fs.readdirSync(path.join(base, run))) if (f.endsWith(".ja.html")) out.push({ run, prompt: f.replace(/\.ja\.html$/, "") });
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [cmd, ...args] = process.argv.slice(2);
  const take = (flag: string, dflt?: string) => { const i = args.indexOf(flag); if (i < 0) return dflt; const v = args.splice(i, 2)[1]; if (!v) { console.error(`${flag} needs a value`); process.exit(2); } return v; };
  const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
  try {
    if (cmd === "build") {
      const runsDir = path.resolve(take("--runs-dir", path.join(ROOT, "evals", "runs"))!);
      const out = path.resolve(take("--out", path.join(ROOT, "evals", "rating", "kit"))!);
      const seed = Number(take("--seed", "20261216"));
      const conds = take("--conditions", "without,with")!.split(",") as [string, string];
      if (conds.length !== 2) throw new Error("--conditions needs exactly two conditions");
      const key = buildKey(Object.fromEntries(conds.map((c) => [c, listPages(runsDir, c)])), conds, seed);
      if (!key.pairs.length) throw new Error(`no JA pages shared by ${conds.join(" and ")} in ${runsDir}`);
      fs.mkdirSync(path.join(out, "pairs"), { recursive: true });
      for (const p of key.pairs) for (const [side, cond] of [["A", p.a], ["B", p.b]] as const) fs.copyFileSync(path.join(runsDir, cond, p.run, `${p.prompt}.ja.html`), path.join(out, "pairs", `${p.id}-${side}.html`));
      fs.writeFileSync(path.join(out, "sheet.csv"), [SHEET_HEADER, ...key.pairs.map((p) => `${p.id},,,,,`)].join("\n") + "\n");
      fs.writeFileSync(path.join(out, "key.json"), JSON.stringify(key, null, 2) + "\n");
      console.log(`${key.pairs.length} pairs -> ${out}\nGive raters sheet.csv, pairs/ and the instructions; keep key.json back.`);
    } else if (cmd === "analyse") {
      const key: Key = JSON.parse(fs.readFileSync(path.resolve(take("--key") ?? (() => { throw new Error("--key is required"); })()), "utf8"));
      const files = (take("--raters") ?? (() => { throw new Error("--raters is required"); })()).split(",");
      const names = raterNames(files);
      const raters = Object.fromEntries(files.map((f, i) => [names[i], parseSheet(fs.readFileSync(path.resolve(f), "utf8"), key)]));
      const jf = take("--judge");
      const md = analyse(key, raters, jf ? parseSheet(fs.readFileSync(path.resolve(jf), "utf8"), key) : undefined);
      const o = take("--out");
      if (o) fs.writeFileSync(o, md + "\n"); else console.log(md);
    } else {
      console.error("usage: rate.ts build [...] | rate.ts analyse --key <key.json> --raters <a.csv,b.csv> [--judge <j.csv>] [--out file]");
      process.exit(2);
    }
  } catch (e) { console.error(e instanceof Error ? e.message : e); process.exit(2); }
}
