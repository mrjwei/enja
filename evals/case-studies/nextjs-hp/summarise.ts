/**
 * Summarise site-check JSON (B0, A1–A3, AE1–AE3 in the paired rerun; B0/A/B/A2/B2 in the pilot) (results/<condition>-<run>.json from run.sh) as Markdown:
 * findings per 100 JA elements by rule, page, viewport and condition; parity and axe in their own sections.
 * Several runs of one condition are pooled: rates are total findings over total JA elements, counts are means per run.
 * With A*i* and AE*i* both present, a paired section gives the per-pair table, the pooled means and the threshold verdicts.
 * Usage: tsx evals/case-studies/nextjs-hp/summarise.ts [results-dir] [--out file] [--map A1=A,AE1=B]
 * --map reads condition A1's files from A-<run>.json and AE1's from B-<run>.json (a dry run on the pilot data).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Display order; any other condition name follows alphabetically.
const ORDER = ["B0", "A", "B", "A1", "AE1", "B1", "A2", "AE2", "B2", "A3", "AE3", "B3"];
/** Build-time vs retrofit (#200): AE*i* (enja after the build) against B*i* (enja from the start). */
export const BUILD_PAIRS = [["AE1", "B1"], ["AE2", "B2"], ["AE3", "B3"]] as const;
export const PAIRS = [["A1", "AE1"], ["A2", "AE2"], ["A3", "AE3"]] as const;
/** Pre-registered thresholds (README, 2026-12-16): AE at least 60% below A on JA must per 100 JA elements, in at least 2 of 3 pairs. */
export const MUST_REDUCTION = 0.6;
const PARITY = new Set(["locale-parity-drift", "text-expansion-overflow"]);

interface Finding { ruleId: string; lang: string; severity?: string; waived?: unknown }
interface Entry { page: string; viewport: string; elements?: { ja?: { ja: number }; en?: { ja: number } }; findings: Finding[] }
type Runs = Record<string, Entry[][]>;

const isJa = (f: Finding) => f.lang.toLowerCase().split("-")[0] === "ja";
const kind = (f: Finding) => (f.ruleId.startsWith("axe:") ? "axe" : PARITY.has(f.ruleId) ? "parity" : "typography");
const jaElements = (e: Entry) => Object.values(e.elements ?? {}).reduce((n, c) => n + (c?.ja ?? 0), 0);
const rate = (n: number, d: number) => (d ? (Math.round((n / d) * 10000) / 100).toFixed(2) : "–");
const mean = (n: number, runs: number) => String(Math.round((n / runs) * 10) / 10);

const orderKey = (c: string) => (ORDER.includes(c) ? ORDER.indexOf(c) : ORDER.length);
const live = (e: Entry, k: string) => e.findings.filter((f) => !f.waived && kind(f) === k && (k === "parity" || k === "axe" || isJa(f)));

/** Totals for one condition over all its runs; counts are totals, divide by `runs` for means. */
export function stats(runs: Entry[][]) {
  const all = runs.flat();
  const sum = (pick: (e: Entry) => number) => all.reduce((n, e) => n + pick(e), 0);
  return {
    runs: runs.length,
    jaElements: sum(jaElements),
    typography: sum((e) => live(e, "typography").length),
    // Threshold criterion 1: every unwaived Japanese finding at must, typography and axe together.
    jaMust: sum((e) => e.findings.filter((f) => !f.waived && isJa(f) && kind(f) !== "parity" && f.severity === "must").length),
    parity: sum((e) => live(e, "parity").length),
    en: sum((e) => e.findings.filter((f) => !f.waived && !isJa(f)).length),
    axe: sum((e) => live(e, "axe").length),
  };
}
type Stats = ReturnType<typeof stats>;
const pct = (x: number) => `${Math.round(x * 1000) / 10}%`;
/** Reduction of `after` below `before` (a rate); undefined when `before` is 0. */
const reduction = (before: number, after: number) => (before > 0 ? 1 - after / before : undefined);

/**
 * Per-pair tables, pooled means and verdicts for criteria 1 and 2 (findings). Screenshots and ratings are judged elsewhere.
 * Verdicts are over the full pair list (`pairs`, by default the protocol's three): while any pair lacks either side, both
 * criteria read "incomplete", so a partial rerun can never be reported as met.
 */
