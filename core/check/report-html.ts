import type { ManualItem } from "./dispatch.js";
import type { ElementCounts } from "./denominators.js";
import type { Finding } from "./rules/index.js";

export interface GuardrailDetail {
  id: string;
  title: string;
  title_ja: string;
  path: string;
}

export interface ReportInput {
  url: string;
  findings: Finding[];
  summary: { must: number; should: number; may: number; total: number; per_100_ja?: number | null };
  /** Element counts per locale (denominators); shown in the summary line when present. */
  elements?: Partial<Record<"en" | "ja", ElementCounts>>;
  /** Data URIs keyed by locale. */
  screenshots: Partial<Record<"en" | "ja", string>>;
  guardrails: GuardrailDetail[];
  /** Manual rules to review by hand; shown as needs-review, never as passed. */
  manual?: ManualItem[];
  /** Pre-rendered compliance matrix fragment (see compliance.ts). */
  complianceHtml?: string;
  /** Prefix for guardrail links, e.g. a repo blob URL or file:// root; must end with "/". */
  guardrailBase: string;
}

const esc = (v: unknown) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const affectedHtml = (f: Finding) =>
  f.affected && f.affected > 1
    ? `<br><small>${f.affected} elements, e.g. ${(f.samples ?? []).map((s) => `<code>${esc(s)}</code>`).join(", ")}</small>`
    : "";

const denominators = (input: ReportInput): string => {
  const parts = (["en", "ja"] as const)
    .filter((l) => input.elements?.[l])
    .map((l) => {
      const c = input.elements![l]!;
      return `${l.toUpperCase()}: ${c.total} elements, ${c.ja} Japanese, ${c.ja_text} with kana/kanji`;
    });
  const per = input.summary.per_100_ja;
  if (per !== undefined && per !== null) parts.push(`${per} findings per 100 Japanese elements`);
  return parts.length ? `<br><small>${esc(parts.join(" · "))}</small>` : "";
};

export const REPORT_CSS = `
  body{font:15px/1.6 system-ui,sans-serif;margin:24px;color:#111827}
  .shots{display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap}
  figure{margin:0;flex:1 1 360px}figcaption{font-weight:700;margin-bottom:4px}
  img{max-width:100%;border:1px solid #d1d5db}
  table{border-collapse:collapse;width:100%}th,td{border:1px solid #d1d5db;padding:6px 10px;text-align:left;vertical-align:top}
  .st-pass{color:#15803d}.st-fail{color:#b91c1c;font-weight:700}.st-waived{color:#b45309}.st-needs-review{color:#6b7280}
  tr.waived td:first-child{color:#b45309}tr.must td:first-child{color:#b91c1c;font-weight:700}tr.should td:first-child{color:#b45309;font-weight:700}
`;

/**
 * The report body: heading, screenshots, findings, waived findings, compliance and manual items.
 * `level` is the heading level of the title (1 for a whole report, 2 for a section of a larger one);
 * sub-sections use level + 1.
 */
export function renderReportBody(input: ReportInput, title = "enja check report / チェックレポート", level = 1): string {
  const h = (n: number) => Math.min(6, level + n);
  const byId = new Map(input.guardrails.map((g) => [g.id, g]));
  const shots = (["en", "ja"] as const)
    .filter((l) => input.screenshots[l])
    .map(
      (l) =>
        `<figure><figcaption>${l === "en" ? "English / 英語" : "Japanese / 日本語"}</figcaption><img alt="${l} screenshot" src="${esc(input.screenshots[l])}"></figure>`,
    )
    .join("\n");
  const active = input.findings.filter((f) => !f.waived);
  const waived = input.findings.filter((f) => f.waived);
  const row = (f: Finding) => {
    const g = byId.get(f.guardrailId);
    const link = g
      ? `<a href="${esc(input.guardrailBase + g.path)}">${esc(g.title)}</a><br><a lang="ja" href="${esc(input.guardrailBase + g.path)}">${esc(g.title_ja)}</a>`
      : esc(f.guardrailId);
    const w = f.waived;
    const status = w ? `waived<br><small>${esc(w.owner)}${w.expires ? ` until ${esc(w.expires)}` : ""}: ${esc(w.reason)}</small>` : esc(f.severity);
    return `<tr class="${w ? "waived" : esc(f.severity)}"><td>${status}</td><td><code>${esc(f.ruleId)}</code></td><td><code>${esc(f.selector)}</code> <small>[${esc(f.lang || "-")}]</small>${affectedHtml(f)}</td><td>${esc(f.message)}<br><small>observed ${esc(f.observed ?? "")} / expected ${esc(f.expected ?? "")}</small></td><td>${link}</td></tr>`;
  };
  const table = (list: Finding[], first: string) =>
    `<table><thead><tr><th>${first}</th><th>Rule</th><th>Element</th><th>Detail</th><th>Guardrail / ガードレール</th></tr></thead><tbody>
${list.map(row).join("\n")}
</tbody></table>`;
  const manualItems = new Map<string, ManualItem>();
  for (const m of input.manual ?? []) if (!manualItems.has(m.ruleId)) manualItems.set(m.ruleId, m);
  const manualHtml = manualItems.size
    ? `<h${h(1)}>Needs review / 要確認 (${manualItems.size})</h${h(1)}>
<p>These rules cannot be checked automatically; they are not counted as passed. / 自動判定できないため、合格には含まれません。</p>
<ul>
${[...manualItems.values()].map((m) => `<li><strong>${esc(m.severity)}</strong> <code>${esc(m.ruleId)}</code> ${esc(m.title)} <span lang="ja">/ ${esc(m.title_ja)}</span></li>`).join("\n")}
</ul>`
    : "";
  return `<h${h(0)}>${esc(title)}</h${h(0)}>
<p><code>${esc(input.url)}</code> — ${input.summary.total} finding(s): ${input.summary.must} must, ${input.summary.should} should, ${input.summary.may} may${denominators(input)}</p>
<div class="shots">
${shots}
</div>
<h${h(1)}>Findings / 検出結果</h${h(1)}>
${active.length ? table(active, "Severity") : "<p>No findings. / 検出なし。</p>"}
${waived.length ? `<h${h(1)}>Waived / 免除 (${waived.length})</h${h(1)}>\n<p>Covered by an active exception; not counted above. / 有効な例外の対象のため、上の件数には含まれません。</p>\n${table(waived, "Status")}` : ""}
${input.complianceHtml ?? ""}
${manualHtml}`;
}

/** Self-contained HTML (no scripts, inline CSS) with paired screenshots and a findings table. */
export function renderHtmlReport(input: ReportInput): string {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>enja check report</title>
<style>${REPORT_CSS}</style></head><body>
${renderReportBody(input)}
</body></html>
`;
}
