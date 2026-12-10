/**
 * Summarise B0/A/B site-check JSON (results/<condition>.json from run.sh) as Markdown:
 * findings per 100 JA elements by rule, page, viewport and condition; parity and axe in their own sections.
 * Usage: tsx evals/case-studies/nextjs-hp/summarise.ts [results-dir] [--out file]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const CONDITIONS = ["B0", "A", "B"] as const;
const PARITY = new Set(["locale-parity-drift", "text-expansion-overflow"]);

interface Finding { ruleId: string; lang: string; waived?: unknown }
interface Entry { page: string; viewport: string; elements?: { ja?: { ja: number }; en?: { ja: number } }; findings: Finding[] }
type Runs = Partial<Record<(typeof CONDITIONS)[number], Entry[]>>;

const isJa = (f: Finding) => f.lang.toLowerCase().split("-")[0] === "ja";
const kind = (f: Finding) => (f.ruleId.startsWith("axe:") ? "axe" : PARITY.has(f.ruleId) ? "parity" : "typography");
const jaElements = (e: Entry) => Object.values(e.elements ?? {}).reduce((n, c) => n + (c?.ja ?? 0), 0);
const rate = (n: number, d: number) => (d ? (Math.round((n / d) * 10000) / 100).toFixed(2) : "–");

export function summarise(runs: Runs): string {
  const present = CONDITIONS.filter((c) => runs[c]);
  // Findings are counted as the CLI counts them: waived ones excluded. Parity pairs span both locales, so they are not filtered by lang.
  const live = (e: Entry, k: string) => e.findings.filter((f) => !f.waived && kind(f) === k && (k === "parity" || k === "axe" || isJa(f)));
  const sum = (c: string, pick: (e: Entry) => number) => (runs[c as keyof Runs] ?? []).reduce((n, e) => n + pick(e), 0);
  const out: string[] = [];
  const table = (head: string[], rows: string[][]) => out.push(`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map((r) => `| ${r.join(" | ")} |`), "");

  out.push("## Totals per condition", "");
  table(["Condition", "JA elements", "Typography", "Typography /100 JA", "Parity", "Axe"], present.map((c) => {
    const d = sum(c, jaElements), t = sum(c, (e) => live(e, "typography").length);
    return [c, String(d), String(t), rate(t, d), String(sum(c, (e) => live(e, "parity").length)), String(sum(c, (e) => live(e, "axe").length))];
  }));

  const section = (title: string, k: string, per100: boolean) => {
    out.push(`## ${title}`, "");
    const rules = [...new Set(present.flatMap((c) => runs[c]!.flatMap((e) => live(e, k).map((f) => f.ruleId))))].sort();
    if (!rules.length) return out.push("None.", "");
    table(["Rule", ...present.map((c) => (per100 ? `${c} /100 JA` : c))], rules.map((r) => [
      `\`${r}\``, ...present.map((c) => {
        const n = sum(c, (e) => live(e, k).filter((f) => f.ruleId === r).length);
        return per100 ? rate(n, sum(c, jaElements)) : String(n);
      }),
    ]));
  };
  section("Typography findings by rule (per 100 JA elements)", "typography", true);

  out.push("## Typography findings by page and viewport (per 100 JA elements)", "");
  const keys = [...new Set(present.flatMap((c) => runs[c]!.map((e) => `${e.page}\t${e.viewport}`)))];
  table(["Page", "Viewport", ...present], keys.map((key) => {
    const [page, vp] = key.split("\t");
    return [`\`${page}\``, vp, ...present.map((c) => {
      const e = runs[c]!.find((x) => x.page === page && x.viewport === vp);
      return e ? rate(live(e, "typography").length, jaElements(e)) : "–";
    })];
  }));

  section("Parity findings by rule (counts)", "parity", false);
  section("Axe findings by rule (counts)", "axe", false);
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
    const f = path.join(dir, `${c}.json`);
    if (!fs.existsSync(f)) continue;
    const entries: Entry[] = JSON.parse(fs.readFileSync(f, "utf8")).results;
    // Site entries carry `elements` only from releases after 0.2.0; without it every rate would silently read as "–".
    const missing = entries.filter((e) => !e.elements);
    if (missing.length) { console.error(`${f}: ${missing.length} result(s) have no "elements" counts; rerun with an enja release that writes them (after 0.2.0)`); process.exit(2); }
    runs[c] = entries;
  }
  if (!Object.keys(runs).length) { console.error(`No B0/A/B .json results in ${dir}`); process.exit(2); }
  const md = summarise(runs);
  if (outFile) fs.writeFileSync(outFile, md + "\n"); else console.log(md);
}