export function pairedSection(runs: Runs, pairs: ReadonlyArray<readonly [string, string]> = PAIRS): string[] {
  const present = pairs.filter(([a, e]) => runs[a]?.length && runs[e]?.length);
  if (!present.length) return [];
  const missing = pairs.filter((p) => !present.includes(p));
  const out: string[] = ["## Paired comparison (A → AE)", ""];
  const rate = (n: number, d: number) => (d ? n / d : 0);
  const rows = present.map(([a, e]) => {
    const A = stats(runs[a]), E = stats(runs[e]);
    const red = reduction(rate(A.jaMust, A.jaElements), rate(E.jaMust, E.jaElements));
    const c1 = red !== undefined && red >= MUST_REDUCTION;
    const c2 = E.parity / E.runs <= A.parity / A.runs && E.en / E.runs <= A.en / A.runs;
    return { a, e, A, E, red, c1, c2 };
  });
  const per100 = (n: number, d: number) => (d ? (Math.round((n / d) * 10000) / 100).toFixed(2) : "–");
  const mean = (n: number, r: number) => String(Math.round((n / r) * 10) / 10);
  const head = ["Pair", "JA must /100 A", "JA must /100 AE", "Reduction", "Typography /100 A → AE", "Parity A → AE", "EN A → AE", "Axe A → AE", "Criterion 1", "Criterion 2 (findings)"];
  out.push(`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`);
  for (const r of rows) {
    out.push(`| ${r.a} → ${r.e} | ${per100(r.A.jaMust, r.A.jaElements)} | ${per100(r.E.jaMust, r.E.jaElements)} | ${r.red === undefined ? "n/a" : pct(r.red)} | ${per100(r.A.typography, r.A.jaElements)} → ${per100(r.E.typography, r.E.jaElements)} | ${mean(r.A.parity, r.A.runs)} → ${mean(r.E.parity, r.E.runs)} | ${mean(r.A.en, r.A.runs)} → ${mean(r.E.en, r.E.runs)} | ${mean(r.A.axe, r.A.runs)} → ${mean(r.E.axe, r.E.runs)} | ${r.c1 ? "met" : "not met"} | ${r.c2 ? "met" : "not met"} |`);
  }
  out.push("");
  // Pooled means: the three A builds against the three AE builds, every run of every build pooled.
  const sumOf = (pick: (r: (typeof rows)[number]) => Stats) => rows.map(pick).reduce((t, s) => ({ jaElements: t.jaElements + s.jaElements, jaMust: t.jaMust + s.jaMust, typography: t.typography + s.typography }), { jaElements: 0, jaMust: 0, typography: 0 });
  const PA = sumOf((r) => r.A), PE = sumOf((r) => r.E);
  const pooled = reduction(rate(PA.jaMust, PA.jaElements), rate(PE.jaMust, PE.jaElements));
  // "At least 2 of 3 pairs" in the protocol: the share is of every pre-registered pair, not of the pairs run so far.
  const need = Math.ceil((2 * pairs.length) / 3);
  const metCount = rows.filter((r) => r.c1).length;
  const incomplete = missing.length ? `**incomplete** (${present.length} of ${pairs.length} pairs measured; missing ${missing.map(([a, e]) => `${a} → ${e}`).join(", ")})` : undefined;
  const c1Overall = incomplete ?? `**${metCount >= need && pooled !== undefined && pooled >= MUST_REDUCTION ? "met" : "not met"}**`;
  const c2Overall = incomplete ?? `**${rows.every((r) => r.c2) ? "met" : "not met"}**`;
  out.push(
    `Pooled JA must per 100 JA elements: A ${per100(PA.jaMust, PA.jaElements)}, AE ${per100(PE.jaMust, PE.jaElements)}, reduction ${pooled === undefined ? "n/a" : pct(pooled)}.`,
    "",
    `- **Criterion 1** (AE at least ${pct(MUST_REDUCTION)} below A, in at least ${need} of ${pairs.length} pairs and pooled): ${metCount} of ${pairs.length} pairs; ${c1Overall}.`,
    `- **Criterion 2, findings** (parity and EN do not increase, every pair): ${c2Overall}. The English screenshot test is \`compare-en.ts\`; the blind rating (criterion 3) is \`rating.ts\`.`,
    "",
  );
  return out;
}

/**
 * Build-time vs retrofit (#200). Pre-registered rule: build-time beats retrofit if B is preferred in at least 60% of JA pairs
 * (the rating, judged by rating.ts) and has no more JA must findings than AE (here: in the pooled rate and in every pair).
 * Also reports how much the three B builds differ among themselves and the three A builds among themselves.
 */
