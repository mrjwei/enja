/**
 * Compliance report: a rule x locale matrix (pass / fail / waived / needs-review), waivers from the
 * manifest's exceptions[], and EN-JA parity results in their own section. Pure functions; no I/O.
 */
import type { PackRule } from "../rules/load.js";
import type { ManifestException } from "../rules/manifest.js";
import type { ManualItem } from "./dispatch.js";
import type { Finding, PairRule, Severity } from "./rules/index.js";

export type CellStatus = "pass" | "fail" | "waived" | "needs-review" | "n/a";
type Locale = "en" | "ja";

export interface Waiver {
  rule_id?: string;
  guardrail_id?: string;
  owner: string;
  reason: string;
  expires?: string;
  /** CSS selector that scopes the waiver to matching elements (and their descendants). */
  selector?: string;
  expired: boolean;
}

export interface ComplianceRow {
  ruleId: string;
  title: string;
  title_ja: string;
  severity: Severity;
  cells: Partial<Record<Locale, CellStatus>>;
  waiver?: Waiver;
}

export interface ParityRow {
  ruleId: string;
  description: string;
  status: "pass" | "fail" | "waived";
  findings: number;
}

export interface Compliance {
  date: string;
  locales: Locale[];
  rows: ComplianceRow[];
  waivers: Waiver[];
  parity: ParityRow[];
}

const sev = (s: PackRule["severity"]): Severity => (s === "avoid" ? "should" : s);

export function toWaivers(exceptions: ManifestException[], today: string): Waiver[] {
  return exceptions.map((e) => ({
    rule_id: e.rule_id,
    guardrail_id: e.guardrail_id,
    owner: e.owner,
    reason: e.reason,
    expires: e.expires,
    ...(e.selector ? { selector: e.selector } : {}),
    expired: e.expires !== undefined && e.expires < today,
  }));
}

/**
 * The active (unexpired) waiver covering a finding, matched by rule id or guardrail id.
 * A waiver with a `selector` covers only findings for which `inScope(waiver, finding)` is true;
 * without that callback a scoped waiver covers nothing.
 */
export function activeWaiverFor(
  f: Pick<Finding, "ruleId" | "guardrailId" | "selector">,
  waivers: Waiver[],
  inScope?: (w: Waiver, f: Pick<Finding, "selector">) => boolean,
): Waiver | undefined {
  return waivers.find(
    (w) =>
      !w.expired &&
      ((w.rule_id !== undefined && w.rule_id === f.ruleId) || (w.guardrail_id !== undefined && w.guardrail_id !== "" && w.guardrail_id === f.guardrailId)) &&
      (w.selector === undefined || (inScope?.(w, f) ?? false)),
  );
}

/** One must-level finding per expired waiver, so expired waivers fail the run. */
export function expiredWaiverFindings(waivers: Waiver[]): Finding[] {
  return waivers
    .filter((w) => w.expired)
    .map((w) => {
      const id = w.rule_id ?? w.guardrail_id ?? "unknown";
      return {
        ruleId: `waiver-expired:${id}`,
        guardrailId: w.guardrail_id ?? "",
        severity: "must" as const,
        selector: "project-guardrails.yaml",
        lang: "",
        message: `Waiver for "${id}" expired on ${w.expires} (owner: ${w.owner}); renew or remove it.`,
        observed: w.expires,
        expected: "unexpired waiver",
      };
    });
}

export interface ComplianceInput {
  rules: PackRule[];
  locales: Locale[];
  /** Findings before waivers are applied, each flagged `waived` when an active waiver covers it. */
  findings: Array<Finding & { waived?: unknown }>;
  manual: ManualItem[];
  waivers: Waiver[];
  pairRules: Array<Pick<PairRule, "id" | "description">>;
  today: string;
}

