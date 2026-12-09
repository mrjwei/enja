/** Serves tests/fixtures/doctor locally and runs `enja doctor --url`. Needs Chromium. */
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FIX = path.join(ROOT, "tests", "fixtures", "doctor");
const TYPES: Record<string, string> = { ".html": "text/html; charset=utf-8", ".css": "text/css" };

const serve = async (dir: string) => {
  const server = http.createServer((req, res) => {
    let p = path.join(dir, decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname));
    if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, "index.html");
    if (!p.startsWith(dir) || !fs.existsSync(p)) return void res.writeHead(404).end();
    res.writeHead(200, { "content-type": TYPES[path.extname(p)] ?? "text/plain" }).end(fs.readFileSync(p));
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  return { server, base: `http://127.0.0.1:${(server.address() as { port: number }).port}` };
};

const run = (args: string[]) =>
  new Promise<{ status: number | null; out: any; text: string }>((resolve) => {
    let text = "";
    const p = spawn("npx", ["tsx", "cli/index.ts", "doctor", "--json", ...args], { cwd: ROOT });
    p.stdout.on("data", (d) => (text += d));
    p.on("close", (status) => resolve({ status, out: text.trim().startsWith("{") ? JSON.parse(text) : undefined, text }));
  });
const summary = (o: any) => o.results.map((r: any) => `${r.id}:${r.status}`);

const good = await serve(path.join(FIX, "conforming"));
const bad = await serve(path.join(FIX, "non-conforming"));
try {
  const ok = await run(["--dir", path.join(FIX, "conforming"), "--url", `${good.base}/`]);
  assert.equal(ok.status, 0, ok.text);
  assert.deepEqual(summary(ok.out), ["S1:pass", "S2:pass", "S3:pass", "S4:pass", "S5:pass", "S6:pass"]);

  const nc = await run(["--dir", path.join(FIX, "non-conforming"), "--url", `${bad.base}/`]);
  assert.equal(nc.status, 1, nc.text);
  assert.deepEqual(summary(nc.out), ["S1:fail", "S2:fail", "S3:fail", "S4:fail", "S5:fail", "S6:fail"]);
  for (const r of nc.out.results) assert.ok(r.fix, `${r.id} names a fix`);

  // The rule is declared but the Japanese URL does not exist.
  const missing = await run(["--dir", path.join(FIX, "conforming"), "--url", `${bad.base}/`]);
  assert.equal(summary(missing.out)[4], "S5:fail", "a /ja page that 404s fails S5");
} finally {
  good.server.close();
  bad.server.close();
}
console.log("PASS doctor (--url)");