export function buildTimeSection(runs: Runs, pairs: ReadonlyArray<readonly [string, string]> = BUILD_PAIRS): string[] {
  const present = pairs.filter(([ae, b]) => runs[ae]?.length && runs[b]?.length);
  if (!present.length) return [];
  const per100 = (n: number, d: number) => (d ? Math.round((n / d) * 10000) / 100 : 0);
  const fmt = (x: number) => x.toFixed(2);
  const mean = (n: number, r: number) => String(Math.round((n / r) * 10) / 10);
  const out = ["## Build-time vs retrofit (AE → B)", ""];
  const head = ["Pair", "JA must /100 AE", "JA must /100 B", "Typography /100 AE → B", "Parity AE → B", "EN AE → B", "Axe AE → B", "B has no more JA must"];
  out.push(`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`);
  let tAE = { d: 0, m: 0 }, tB = { d: 0, m: 0 };
  let ok = true;
  for (const [ae, b] of present) {
    const E = stats(runs[ae]), B = stats(runs[b]);
    const good = per100(B.jaMust, B.jaElements) <= per100(E.jaMust, E.jaElements);
    ok &&= good;
    tAE = { d: tAE.d + E.jaElements, m: tAE.m + E.jaMust }; tB = { d: tB.d + B.jaElements, m: tB.m + B.jaMust };
    out.push(`| ${ae} → ${b} | ${fmt(per100(E.jaMust, E.jaElements))} | ${fmt(per100(B.jaMust, B.jaElements))} | ${fmt(per100(E.typography, E.jaElements))} → ${fmt(per100(B.typography, B.jaElements))} | ${mean(E.parity, E.runs)} → ${mean(B.parity, B.runs)} | ${mean(E.en, E.runs)} → ${mean(B.en, B.runs)} | ${mean(E.axe, E.runs)} → ${mean(B.axe, B.runs)} | ${good ? "yes" : "no"} |`);
  }
  const pooledOk = per100(tB.m, tB.d) <= per100(tAE.m, tAE.d);
  out.push("", `Pooled JA must per 100 JA elements: AE ${fmt(per100(tAE.m, tAE.d))}, B ${fmt(per100(tB.m, tB.d))}. **Findings part of the rule: ${ok && pooledOk ? "met" : "not met"}** (B no worse in every pair and pooled). The preference part (B preferred in at least 60% of JA pairs) is \`rating.ts build --build-time\`.`, "");
  // Agent variance: spread of JA must per 100 among builds of one family.
  const spread = (names: string[]) => {
    const v = names.filter((n) => runs[n]?.length).map((n) => { const s = stats(runs[n]); return per100(s.jaMust, s.jaElements); });
    return v.length > 1 ? `${fmt(Math.min(...v))} to ${fmt(Math.max(...v))} (range ${fmt(Math.max(...v) - Math.min(...v))})` : "n/a";
  };
  out.push("Agent variance, JA must per 100 JA elements across the three builds of a family:", "", `- A1–A3: ${spread(["A1", "A2", "A3"])}`, `- AE1–AE3: ${spread(["AE1", "AE2", "AE3"])}`, `- B1–B3: ${spread(["B1", "B2", "B3"])}`, "");
  return out;
}