export function buildCompliance(input: ComplianceInput): Compliance {
  const manualIds = new Set(input.manual.map((m) => m.ruleId));
  const rows: ComplianceRow[] = input.rules.map((rule) => {
    const waiver = input.waivers.find((w) => (w.rule_id === rule.id) || (w.guardrail_id !== undefined && w.guardrail_id === rule.guardrail_id));
    const cells: ComplianceRow["cells"] = {};
    for (const locale of input.locales) {
      if (!rule.locales.includes("both") && !rule.locales.includes(locale)) {
        cells[locale] = "n/a";
        continue;
      }
      if (rule.check.kind === "manual" || manualIds.has(rule.id)) {
        cells[locale] = "needs-review";
        continue;
      }
      const mine = input.findings.filter((f) => f.ruleId === rule.id && (f.lang === "" || f.lang.toLowerCase().startsWith(locale)));
      cells[locale] = mine.length === 0 ? "pass" : mine.every((f) => f.waived) ? "waived" : "fail";
    }
    return { ruleId: rule.id, title: rule.title, title_ja: rule.title_ja, severity: sev(rule.severity), cells, ...(waiver ? { waiver } : {}) };
  });
  const parity: ParityRow[] = input.locales.length === 2
    ? input.pairRules.map((r) => {
        const mine = input.findings.filter((f) => f.ruleId === r.id);
        return { ruleId: r.id, description: r.description, findings: mine.length, status: mine.length === 0 ? "pass" : mine.every((f) => f.waived) ? "waived" : "fail" };
      })
    : [];
  return { date: input.today, locales: input.locales, rows, waivers: input.waivers, parity };
}

const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const LABEL: Record<CellStatus, string> = { pass: "pass", fail: "fail", waived: "waived", "needs-review": "needs review / 要確認", "n/a": "–" };

/** HTML fragment (no scripts) for the matrix, waivers and parity sections. */
export function renderComplianceHtml(c: Compliance): string {
  const head = c.locales.map((l) => `<th>${l}</th>`).join("");
  const rows = c.rows
    .map((r) => {
      const cells = c.locales.map((l) => `<td class="st-${esc(r.cells[l])}">${esc(LABEL[r.cells[l] ?? "n/a"])}</td>`).join("");
      const waiver = r.waiver ? `<br><small>${r.waiver.expired ? "EXPIRED " : ""}waiver: ${esc(r.waiver.owner)}${r.waiver.expires ? `, expires ${esc(r.waiver.expires)}` : ""}</small>` : "";
      return `<tr><td>${esc(r.severity)}</td><td><code>${esc(r.ruleId)}</code>${waiver}<br><small>${esc(r.title)} / <span lang="ja">${esc(r.title_ja)}</span></small></td>${cells}</tr>`;
    })
    .join("\n");
  const waivers = c.waivers.length
    ? `<h3>Waivers / 例外</h3><table><thead><tr><th>Target</th><th>Scope</th><th>Owner</th><th>Expires</th><th>Reason</th></tr></thead><tbody>
${c.waivers.map((w) => `<tr class="${w.expired ? "must" : ""}"><td><code>${esc(w.rule_id ?? w.guardrail_id)}</code></td><td>${w.selector ? `<code>${esc(w.selector)}</code>` : "page"}</td><td>${esc(w.owner)}</td><td>${esc(w.expires ?? "none")}${w.expired ? " (expired)" : ""}</td><td>${esc(w.reason)}</td></tr>`).join("\n")}
</tbody></table>`
    : "";
  const parity = c.parity.length
    ? `<h3>EN-JA parity / 英日パリティ</h3><table><thead><tr><th>Rule</th><th>Status</th><th>Findings</th></tr></thead><tbody>
${c.parity.map((p) => `<tr><td><code>${esc(p.ruleId)}</code><br><small>${esc(p.description)}</small></td><td class="st-${p.status}">${esc(p.status)}</td><td>${p.findings}</td></tr>`).join("\n")}
</tbody></table>`
    : "";
  return `<h2>Compliance / コンプライアンス (${esc(c.date)})</h2>
<table><thead><tr><th>Severity</th><th>Rule</th>${head}</tr></thead><tbody>
${rows}
</tbody></table>
${waivers}
${parity}`;
}
