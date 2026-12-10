/** Serves tests/fixtures/pages locally and checks `enja check` exit codes. Needs Chromium. */
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PAGES = path.join(ROOT, "tests", "fixtures", "pages");

const hits: string[] = [];
const server = http.createServer((req, res) => {
  hits.push(new URL(req.url ?? "/", "http://x").pathname);
  const file = path.join(PAGES, path.basename(new URL(req.url ?? "/", "http://x").pathname));
  if (!fs.existsSync(file)) return void res.writeHead(404).end();
  res.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(fs.readFileSync(file));
});
await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "enja-check-"));

const run = (page: string, out: string, extra: string[] = []) =>
  new Promise<{ status: number | null; report: any }>((resolve) => {
    const reportPath = path.join(tmp, out);
    // async spawn: the in-process server must keep serving while the CLI runs
    const p = spawn("npx", ["tsx", "cli/index.ts", "check", `${base}/${page}`, "--lang-param", "lang", "--out", reportPath, ...extra], { cwd: ROOT, stdio: "ignore" });
    p.on("close", (status) => resolve({ status, report: fs.existsSync(reportPath) ? JSON.parse(fs.readFileSync(reportPath, "utf8")) : null }));
  });

try {
  const bad = await run("bad.html", "bad.json");
  assert.equal(bad.status, 1, "bad.html exits 1");
  assert.ok(bad.report.summary.must > 0);
  // Denominators and grouped causes are part of the report contract (P7-9).
  for (const loc of ["en", "ja"]) {
    const c = bad.report.elements[loc];
    assert.ok(c && c.total > 0 && c.ja >= 0 && c.ja_text <= c.ja, `elements.${loc} has total/ja/ja_text`);
  }
  assert.ok(bad.report.elements.ja.ja > 0 && bad.report.elements.ja.ja_text > 0, "JA locale counts Japanese elements");
  assert.equal(typeof bad.report.summary.per_100_ja, "number", "summary.per_100_ja is a number when JA elements exist");
  assert.ok(bad.report.findings.every((f: { affected?: number }) => f.affected === undefined || (Number.isInteger(f.affected) && f.affected >= 1)), "affected is a positive integer when present");
  const good = await run("good.html", "good.json");
  const html = fs.readFileSync(path.join(tmp, "bad.html"), "utf8");
  assert.ok(html.includes("data:image/png;base64,") && html.includes("ja-heading-negative-tracking") && html.includes("日本語見出しの行間"), "HTML report has screenshots, rule ids and JA guardrail titles");
  // --a11y adds axe findings (ruleId axe:*) to the JSON and HTML reports when axe reports violations.
  const a11y = await run("bad.html", "a11y.json", ["--a11y"]);
  const axeIds = a11y.report.findings.filter((f: { ruleId: string }) => f.ruleId.startsWith("axe:")).map((f: { ruleId: string }) => f.ruleId);
  assert.ok(axeIds.length > 0, "--a11y on bad.html reports axe findings");
  assert.ok(fs.readFileSync(path.join(tmp, "a11y.html"), "utf8").includes(axeIds[0]), "HTML report lists axe findings");
  assert.equal(bad.report.findings.filter((f: { ruleId: string }) => f.ruleId.startsWith("axe:")).length, 0, "no axe without --a11y");
  assert.equal(good.status, 0, `good.html exits 0 (${JSON.stringify(good.report?.findings)})`);
  assert.equal(good.report.summary.total, 0);
  // --rule-pack dispatches one rule of every kind, per locale, in the same session
  const pk = await run("bad.html", "pack.json", ["--rule-pack", path.join(ROOT, "tests", "fixtures", "rule-packs", "all-kinds.yaml")]);
  const hit = (id: string, lang?: string) => pk.report.findings.some((f: { ruleId: string; lang: string }) => f.ruleId === id && (!lang || f.lang === lang));
  assert.ok(hit("pk-dom-heading-marker", "en") && hit("pk-dom-heading-marker", "ja"), "dom rule runs per locale");
  assert.ok(hit("pk-text-ascii-colon", "ja") && !hit("pk-text-ascii-colon", "en"), "text rule runs on ja text only");
  assert.ok(hit("pk-interaction-focus-reveals", "en"), "interaction rule fails when expectation is not met");
  assert.ok(hit("pk-axe-contrast"), "axe rule reports contrast");
  assert.ok(hit("pk-snapshot-break-all", "ja"), "snapshot rule maps to a built-in rule");
  assert.ok(!pk.report.findings.some((f: { ruleId: string }) => f.ruleId === "pk-manual-review"), "manual rules are never findings");
  assert.ok(pk.report.manual.some((m: { ruleId: string }) => m.ruleId === "pk-manual-review"), "manual rules are listed for review");
  // The core pack covers the native snapshot rules without double reporting; manual items are listed, never findings.
  const core = await run("bad.html", "core.json", ["--rule-pack", "core"]);
  const coreIds = core.report.findings.filter((f: { ruleId: string }) => !f.ruleId.startsWith("axe")).map((f: { ruleId: string; selector: string; lang: string }) => `${f.ruleId}|${f.selector}|${f.lang}`);
  const dupes = (ids: string[]) => ids.length - new Set(ids).size;
  const badIds = bad.report.findings.filter((f: { ruleId: string }) => !f.ruleId.startsWith("axe")).map((f: { ruleId: string; selector: string; lang: string }) => `${f.ruleId}|${f.selector}|${f.lang}`);
  assert.equal(dupes(coreIds), dupes(badIds), "core pack adds no duplicates beyond the native set");
  assert.ok(core.report.findings.some((f: { ruleId: string }) => f.ruleId === "ja-break-all"), "core pack reports snapshot findings");
  assert.ok(core.report.manual.length > 0 && !core.report.findings.some((f: { ruleId: string }) => f.ruleId.startsWith("review-")), "core manual rules are a checklist only");
  const nonAxe = (r: any) => r.report.findings.filter((f: { ruleId: string }) => !f.ruleId.startsWith("axe")).length;
  assert.equal(nonAxe(core), nonAxe(bad), "core adds only axe findings to the native set");
  assert.ok(fs.readFileSync(path.join(tmp, "core.html"), "utf8").includes("Needs review"), "HTML report lists manual rules as needs-review");
  // --a11y plus the core pack must not report the same axe violation twice (axe:<id> and the pack's axe rule)
  const both = await run("bad.html", "core-a11y.json", ["--rule-pack", "core", "--a11y"]);
  const axeKeys = both.report.findings
    .filter((f: { ruleId: string }) => f.ruleId.startsWith("axe"))
    .map((f: { ruleId: string; observed: string; selector: string; lang: string }) => `${f.ruleId.startsWith("axe:") ? f.ruleId.slice(4) : f.observed}|${f.selector}|${f.lang}`);
  assert.ok(axeKeys.length > 0 && dupes(axeKeys) === 0, `no duplicate axe findings with --a11y and core: ${axeKeys.join(" ; ")}`);
  // ja-forms DOM rules fail on ja-form-bad.html and pass on ja-form-good.html
  const formRun = (page: string, out: string, pack = "ja-forms") =>
    new Promise<{ status: number | null; report: any }>((resolve) => {
      const reportPath = path.join(tmp, out);
      spawn("npx", ["tsx", "cli/index.ts", "check", `${base}/${page}`, "--rule-pack", pack, "--no-screenshots", "--out", reportPath], { cwd: ROOT, stdio: "ignore" }).on("close", (status) =>
        resolve({ status, report: JSON.parse(fs.readFileSync(reportPath, "utf8")) }),
      );
    });
  const formBad = await formRun("ja-form-bad.html", "form-bad.json");
  const formGood = await formRun("ja-form-good.html", "form-good.json");
  const formIds = formBad.report.findings.map((f: { ruleId: string }) => f.ruleId);
  for (const id of ["ja-form-name-needs-furigana", "ja-form-postal-autocomplete", "ja-form-postal-pattern", "ja-form-birthdate-era", "ja-form-ime-enter-no-submit", "ja-form-phone-normalizes-fullwidth", "ja-form-bank-normalizes-fullwidth"]) {
    assert.ok(formIds.includes(id), `ja-form-bad.html triggers ${id}`);
  }
  assert.equal(formBad.status, 1, "ja-form-bad.html exits 1");
  assert.equal(formGood.report.findings.length, 0, `ja-form-good.html is clean (${JSON.stringify(formGood.report.findings)})`);
  assert.equal(formGood.status, 0, "ja-form-good.html exits 0");
  // ja-microcopy: glossary 表記ゆれ and です・ます consistency (textlint) on extracted ja text
  const mcBad = await formRun("ja-microcopy-bad.html", "mc-bad.json", "ja-microcopy");
  const mcGood = await formRun("ja-microcopy-good.html", "mc-good.json", "ja-microcopy");
  const mcIds = mcBad.report.findings.map((f: { ruleId: string }) => f.ruleId);
  assert.ok(mcIds.includes("ja-microcopy-glossary-variants") && mcIds.includes("ja-microcopy-desu-masu-consistency"), `ja-microcopy-bad.html triggers both rules (${mcIds})`);
  assert.equal(mcGood.report.findings.length, 0, `ja-microcopy-good.html is clean (${JSON.stringify(mcGood.report.findings)})`);
  assert.equal(mcGood.report.manual.length, 0, "textlint is installed, so nothing is left needs-review");
  // Domain packs: every rule fails on <pack>-bad.html and none fire on <pack>-good.html
  const { loadPack } = await import("../cli/io/rules.js");
  for (const pack of ["fintech", "healthcare", "public-sector", "data-saas"]) {
    const bad = await formRun(`${pack}-bad.html`, `${pack}-bad.json`, pack);
    const good = await formRun(`${pack}-good.html`, `${pack}-good.json`, pack);
    const fired = new Set(bad.report.findings.map((f: { ruleId: string }) => f.ruleId));
    for (const r of loadPack(pack).rules) assert.ok(fired.has(r.id), `${pack}-bad.html triggers ${r.id}`);
    assert.equal(good.report.findings.length, 0, `${pack}-good.html is clean (${JSON.stringify(good.report.findings)})`);
  }
  // Team-local pack: the manifest lists ./acme.yaml (resolved against the manifest) next to a built-in pack
  const manifestRun = (page: string, out: string) =>
    new Promise<{ status: number | null; report: any }>((resolve) => {
      const reportPath = path.join(tmp, out);
      spawn(path.join(ROOT, "node_modules", ".bin", "tsx"), [path.join(ROOT, "cli", "index.ts"), "check", `${base}/${page}`, "--manifest", path.join(ROOT, "tests", "fixtures", "rules", "acme-manifest.yaml"), "--no-screenshots", "--out", reportPath], { cwd: tmp, stdio: "ignore" }).on("close", (status) =>
        resolve({ status, report: JSON.parse(fs.readFileSync(reportPath, "utf8")) }),
      );
    });
  const acmeBad = await manifestRun("acme-bad.html", "acme-bad.json");
  const acmeGood = await manifestRun("acme-good.html", "acme-good.json");
  const acmeFired = new Set(acmeBad.report.findings.map((f: { ruleId: string }) => f.ruleId));
  for (const id of ["acme-banned-words", "acme-glossary", "acme-primary-button-class"]) assert.ok(acmeFired.has(id), `acme-bad.html triggers local rule ${id}`);
  assert.equal(acmeGood.report.findings.length, 0, `acme-good.html is clean (${JSON.stringify(acmeGood.report.findings)})`);
  // Compliance: waivers show owner/expiry and stop counting; expired waivers fail the run
  const waiverRun = (today: string, out: string) =>
    new Promise<{ status: number | null; report: any; html: string }>((resolve) => {
      const reportPath = path.join(tmp, out);
      spawn(path.join(ROOT, "node_modules", ".bin", "tsx"), [path.join(ROOT, "cli", "index.ts"), "check", `${base}/acme-bad.html`, "--manifest", path.join(ROOT, "tests", "fixtures", "rules", "acme-waiver-manifest.yaml"), "--today", today, "--no-screenshots", "--out", reportPath], { cwd: tmp, stdio: "ignore" }).on("close", (status) =>
        resolve({ status, report: JSON.parse(fs.readFileSync(reportPath, "utf8")), html: fs.readFileSync(reportPath.replace(/\.json$/, ".html"), "utf8") }),
      );
    });
  const live = await waiverRun("2026-12-07", "waiver-live.json");
  const rowOf = (r: any, id: string) => r.report.compliance.rows.find((x: { ruleId: string }) => x.ruleId === id);
  assert.equal(rowOf(live, "acme-banned-words").cells.ja, "waived", "unexpired waiver marks the rule waived");
  assert.equal(rowOf(live, "acme-banned-words").waiver.owner, "content-team");
  assert.equal(rowOf(live, "acme-banned-words").waiver.expires, "2026-12-31");
  assert.equal(rowOf(live, "acme-glossary").cells.ja, "fail", "unwaived rule fails");
  assert.ok(live.html.includes("content-team") && live.html.includes("2026-12-31"), "HTML matrix shows waiver owner and expiry");
  const liveMust = live.report.findings.filter((f: { severity: string; waived?: unknown }) => f.severity === "must" && !f.waived).length;
  assert.equal(live.report.summary.must, liveMust, "waived findings are not counted");
  const expired = await waiverRun("2027-01-01", "waiver-expired.json");
  assert.equal(rowOf(expired, "acme-banned-words").cells.ja, "fail", "expired waiver no longer waives");
  assert.ok(expired.report.findings.some((f: { ruleId: string }) => f.ruleId === "waiver-expired:acme-banned-words"), "expired waiver is reported");
  assert.ok(expired.report.summary.must > live.report.summary.must && expired.status === 1, "expired waiver fails the run");
  // P7-10: state differences are not parity drift; selector-scoped waivers cover only matching elements
  const parity = (report: any) => report.findings.filter((f: { ruleId: string }) => f.ruleId === "locale-parity-drift");
  const sw = await run("switcher.html", "switcher.json", ["--no-screenshots"]);
  assert.equal(parity(sw.report).length, 1, `only the promo drifts; the aria-current switcher is skipped (${JSON.stringify(parity(sw.report))})`);
  assert.ok(parity(sw.report)[0].selector.includes("p") && !parity(sw.report)[0].waived, "unwaived promo drift counts");
  const scoped = (manifest: string, out: string) => run("switcher.html", out, ["--no-screenshots", "--manifest", path.join(ROOT, "tests", "fixtures", "rules", manifest), "--today", "2026-12-07"]);
  const swWaived = await scoped("switcher-waiver-manifest.yaml", "switcher-waived.json");
  assert.equal(parity(swWaived.report).length, 1);
  assert.equal(parity(swWaived.report)[0].waived?.owner, "design-team", "selector-scoped waiver marks the finding waived");
  assert.equal(swWaived.report.compliance.parity.find((r: { ruleId: string }) => r.ruleId === "locale-parity-drift").status, "waived", "compliance matrix shows parity as waived");
  assert.ok(fs.readFileSync(path.join(tmp, "switcher-waived.html"), "utf8").includes("<td><code>[data-testid=&#39;promo&#39;]</code></td>"), "HTML report shows the waiver scope");
  assert.equal(swWaived.report.summary.total, sw.report.summary.total - 1, "waived finding is not counted");
  const swMiss = await scoped("switcher-waiver-miss-manifest.yaml", "switcher-miss.json");
  assert.ok(!parity(swMiss.report)[0].waived, "a waiver scoped elsewhere does not cover the finding");
  // P7-11: three pages at two viewports -> one report with six results and correct totals
  {
    const pagesFile = path.join(tmp, "pages.txt");
    fs.writeFileSync(pagesFile, "# fixture site\n/good.html\n/bad.html\n/acme-good.html\n");
    const siteOut = path.join(tmp, "site.json");
    const status = await new Promise<number | null>((resolve) =>
      spawn("npx", ["tsx", "cli/index.ts", "check", base, "--pages", pagesFile, "--lang-param", "lang", "--viewport", "1280x800", "--viewport", "390x844", "--no-screenshots", "--out", siteOut], { cwd: ROOT, stdio: "ignore" }).on("close", resolve),
    );
    const site = JSON.parse(fs.readFileSync(siteOut, "utf8"));
    assert.equal(status, 1, "site run exits 1 when any page has must findings");
    assert.equal(site.mode, "site");
    assert.equal(site.results.length, 6, "six page-viewport results");
    assert.deepEqual(site.results.map((r: any) => `${r.page}@${r.viewport}`), ["/good.html@1280x800", "/good.html@390x844", "/bad.html@1280x800", "/bad.html@390x844", "/acme-good.html@1280x800", "/acme-good.html@390x844"]);
    const total = (k: string) => site.results.reduce((n: number, r: any) => n + r.summary[k], 0);
    assert.equal(site.summary.results, 6);
    assert.equal(site.summary.pages, 3);
    assert.equal(site.summary.viewports, 2);
    assert.equal(site.summary.must, total("must"));
    assert.equal(site.summary.total, total("total"));
    assert.equal(site.summary.failing, site.results.filter((r: any) => r.summary.must > 0).length);
    assert.ok(site.results.every((r: any) => r.summary.total === r.findings.filter((f: any) => !f.waived).length), "each result's total matches its findings");
    assert.ok(site.results.every((r: any) => r.elements?.ja && r.elements.ja.ja > 0), "each site result carries per-locale element counts");
    assert.equal(site.results.find((r: any) => r.page === "/good.html").summary.total, 0, "good page is clean at both viewports");
    assert.ok(site.results.find((r: any) => r.page === "/bad.html" && r.viewport === "390x844").summary.must > 0);
    const siteHtml = fs.readFileSync(path.join(tmp, "site.html"), "utf8");
    assert.ok(siteHtml.includes("/bad.html @ 390x844") && siteHtml.includes("6 result(s)"), "HTML report has a section per page and viewport plus totals");
    // a bad pages file is a usage error
    const badPages = path.join(tmp, "bad-pages.txt");
    fs.writeFileSync(badPages, "pricing\n");
    const code = await new Promise<number | null>((resolve) => spawn("npx", ["tsx", "cli/index.ts", "check", base, "--pages", badPages, "--out", path.join(tmp, "x.json")], { cwd: ROOT, stdio: "ignore" }).on("close", resolve));
    assert.equal(code, 2, "a relative path in the pages file exits 2");
  }
  // single-locale mode must load the page exactly once
  hits.length = 0;
  const singlePath = path.join(tmp, "single.json");
  await new Promise<void>((resolve) => spawn("npx", ["tsx", "cli/index.ts", "check", `${base}/good.html`, "--out", singlePath], { cwd: ROOT, stdio: "ignore" }).on("close", () => resolve()));
  assert.equal(hits.filter((h) => h === "/good.html").length, 1, `single mode loads page once (hits: ${hits.join(",")})`);
  console.log(`PASS enja check: bad.html exit 1 (${bad.report.summary.total} findings), good.html exit 0`);
} finally {
  server.close();
  fs.rmSync(tmp, { recursive: true, force: true });
}
