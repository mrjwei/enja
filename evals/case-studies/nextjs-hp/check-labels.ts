/**
 * Regression check of a site-check report (run.sh output, enja 0.2.x) against the owner's Stage 0 pilot labels.
 * "reported" groups must still fire on at least one of their pages; "absent" groups (false positives, and
 * values inside a kept tolerance) must not come back. Exits 1 on any mismatch.
 * Usage: tsx evals/case-studies/nextjs-hp/check-labels.ts <report.json> [labels.json]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

interface Finding { ruleId: string; lang?: string; observed?: unknown; selector?: string; samples?: string[] }
interface Entry { page: string; viewport: string; findings: Finding[] }
export interface LabelGroup {
  group: number;
  rule: string;
  lang: string;
  observed: string;
  pages: string[];
  example_selector: string;
  label: "correct" | "false-positive";
  expect: "reported" | "absent" | "not-checked";
}
export interface Mismatch { group: number; rule: string; expect: string; detail: string }

const here = path.dirname(fileURLToPath(import.meta.url));
const norm = (p: string) => (p.length > 1 ? p.replace(/\/+$/, "") : p);
const sameLang = (f: Finding, lang: string) => (f.lang ?? "").toLowerCase().split("-")[0] === lang;
const selectors = (f: Finding) => [f.selector ?? "", ...(f.samples ?? [])];

export function checkLabels(entries: Entry[], groups: LabelGroup[]): Mismatch[] {
  const out: Mismatch[] = [];
  for (const g of groups) {
    if (g.expect === "not-checked") continue;
    const onPages = entries.filter((e) => g.pages.includes(norm(e.page)));
    const hits = onPages.flatMap((e) => e.findings.filter((f) => f.ruleId === g.rule && sameLang(f, g.lang)).map((f) => ({ e, f })));
    if (g.expect === "reported" && !hits.length) {
      out.push({ group: g.group, rule: g.rule, expect: g.expect, detail: `not reported on ${g.pages.join(", ")}` });
    }
    if (g.expect === "absent") {
      const back = hits.filter(({ f }) => String(f.observed) === g.observed || selectors(f).includes(g.example_selector));
      if (back.length) {
        const where = [...new Set(back.map(({ e }) => `${e.page} @ ${e.viewport}`))].join(", ");
        out.push({ group: g.group, rule: g.rule, expect: g.expect, detail: `reported again (${g.observed}) on ${where}` });
      }
    }
  }
  return out;
}

function main() {
  const [report, labels = path.join(here, "pilot-2026-12", "pilot-B0", "labels.json")] = process.argv.slice(2);
  if (!report) {
    console.error("usage: check-labels.ts <report.json> [labels.json]");
    process.exit(2);
  }
  const entries = (JSON.parse(fs.readFileSync(report, "utf8")) as { results?: Entry[] }).results;
  if (!entries) {
    console.error(`${report} has no results[]; pass a --pages report from enja 0.2.x`);
    process.exit(2);
  }
  const groups = (JSON.parse(fs.readFileSync(labels, "utf8")) as { groups: LabelGroup[] }).groups;
  const bad = checkLabels(entries, groups);
  const checked = groups.filter((g) => g.expect !== "not-checked").length;
  for (const m of bad) console.log(`FAIL group ${m.group} ${m.rule} (expect ${m.expect}): ${m.detail}`);
  console.log(`${checked - bad.length}/${checked} labelled groups match (${groups.length - checked} not checked)`);
  process.exit(bad.length ? 1 : 0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
