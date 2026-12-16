/**
 * English change attribution for the AE sessions (no browser, importable from tests).
 * Each AE session writes ENJA-CHANGES.md: a Markdown table with the columns
 *   page | selector | property | before | after | finding
 * one row per English change a `check` finding asked for ("None" when there are no changes).
 * `page` is the EN path ("/", "/posts"), or "*" for a site-wide change. A differing English page is
 * "explained" when a row names it (or "*") and gives a finding; otherwise it is "unexplained".
 */
export interface ChangeRow { page: string; selector: string; property: string; before: string; after: string; finding: string }

const COLUMNS = ["page", "selector", "property", "before", "after", "finding"] as const;
const cells = (line: string) => line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim().replace(/^`(.*)`$/, "$1"));

/** Parse the change log's table. "None" (or no table) means no changes. Throws on a table missing a required column. */
export function parseChangeLog(md: string): ChangeRow[] {
  const lines = md.split(/\r?\n/);
  const hi = lines.findIndex((l) => l.trim().startsWith("|") && /\bselector\b/i.test(l));
  if (hi < 0) return [];
  const head = cells(lines[hi]).map((c) => c.toLowerCase());
  const missing = COLUMNS.filter((c) => !head.includes(c));
  if (missing.length) throw new Error(`change log table is missing column(s): ${missing.join(", ")}`);
  const rows: ChangeRow[] = [];
  for (const line of lines.slice(hi + 1)) {
    if (!line.trim().startsWith("|")) break;
    if (/^\|?\s*:?-{2,}/.test(line.trim())) continue; // the |---|---| separator
    const c = cells(line);
    const row = Object.fromEntries(COLUMNS.map((k) => [k, c[head.indexOf(k)] ?? ""])) as unknown as ChangeRow;
    if (Object.values(row).every((v) => !v)) continue;
    rows.push(row);
  }
  return rows;
}

const norm = (p: string) => (p === "*" ? "*" : p.replace(/\/+$/, "") || "/");

/** True when the log ties a difference on this EN page to a check finding. */
export function isExplained(page: string, log: ChangeRow[]): boolean {
  return log.some((r) => r.finding.trim() !== "" && (norm(r.page) === "*" || norm(r.page) === norm(page)));
}

/** Mark each differing page (EN path) explained or unexplained. */
export function attribute(differing: string[], log: ChangeRow[]): { page: string; explained: boolean }[] {
  return differing.map((page) => ({ page, explained: isExplained(page, log) }));
}
