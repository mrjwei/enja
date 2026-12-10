/** Exercises action/run-check.sh the way action.yml does (good.html -> 0, bad.html -> 1) and checks action.yml wiring. Needs Chromium. */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const action = yaml.load(fs.readFileSync(path.join(ROOT, "action.yml"), "utf8")) as any;
assert.equal(action.runs.using, "composite");
assert.equal(action.inputs.url.required, true);
for (const o of ["exit-code", "report-json", "report-html"]) assert.ok(action.outputs[o], o);
// enja is not on npm: the default must build from the action's checkout, never install a registry name
assert.equal(action.inputs.package.default, "", "package defaults to building from the action checkout");
const installStep = action.runs.steps.find((s: any) => s.id === "install");
assert.ok(String(installStep.run).includes('-z "$PACKAGE"') && installStep.env.ACTION_PATH, "install step builds from github.action_path when package is empty");
const checkStep = action.runs.steps.find((s: any) => s.id === "check");
assert.ok(String(checkStep.run).includes("run-check.sh"));
for (const input of Object.keys(action.inputs)) {
  if (["package", "node-version", "working-directory", "report-name"].includes(input)) continue;
  const env = `INPUT_${input.toUpperCase().replace(/-/g, "_")}`;
  assert.ok(checkStep.env[env], `${input} is passed to run-check.sh as ${env}`);
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "enja-action-"));
const wrapper = path.join(tmp, "enja");
fs.writeFileSync(wrapper, `#!/bin/sh\nexec "${path.join(ROOT, "node_modules", ".bin", "tsx")}" "${path.join(ROOT, "cli", "index.ts")}" "$@"\n`, { mode: 0o755 });

for (const [page, code] of [["good", "0"], ["bad", "1"]] as const) {
  const out = path.join(tmp, `${page}.out`);
  const dir = path.join(tmp, `report-${page}`);
  const r = spawnSync(path.join(ROOT, "action", "run-check.sh"), [], {
    cwd: ROOT,
    encoding: "utf8",
    env: { ...process.env, ENJA_BIN: wrapper, REPORT_DIR: dir, GITHUB_OUTPUT: out, INPUT_URL: `tests/fixtures/pages/${page}.html`, INPUT_SCREENSHOTS: "false" },
  });
  assert.equal(r.status, 0, "run-check.sh always exits 0 so the report can be uploaded");
  assert.match(fs.readFileSync(out, "utf8"), new RegExp(`^exit-code=${code}$`, "m"), page);
  assert.ok(fs.existsSync(path.join(dir, "enja-report.json")) && fs.existsSync(path.join(dir, "enja-report.html")), `${page} reports written`);
}
// pages file, JA pattern and viewports reach the CLI as flags
{
  const stub = path.join(tmp, "enja-echo");
  fs.writeFileSync(stub, '#!/bin/sh\nprintf "%s\\n" "$@" > "$ARGS_OUT"\n', { mode: 0o755 });
  const argsOut = path.join(tmp, "args.txt");
  const r = spawnSync(path.join(ROOT, "action", "run-check.sh"), [], {
    cwd: ROOT,
    encoding: "utf8",
    env: { ...process.env, ENJA_BIN: stub, ARGS_OUT: argsOut, REPORT_DIR: path.join(tmp, "report-echo"), GITHUB_OUTPUT: path.join(tmp, "echo.out"), INPUT_URL: "https://example.com", INPUT_PAGES: "pages.txt", INPUT_JA_PATTERN: "/ja{path}", INPUT_VIEWPORTS: "1280x800, 390x844\n768x1024" },
  });
  assert.equal(r.status, 0);
  const args = fs.readFileSync(argsOut, "utf8").trim().split("\n");
  const flag = (f: string) => args.flatMap((a, i) => (a === f ? [args[i + 1]] : []));
  assert.deepEqual(flag("--pages"), ["pages.txt"]);
  assert.deepEqual(flag("--ja-pattern"), ["/ja{path}"]);
  assert.deepEqual(flag("--viewport"), ["1280x800", "390x844", "768x1024"]);
}
console.log("PASS action: action.yml wiring; run-check.sh reports exit 0 for good.html and 1 for bad.html");
