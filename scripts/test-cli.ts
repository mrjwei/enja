import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pkg from "../package.json" with { type: "json" };

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const run = (...args: string[]) =>
  spawnSync(process.execPath, ["--import", "tsx", path.join(ROOT, "cli", "index.ts"), ...args], { cwd: ROOT, encoding: "utf8" });

const help = run("--help");
assert.equal(help.status, 0);
for (const c of ["init", "layer", "check", "explain"]) assert.match(help.stdout, new RegExp(`^  ${c}\\s`, "m"), `--help lists ${c}`);

assert.equal(run("--version").stdout.trim(), pkg.version);

const unknown = run("frobnicate");
assert.equal(unknown.status, 2);
assert.match(unknown.stderr, /Unknown command "frobnicate"/);
assert.equal(run("toString").status, 2, "prototype keys are not commands");
assert.equal(run().status, 2, "no command prints help and exits 2");

const sub = run("check", "--help");
assert.equal(sub.status, 0);
assert.match(sub.stdout, /Usage: enja check/);
assert.equal(run("layer", "--help").status, 0);

console.log("PASS enja entry point: help, version, subcommand dispatch, unknown command exits 2");
