import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { scanLiteralTypeValues } from "../core/doctor/css-literals.js";
import { deriveJaUrl } from "../core/doctor/page.js";
import { checkS4, checkS5, checkS6, type PageSet } from "../core/doctor/standards.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FIX = path.join(ROOT, "tests", "fixtures", "doctor");
const doctor = (...args: string[]) =>
  spawnSync(path.join(ROOT, "node_modules", ".bin", "tsx"), [path.join(ROOT, "cli", "index.ts"), "doctor", ...args], { encoding: "utf8" });

// CSS scanner
{
  const f = scanLiteralTypeValues(`
:root { --lh: 1.6; line-height: 9; }
@theme { --font-size-x: 14px; }
body { line-height: var(--lh); font-size: 1rem; /* comment */ letter-spacing: 0; }
.a { letter-spacing: normal; font-size: inherit; line-height: calc(var(--lh) * 1); }
@media (min-width: 1px) { .b { line-height: 1.3 } }
.c { font-size: 14px !important; &:hover { line-height: 2; } }
`);
  assert.deepEqual(
    f.map((x) => `${x.selector}|${x.property}|${x.value}`),
    ["body|font-size|1rem", ".b|line-height|1.3", ".c|font-size|14px !important", "&:hover|line-height|2"],
  );
}

// Route derivation
assert.equal(deriveJaUrl("https://x.test/a?b=1", { kind: "path-prefix", ja: "/ja" }), "https://x.test/ja/a?b=1");
assert.equal(deriveJaUrl("https://x.test/ja/a", { kind: "path-prefix", ja: "/ja" }), "https://x.test/ja/a");
assert.equal(deriveJaUrl("https://x.test/a", { kind: "query", ja: "lang" }), "https://x.test/a?lang=ja");
assert.equal(deriveJaUrl("https://www.x.test/a", { kind: "subdomain", ja: "ja" }), "https://ja.x.test/a");
assert.throws(() => deriveJaUrl("http://localhost:3000/", { kind: "subdomain", ja: "ja" }));

// Page-based standards on synthetic facts
{
  const page = (over: object) => ({ url: "u", htmlLang: "en", unlabeledJa: [], stateful: [], ...over });
  const good: PageSet = { en: page({}) as any, ja: page({ htmlLang: "ja" }) as any };
  assert.equal(checkS4(good).status, "pass");
  assert.equal(checkS4({ en: page({ htmlLang: null }) as any }).status, "fail");
  assert.equal(checkS4({ en: page({ unlabeledJa: [{ selector: "span", text: "東京" }] }) as any }).status, "fail");
  assert.equal(checkS5(good, { kind: "path-prefix", ja: "/ja" }).status, "pass");
  assert.equal(checkS5(good, undefined).status, "fail");
  assert.equal(checkS5({ ...good, ja: page({ htmlLang: "en" }) as any }, { kind: "query", ja: "lang" }).status, "fail");
  assert.equal(checkS5({ en: page({}) as any, jaError: "HTTP 404" }, { kind: "query", ja: "lang" }).status, "fail");
  assert.equal(checkS6({ en: page({ stateful: [{ kind: "switcher", selector: "a", text: "日本語", marked: false }] }) as any }).status, "fail");
  assert.equal(checkS6({ en: page({ stateful: [{ kind: "switcher", selector: "a", text: "日本語", marked: true }] }) as any }).status, "pass");
  assert.equal(checkS6(undefined).status, "skipped");
}

// CLI, static
{
  const ok = doctor("--dir", path.join(FIX, "conforming"));
  assert.equal(ok.status, 0, ok.stdout + ok.stderr);
  const j = JSON.parse(doctor("--dir", path.join(FIX, "conforming"), "--json").stdout);
  assert.deepEqual(j.results.map((r: any) => `${r.id}:${r.status}`), ["S1:pass", "S2:pass", "S3:pass", "S4:skipped", "S5:pass", "S6:skipped"]);

  const bad = doctor("--dir", path.join(FIX, "non-conforming"));
  assert.equal(bad.status, 1, bad.stdout);
  const b = JSON.parse(doctor("--dir", path.join(FIX, "non-conforming"), "--json").stdout);
  assert.deepEqual(b.results.map((r: any) => `${r.id}:${r.status}`), ["S1:fail", "S2:fail", "S3:fail", "S4:skipped", "S5:fail", "S6:skipped"]);
  for (const r of b.results.filter((r: any) => r.status === "fail")) assert.ok(r.fix && r.fix.length > 20, `${r.id} names a fix`);
  assert.ok(b.results[2].details.some((d: string) => d.includes("styles.css:1") && d.includes("line-height: 1.5")));

  const help = doctor("--help");
  assert.equal(help.status, 0);
  for (const flag of ["--dir", "--manifest", "--url", "--ja-url", "--json", "--help"]) assert.ok(help.stdout.includes(flag), `help documents ${flag}`);
  assert.equal(doctor("--bogus").status, 2);
  assert.equal(doctor("--ja-url", "x").status, 2);
}
console.log("PASS doctor (static)");
