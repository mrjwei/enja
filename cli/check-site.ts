/**
 * `enja check <base-url> --pages <file> [--viewport WxH]...`: one run over many pages and viewports,
 * written as one combined JSON + HTML report with per-page sections and totals.
 */
import fs from "node:fs";
import yaml from "js-yaml";
import { renderComplianceHtml, type Compliance } from "../core/check/compliance.js";
import { REPORT_CSS, renderReportBody, type GuardrailDetail } from "../core/check/report-html.js";
import {
  DEFAULT_VIEWPORT,
  jaMapper,
  parsePagesFile,
  summarizeSite,
  viewportLabel,
  type SiteEntry,
  type Viewport,
} from "../core/check/site.js";
import type { ManifestLocales } from "../core/layer/types.js";
import { readAssetJson, REPO_BLOB_URL } from "./io/assets.js";
import { runCheck, type CheckOptions, type CheckResult } from "./check.js";

export interface SiteOptions {
  /** Options shared by every page: base URL in `url`, locale mode when no JA mapping applies, manifest, a11y, ... */
  base: CheckOptions;
  pagesFile: string;
  viewports: Viewport[];
  jaPattern?: string;
}

const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function manifestLocales(manifest: string | undefined): ManifestLocales | undefined {
  if (!manifest) return undefined;
  const raw = yaml.load(fs.readFileSync(manifest, "utf8")) as { locales?: ManifestLocales } | undefined;
  return raw?.locales;
}

/** Run every page at every viewport (sequentially; each run owns its browser). Returns results in page-then-viewport order. */
export async function runSite(options: SiteOptions): Promise<Array<{ entry: SiteEntry; result: CheckResult }>> {
  const pages = parsePagesFile(fs.readFileSync(options.pagesFile, "utf8"));
  const viewports = options.viewports.length ? options.viewports : [{ ...DEFAULT_VIEWPORT }];
  const baseUrl = options.base.url;
  if (!/^https?:\/\//i.test(baseUrl)) throw new Error("--pages needs <url> to be the site's base URL (http or https)");
  // Pages-file entries start with "/", so they resolve from the origin: a path on the base URL would be silently dropped.
  if (new URL(baseUrl).pathname !== "/") throw new Error(`--pages needs <url> to be the site's origin (no path), got ${baseUrl}; put the path in the pages file`);
  const explicit = options.base.mode.kind === "lang-param" || options.base.mode.kind === "set-lang";
  const mapper = explicit ? undefined : jaMapper(baseUrl, options.jaPattern, manifestLocales(options.base.manifest));
  const out: Array<{ entry: SiteEntry; result: CheckResult }> = [];
  for (const page of pages) {
    const url = new URL(page, baseUrl).href;
    const mapped = mapper?.(page, url);
    // A page already at its JA URL (for example under the path-prefix) has no EN counterpart to compare.
    if (mapped !== undefined && mapped === url) throw new Error(`Pages file entry ${page} is already a Japanese URL; list the English path`);
    const jaUrl = mapped;
    for (const viewport of viewports) {
      const mode = jaUrl ? ({ kind: "ja-url", jaUrl } as const) : options.base.mode;
      const result = await runCheck({ ...options.base, url, mode, viewport });
      out.push({
        result,
        entry: {
          page,
          viewport: viewportLabel(viewport),
          url,
          ...(jaUrl ? { jaUrl } : {}),
          mode: result.mode,
          locales: result.locales,
          summary: result.summary,
          elements: result.elements,
          findings: result.findings,
          manual: result.manual,
          ...(result.advisory ? { advisory: result.advisory } : {}),
          ...(result.compliance ? { compliance: result.compliance } : {}),
        },
      });
    }
  }
  return out;
}

/** The combined report: totals first, then one section per page and viewport. */
export function renderSiteHtml(base: string, runs: Array<{ entry: SiteEntry; result: CheckResult }>, guardrails: GuardrailDetail[]): string {
  const s = summarizeSite(runs.map((r) => r.entry));
  const rows = runs
    .map(({ entry: e }, i) => `<tr class="${e.summary.must ? "must" : ""}"><td><a href="#r${i}"><code>${esc(e.page)}</code></a></td><td>${esc(e.viewport)}</td><td>${e.summary.must}</td><td>${e.summary.should}</td><td>${e.summary.may}</td><td>${e.summary.total}</td></tr>`)
    .join("\n");
  const sections = runs
    .map(({ entry: e, result }, i) =>
      `<section id="r${i}">${renderReportBody(
        {
          url: e.jaUrl ? `${e.url} ⇄ ${e.jaUrl}` : e.url,
          findings: result.findings,
          summary: result.summary,
          screenshots: result.screenshots,
          guardrails,
          manual: result.manual,
          complianceHtml: result.compliance ? renderComplianceHtml(result.compliance as Compliance) : undefined,
          guardrailBase: REPO_BLOB_URL,
        },
        `${e.page} @ ${e.viewport}`,
        2,
      )}</section>`,
    )
    .join("\n");
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>enja site check report</title>
<style>${REPORT_CSS}section{margin-top:32px;border-top:2px solid #d1d5db;padding-top:8px}</style></head><body>
<h1>enja site check report / サイトチェックレポート</h1>
<p><code>${esc(base)}</code> — ${s.pages} page(s) × ${s.viewports} viewport(s) = ${s.results} result(s); ${s.failing} failing. Totals: ${s.total} finding(s): ${s.must} must, ${s.should} should, ${s.may} may.</p>
<table><thead><tr><th>Page</th><th>Viewport</th><th>must</th><th>should</th><th>may</th><th>total</th></tr></thead><tbody>
${rows}
<tr><th colspan="2">Total / 合計</th><th>${s.must}</th><th>${s.should}</th><th>${s.may}</th><th>${s.total}</th></tr>
</tbody></table>
${sections}
</body></html>
`;
}

/** Runs the site, writes JSON + HTML, prints a one-line-per-result summary; returns the exit code. */
export async function siteMain(options: SiteOptions, out: string): Promise<number> {
  const runs = await runSite(options);
  const entries = runs.map((r) => r.entry);
  const summary = summarizeSite(entries);
  fs.writeFileSync(out, JSON.stringify({ base: options.base.url, mode: "site", summary, results: entries }, null, 2) + "\n");
  const htmlPath = out.replace(/\.json$/i, "") + ".html";
  const details = readAssetJson<any>("guardrails.json").guardrails as GuardrailDetail[];
  fs.writeFileSync(htmlPath, renderSiteHtml(options.base.url, runs, details));
  for (const e of entries) {
    console.log(`${e.page} @ ${e.viewport}: ${e.summary.total} finding(s) (${e.summary.must} must, ${e.summary.should} should, ${e.summary.may} may)`);
    for (const j of e.advisory ?? []) console.log(`  ADVISORY ${j.ruleId}  ${j.verdict}  ${j.rationale}`);
  }
  console.log(`${summary.results} result(s) over ${summary.pages} page(s) × ${summary.viewports} viewport(s): ${summary.total} finding(s), ${summary.must} must -> ${out}, ${htmlPath}`);
  return summary.must > 0 ? 1 : 0;
}
