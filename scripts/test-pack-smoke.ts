/**
 * Phase Accept: `npm pack`, install the tarball in a clean temp dir (no tsx, no repo checkout),
 * run `enja init --yes`, `--version`, `explain`, `doctor --json` and `layer`, then `enja check --pages` and
 * `enja check` against locally served fixtures (a list or page with bad.html exits 1, good.html alone exits 0).
 * Needs network for npm install and an installed Chromium (the same playwright version as the repo).
 */
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PAGES = path.join(ROOT, "tests", "fixtures", "pages");
const started = Date.now();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "enja-pack-smoke-"));
const app = path.join(tmp, "app");
fs.mkdirSync(app);
// Remove the temp dir (tarball + node_modules) on failure too.
process.on("exit", () => fs.rmSync(tmp, { recursive: true, force: true }));

const sh = (cmd: string, args: string[], cwd: string) => {
  const r = spawnSync(cmd, args, { cwd, encoding: "utf8" });
  assert.equal(r.status, 0, `${cmd} ${args.join(" ")} failed:\n${r.stdout}\n${r.stderr}`);
  return r.stdout.trim();
};

// 1. pack (prepack runs the build)
const tgzName = sh("npm", ["pack", "--silent", "--pack-destination", tmp], ROOT).split("\n").pop()!;
const tgz = path.join(tmp, tgzName);
assert.ok(fs.existsSync(tgz), "tarball exists");

// 2. clean consumer project; playwright is an optional peer, so pin the repo's version (its Chromium is already installed)
const playwrightVersion = JSON.parse(fs.readFileSync(path.join(ROOT, "node_modules", "playwright", "package.json"), "utf8")).version;
fs.writeFileSync(path.join(app, "package.json"), JSON.stringify({ name: "enja-smoke-app", private: true, version: "0.0.0" }));
sh("npm", ["install", "--no-audit", "--no-fund", tgz, `playwright@${playwrightVersion}`], app);
const bin = path.join(app, "node_modules", ".bin", "enja");
assert.ok(!fs.existsSync(path.join(app, "node_modules", ".bin", "tsx")), "tsx is not installed in the consumer project");

// 3. init in the clean dir
assert.match(sh(bin, ["--help"], app), /init\s+Scaffold/);
sh(bin, ["init", "--yes", "--locales", "bilingual", "--surface", "web-app", "--sector", "tech", "--name", "smoke"], app);
assert.ok(fs.existsSync(path.join(app, "project-guardrails.yaml")), "manifest written");
assert.ok(fs.existsSync(path.join(app, "enja-layer", "DESIGN.md")), "layer written");
assert.equal(sh(bin, ["--version"], app), JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8")).version, "installed version matches package.json");
assert.match(sh(bin, ["explain", "font.lineHeight.heading", "--lang", "ja"], app), /中央値/);

// 3b. doctor and layer in the clean dir
const doctor = spawnSync(bin, ["doctor", "--json"], { cwd: app, encoding: "utf8" });
assert.ok([0, 1].includes(doctor.status ?? -1), `doctor ran (exit ${doctor.status}):\n${doctor.stderr}`);
const doctorJson = JSON.parse(doctor.stdout) as { ok?: unknown; results?: unknown };
assert.ok(Array.isArray(doctorJson.results), "doctor --json lists results");
assert.equal(doctor.status, doctorJson.ok ? 0 : 1, "doctor exit code matches its ok field");
const layerOut = path.join(tmp, "layer-out");
sh(bin, ["layer", "--manifest", "project-guardrails.yaml", "--out", layerOut], app);
assert.ok(fs.existsSync(path.join(layerOut, "DESIGN.md")), "layer wrote DESIGN.md");

// 4. check against served fixtures
const server = http.createServer((req, res) => {
  const file = path.join(PAGES, path.basename(new URL(req.url ?? "/", "http://x").pathname));
  if (!fs.existsSync(file)) return void res.writeHead(404).end();
  res.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(fs.readFileSync(file));
});
await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
// async: the in-process server must keep serving while the CLI runs. Output is kept for the failure message.
const run = (args: string[]) =>
  new Promise<{ code: number | null; output: string }>((resolve) => {
    let output = "";
    const child = spawn(bin, args, { cwd: app });
    child.stdout.on("data", (d) => (output += d));
    child.stderr.on("data", (d) => (output += d));
    child.on("close", (code) => resolve({ code, output }));
  });
const expectExit = async (args: string[], expected: number, label: string) => {
  const { code, output } = await run(args);
  assert.equal(code, expected, `${label} (exit ${code}):\n${output}`);
};
const common = ["--lang-param", "lang", "--no-screenshots", "--manifest", "project-guardrails.yaml"];
const check = (page: string, expected: number) =>
  expectExit(["check", `${base}/${page}`, ...common, "--out", path.join(tmp, `${page}.json`)], expected, `${page} exits ${expected}`);
const checkPages = (list: string, expected: number, label: string) =>
  expectExit(["check", base, "--pages", path.join(tmp, list), ...common, "--out", path.join(tmp, "pages.json")], expected, label);
fs.writeFileSync(path.join(tmp, "bad-pages.txt"), "/bad.html\n/good.html\n");
fs.writeFileSync(path.join(tmp, "good-pages.txt"), "/good.html\n");
try {
  await checkPages("bad-pages.txt", 1, "check --pages with bad.html exits 1");
  await checkPages("good-pages.txt", 0, "check --pages with good.html exits 0");
  const site = JSON.parse(fs.readFileSync(path.join(tmp, "pages.json"), "utf8")) as { results?: Array<{ elements?: { ja?: { ja: number } } }> };
  assert.ok(site.results?.length && site.results.every((r) => r.elements?.ja), "installed check --pages writes per-entry elements counts");
  await check("bad.html", 1);
  await check("good.html", 0);
} finally {
  server.close();
}

const seconds = Math.round((Date.now() - started) / 1000);
console.log(`PASS pack smoke: ${tgzName} installed clean, init + explain + doctor + layer + check/--pages (bad exits 1, good exits 0, elements counts) in ${seconds}s`);