export function summarise(runs: Runs): string {
  const present = Object.keys(runs).sort((x, y) => orderKey(x) - orderKey(y) || x.localeCompare(y));
  // Findings are counted as the CLI counts them: waived ones excluded. Parity pairs span both locales, so they are not filtered by lang.
  const all = (c: string) => (runs[c] ?? []).flat();
  const nRuns = (c: string) => runs[c]?.length ?? 0;
  const sum = (c: string, pick: (e: Entry) => number) => all(c).reduce((n, e) => n + pick(e), 0);
  const out: string[] = [];
  const table = (head: string[], rows: string[][]) => out.push(`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map((r) => `| ${r.join(" | ")} |`), "");

  out.push("## Totals per condition", "");
  out.push("Counts are means per run; rates pool every run.", "");
  // "JA must /100 JA" is threshold criterion 1; "EN" counts every unwaived English finding (criterion 2).
  table(["Condition", "Runs", "JA elements", "Typography", "Typography /100 JA", "JA must /100 JA", "Parity", "EN", "Axe"], present.map((c) => {
    const s = stats(runs[c]);
    return [c, String(s.runs), mean(s.jaElements, s.runs), mean(s.typography, s.runs), rate(s.typography, s.jaElements), rate(s.jaMust, s.jaElements), mean(s.parity, s.runs), mean(s.en, s.runs), mean(s.axe, s.runs)];
  }));
  out.push(...pairedSection(runs));
  out.push(...buildTimeSection(runs));

  const section = (title: string, k: string, per100: boolean) => {
    out.push(`## ${title}`, "");
    const rules = [...new Set(present.flatMap((c) => all(c).flatMap((e) => live(e, k).map((f) => f.ruleId))))].sort();
    if (!rules.length) return out.push("None.", "");
    table(["Rule", ...present.map((c) => (per100 ? `${c} /100 JA` : c))], rules.map((r) => [
      `\`${r}\``, ...present.map((c) => {
        const n = sum(c, (e) => live(e, k).filter((f) => f.ruleId === r).length);
        return per100 ? rate(n, sum(c, jaElements)) : mean(n, nRuns(c));
      }),
    ]));
  };
  section("Typography findings by rule (per 100 JA elements)", "typography", true);

  out.push("## Typography findings by page and viewport (per 100 JA elements)", "");
  const keys = [...new Set(present.flatMap((c) => all(c).map((e) => `${e.page}\t${e.viewport}`)))];
  table(["Page", "Viewport", ...present], keys.map((key) => {
    const [page, vp] = key.split("\t");
    return [`\`${page}\``, vp, ...present.map((c) => {
      const es = all(c).filter((x) => x.page === page && x.viewport === vp);
      return es.length ? rate(es.reduce((n, e) => n + live(e, "typography").length, 0), es.reduce((n, e) => n + jaElements(e), 0)) : "–";
    })];
  }));

  section("Parity findings by rule (mean count per run)", "parity", false);
  section("Axe findings by rule (mean count per run)", "axe", false);
  return out.join("\n");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const take = (flag: string) => {
    const i = args.indexOf(flag);
    if (i < 0) return undefined;
    const v = args.splice(i, 2)[1];
    if (!v) { console.error(`${flag} needs a value`); process.exit(2); }
    return v;
  };
  const outFile = take("--out");
  // --map A1=A,AE1=B: condition A1 is read from A-<run>.json, AE1 from B-<run>.json.
  const map = new Map((take("--map") ?? "").split(",").filter(Boolean).map((p) => p.split("=") as [string, string]));
  const dir = args[0] ?? path.join(path.dirname(fileURLToPath(import.meta.url)), "results");
  const files = fs.readdirSync(dir).filter((n) => /^[A-Za-z0-9]+-\d+\.json$/.test(n) && !/-doctor\.json$/.test(n)).sort();
  const names = map.size ? [...map.keys()] : [...new Set(files.map((n) => n.replace(/-\d+\.json$/, "")))];
  const runs: Runs = {};
  for (const c of names) {
    const prefix = map.get(c) ?? c;
    for (const n of files.filter((x) => new RegExp(`^${prefix}-\\d+\\.json$`).test(x))) {
      const f = path.join(dir, n);
      const entries: Entry[] = JSON.parse(fs.readFileSync(f, "utf8")).results;
      // Site entries carry `elements` from 0.2.1; without it every rate would silently read as "–".
      const missing = entries.filter((e) => !e.elements);
      if (missing.length) { console.error(`${f}: ${missing.length} result(s) have no "elements" counts; rerun with enja 0.2.1 or later`); process.exit(2); }
      (runs[c] ??= []).push(entries);
    }
  }
  if (!Object.keys(runs).length) { console.error(`No <condition>-<run>.json results in ${dir}`); process.exit(2); }
  // run.sh records the enja version beside each result; the rerun protocol allows one version for every build.
  const used = files.filter((n) => names.some((c) => new RegExp(`^${map.get(c) ?? c}-\\d+\\.json$`).test(n)));
  const versions = new Map<string, string[]>();
  for (const n of used) {
    const vf = path.join(dir, n.replace(/\.json$/, ".enja-version"));
    if (!fs.existsSync(vf)) continue;
    const v = fs.readFileSync(vf, "utf8").trim();
    versions.set(v, [...(versions.get(v) ?? []), n]);
  }
  if (versions.size > 1) { console.error(`Results come from more than one enja version: ${[...versions].map(([v, ns]) => `${v} (${ns.join(", ")})`).join("; ")}`); process.exit(2); }
  const md = (versions.size ? `enja ${[...versions.keys()][0]} for every result.\n\n` : "") + summarise(runs);
  if (outFile) fs.writeFileSync(outFile, md + "\n"); else console.log(md);
}
