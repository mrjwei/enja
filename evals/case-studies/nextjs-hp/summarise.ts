/**
 * Summarise B0/A/B/A2/B2 site-check JSON (results/<condition>-<run>.json from run.sh) as Markdown:
 * findings per 100 JA elements by rule, page, viewport and condition; parity and axe in their own sections.
 * Several runs of one condition are pooled: rates are total findings over total JA elements, counts are means per run.
 * Usage: tsx evals/case-studies/nextjs-hp/summarise.ts [results-dir] [--out file]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const CONDITIONS = ["B0", "A", "B", "A2", "B2"] as const;
const PARITY = new Set(["locale-parity-drift", "text-expansion-overflow"]);

interface Finding { ruleId: string; lang: string; severity?: string; waived?: unknown }
interface Entry { page: string; viewport: string; elements?: { ja?: { ja: number }; en?: { ja: number } }; findings: Finding[] }
type Runs = Partial<Record<(typeof CONDITIONS)[number], Entry[][]>>;

const isJa = (f: Finding) => f.lang.toLowerCase().split("-")[0] === "ja";
const kind = (f: Finding) => (f.ruleId.startsWith("axe:") ? "axe" : PARITY.has(f.ruleId) ? "parity" : "typography");
const jaElements = (e: Entry) => Object.values(e.elements ?? {}).reduce((n, c) => n + (c?.ja ?? 0), 0);
const rate = (n: number, d: number) => (d ? (Math.round((n / d) * 10000) / 100).toFixed(2) : "–");
const mean = (n: number, runs: number) => String(Math.round((n / runs) * 10) / 10);

export function summarise(runs: Runs): string {
  const present = CONDITIONS.filter((c) => runs[c]);
  // Findings are counted as the CLI counts them: waived ones excluded. Parity pairs span both locales, so they are not filtered by lang.
  const live = (e: Entry, k: string) => e.findings.filter((f) => !f.waived && kind(f) === k && (k === "parity" || k === "axe" || isJa(f)));
  const all = (c: string) => (runs[c as keyof Runs] ?? []).flat();
  const nRuns = (c: string) => runs[c as keyof Runs]?.length ?? 0;
  const sum = (c: string, pick: (e: Entry) => number) => all(c).reduce((n, e) => n + pick(e), 0);
  const out: string[] = [];
  const table = (head: string[], rows: string[][]) => out.push(`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map((r) => `| ${r.join(" | ")} |`), "");

  out.push("## Totals per condition", "");
  out.push("Counts are means per run; rates pool every run.", "");
  // "JA must /100 JA" is threshold criterion 1: every unwaived Japanese finding at must, typography and axe; "EN" counts every unwaived English finding (criterion 2).
  table(["Condition", "Runs", "JA elements", "Typography", "Typography /100 JA", "JA must /100 JA", "Parity", "EN", "Axe"], present.map((c) => {
    const r = nRuns(c), d = sum(c, jaElements), t = sum(c, (e) => live(e, "typography").length);
    const m = sum(c, (e) => e.findings.filter((f) => !f.waived && isJa(f) && kind(f) !== "parity" && f.severity === "must").length);
    const en = sum(c, (e) => e.findings.filter((f) => !f.waived && !isJa(f)).length);
    return [c, String(r), mean(d, r), mean(t, r), rate(t, d), rate(m, d), mean(sum(c, (e) => live(e, "parity").length), r), mean(en, r), mean(sum(c, (e) => live(e, "axe").length), r)];
  }));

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
  const oi = args.indexOf("--out");
  const outFile = oi >= 0 ? args.splice(oi, 2)[1] : undefined;
  if (oi >= 0 && !outFile) { console.error("--out needs a file path"); process.exit(2); }
  const dir = args[0] ?? path.join(path.dirname(fileURLToPath(import.meta.url)), "results");
  const runs: Runs = {};
  for (const c of CONDITIONS) {
    const files = fs.readdirSync(dir).filter((n) => new RegExp(`^${c}-\\d+\\.json$`).test(n)).sort();
    for (const n of files) {
      const f = path.join(dir, n);
      const entries: Entry[] = JSON.parse(fs.readFileSync(f, "utf8")).results;
      // Site entries carry `elements` from 0.2.1; without it every rate would silently read as "–".
      const missing = entries.filter((e) => !e.elements);
      if (missing.length) { console.error(`${f}: ${missing.length} result(s) have no "elements" counts; rerun with enja 0.2.1 or later`); process.exit(2); }
      (runs[c] ??= []).push(entries);
    }
  }
  if (!Object.keys(runs).length) { console.error(`No B0/A/B/A2/B2 <condition>-<run>.json results in ${dir}`); process.exit(2); }
  const md = summarise(runs);
  if (outFile) fs.writeFileSync(outFile, md + "\n"); else console.log(md);
}
