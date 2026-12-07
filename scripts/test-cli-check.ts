/** Serves tests/fixtures/pages locally and checks `cli/check.ts` exit codes. Needs Chromium. */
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
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "dsb-check-"));

const run = (page: string, out: string) =>
  new Promise<{ status: number | null; report: any }>((resolve) => {
    const reportPath = path.join(tmp, out);
    // async spawn: the in-process server must keep serving while the CLI runs
    const p = spawn("npx", ["tsx", "cli/check.ts", `${base}/${page}`, "--lang-param", "lang", "--out", reportPath], { cwd: ROOT, stdio: "ignore" });
    p.on("close", (status) => resolve({ status, report: fs.existsSync(reportPath) ? JSON.parse(fs.readFileSync(reportPath, "utf8")) : null }));
  });

try {
  const bad = await run("bad.html", "bad.json");
  assert.equal(bad.status, 1, "bad.html exits 1");
  assert.ok(bad.report.summary.must > 0);
  const good = await run("good.html", "good.json");
  const html = fs.readFileSync(path.join(tmp, "bad.html"), "utf8");
  assert.ok(html.includes("data:image/png;base64,") && html.includes("ja-heading-negative-tracking") && html.includes("日本語見出しの行間"), "HTML report has screenshots, rule ids and JA guardrail titles");
  assert.equal(good.status, 0, `good.html exits 0 (${JSON.stringify(good.report?.findings)})`);
  assert.equal(good.report.summary.total, 0);
  // single-locale mode must load the page exactly once
  hits.length = 0;
  const singlePath = path.join(tmp, "single.json");
  await new Promise<void>((resolve) => spawn("npx", ["tsx", "cli/check.ts", `${base}/good.html`, "--out", singlePath], { cwd: ROOT, stdio: "ignore" }).on("close", () => resolve()));
  assert.equal(hits.filter((h) => h === "/good.html").length, 1, `single mode loads page once (hits: ${hits.join(",")})`);
  console.log(`PASS dsb check: bad.html exit 1 (${bad.report.summary.total} findings), good.html exit 0`);
} finally {
  server.close();
  fs.rmSync(tmp, { recursive: true, force: true });
}
