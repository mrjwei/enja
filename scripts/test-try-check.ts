/**
 * Phase accept for /try: run `enja check` on our own page in both locales and require no `must` finding.
 * `?sample` opens the page with the specimen already generated, so the EN and JA columns are on it.
 * Run `npm --prefix web run build` first.
 */
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { serveWebOut, WEB_OUT } from "./lib/serve-out.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
assert.ok(fs.existsSync(path.join(WEB_OUT, "try", "index.html")), "web/out/try/index.html is missing; build the web gallery first");

const { base, close } = await serveWebOut();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "enja-try-check-"));
const reportPath = path.join(tmp, "report.json");
try {
  // async spawn: the in-process server must keep serving while the CLI runs
  const status = await new Promise<number | null>((resolve) => {
    const p = spawn("npx", ["tsx", "cli/index.ts", "check", `${base}/try/?sample`, "--set-lang", "--a11y", "--out", reportPath], { cwd: ROOT, stdio: "inherit" });
    p.on("close", resolve);
  });
  // A usage error or crash exits non-zero without a report; a must finding still writes one, so check the file first.
  assert.ok(fs.existsSync(reportPath), `enja check wrote no report (exit status ${status}); see its output above`);
  const report = JSON.parse(fs.readFileSync(reportPath, "utf8"));
  assert.deepEqual(report.locales, ["en", "ja"], "both locales were checked");
  assert.equal(report.summary.must, 0, `must findings on /try:\n${JSON.stringify(report.findings, null, 2)}`);
  assert.equal(status, 0, `enja check exit status ${status}, expected 0`);
  console.log("PASS try-check: enja check on /try/ in EN and JA, 0 must findings (axe included)");
} finally {
  close();
  fs.rmSync(tmp, { recursive: true, force: true });
}
