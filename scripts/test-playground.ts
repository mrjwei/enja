import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";
import { scopeTokensCss } from "../web/src/lib/scope-css.js";
import { exportStarter } from "../cli/layer.js";
import { importDtcgPath } from "../cli/io/importers.js";
import { detectTokenFormat, runPlayground, type PlaygroundData, type PlaygroundOptions, type TokenFormat } from "../core/playground/index.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BRANDS = path.join(ROOT, "tests", "fixtures", "brands");
const readJson = (...p: string[]) => JSON.parse(fs.readFileSync(path.join(ROOT, ...p), "utf8"));
const data: PlaygroundData = {
  registry: readJson("data", "registry-slice.json"),
  guardrailsIndex: readJson("guardrails.json"),
  priors: readJson("locales", "en-ja-token-priors.json"),
};

// 1. core/playground stays browser-safe: no node: imports.
const dir = path.join(ROOT, "core", "playground");
for (const f of fs.readdirSync(dir)) {
  assert.doesNotMatch(fs.readFileSync(path.join(dir, f), "utf8"), /node:|require\(/, `${f} must not import node modules`);
}

// 2. Format detection.
const fx = (...p: string[]) => path.join(BRANDS, ...p);
const detect: Array<[string, string, TokenFormat]> = [
  [fx("dtcg", "tokens.json"), "tokens.json", "dtcg"],
  [fx("dtcg", "tokens.json"), "", "dtcg"],
  [fx("design-md", "DESIGN.md"), "DESIGN.md", "design-md"],
  [fx("design-md", "DESIGN.md"), "", "design-md"],
  [fx("tailwind-v4", "theme.css"), "theme.css", "tailwind-v4"],
  [fx("css-vars", "tokens.css"), "tokens.css", "css-vars"],
];
for (const [file, name, want] of detect) assert.equal(detectTokenFormat(fs.readFileSync(file, "utf8"), name || undefined), want, `${file} (${name})`);
assert.equal(detectTokenFormat("hello world"), undefined);
assert.equal(detectTokenFormat("/* migrated from @theme */ :root { --color-brand: #f00; }"), "css-vars");
assert.equal(detectTokenFormat("/* note */ @theme { --color-brand: #f00; }"), "tailwind-v4");
assert.throws(() => runPlayground({ inputs: [{ text: "hello" }], surface_scope: "web-app", empirical_sector: "tech", locale_mode: "ja" }, data), /Could not detect/);

// 3. Parity with `enja layer` on every brand fixture.
const cases: Array<{ name: string; tokens_path: string; tokens_format: TokenFormat; inputs: PlaygroundOptions["inputs"] }> = [
  { name: "css-vars", tokens_path: fx("css-vars", "tokens.css"), tokens_format: "css-vars", inputs: [] },
  { name: "design-md", tokens_path: fx("design-md", "DESIGN.md"), tokens_format: "design-md", inputs: [] },
  { name: "dtcg", tokens_path: fx("dtcg", "tokens.json"), tokens_format: "dtcg", inputs: [] },
  { name: "dtcg/figma-modes", tokens_path: fx("dtcg", "figma-modes"), tokens_format: "dtcg", inputs: [] },
  { name: "tailwind-v4", tokens_path: fx("tailwind-v4", "theme.css"), tokens_format: "tailwind-v4", inputs: [] },
];
for (const c of cases) {
  const stat = fs.statSync(c.tokens_path);
  c.inputs = (stat.isDirectory() ? fs.readdirSync(c.tokens_path).map((n) => path.join(c.tokens_path, n)) : [c.tokens_path]).map((f) => ({
    filename: path.basename(f),
    text: fs.readFileSync(f, "utf8"),
  }));
}
const categories = [...new Set(data.guardrailsIndex.guardrails.map((g) => g.category))].sort();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "enja-playground-"));
try {
  // 3b. Figma mode order and duplicate names.
  {
    const dtcg = (hex: string) => JSON.stringify({ color: { brand: { $type: "color", $value: hex } } });
    const modeDir = path.join(tmp, "modes");
    fs.mkdirSync(modeDir);
    const modeInputs = [
      { filename: "dark.json", text: dtcg("#111111") },
      { filename: "dark-hc.json", text: dtcg("#000000") },
      { filename: "light.json", text: dtcg("#ffffff") },
    ];
    for (const i of modeInputs) fs.writeFileSync(path.join(modeDir, i.filename), i.text);
    const viaCli = importDtcgPath(modeDir);
    const viaPlayground = runPlayground({ inputs: modeInputs, surface_scope: "web-app", empirical_sector: "tech", locale_mode: "ja" }, data).tokenSet;
    assert.deepEqual(viaPlayground, viaCli, "playground mode order matches the CLI (dark-hc.json sorts before dark.json)");
    const base = { surface_scope: "web-app", empirical_sector: "tech", locale_mode: "ja" } as const;
    assert.throws(() => runPlayground({ ...base, inputs: [{ filename: "light.json", text: dtcg("#fff") }, { filename: "Light.json", text: dtcg("#eee") }] }, data), /same name/);
    assert.throws(() => runPlayground({ ...base, inputs: [{ filename: "light.json", text: dtcg("#fff") }, { filename: "light.tokens", text: dtcg("#eee") }] }, data), /same name/);
  }
  for (const c of cases) {
    for (const [locale_mode, surface_scope, empirical_sector] of [
      ["bilingual-en-ja", "web-app", "tech"],
      ["ja", "marketing", "finance"],
    ] as const) {
      const manifestPath = path.join(tmp, "project-guardrails.yaml");
      fs.writeFileSync(
        manifestPath,
        yaml.dump({
          project_name: "Playground",
          locale_mode,
          surface_scope,
          empirical_sector,
          required_guardrail_categories: categories,
          brand: { tokens_path: c.tokens_path, tokens_format: c.tokens_format },
        }),
      );
      const outDir = path.join(tmp, "out");
      fs.rmSync(outDir, { recursive: true, force: true });
      exportStarter({ manifestPath, outDir, rootDir: tmp });

      const result = runPlayground({ inputs: c.inputs, surface_scope, empirical_sector, locale_mode }, data);
      const written = fs.readdirSync(outDir).sort();
      assert.deepEqual(result.files.map((f) => f.filename).sort(), written, `${c.name}: same file set`);
      for (const f of result.files) {
        assert.equal(f.content, fs.readFileSync(path.join(outDir, f.filename), "utf8"), `${c.name} ${locale_mode}: ${f.filename} is byte-equal to enja layer`);
      }
      assert.ok(result.tokenSet.tokens.length > 0, `${c.name}: tokenSet populated`);
      assert.ok(result.overrides.length >= 5, `${c.name}: overrides from the LocaleLayer`);
      for (const o of result.overrides) assert.ok(o.path && o.class && o.evidence && "base_value" in o && "target_value" in o);
    }
  }
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
// 4. The specimen re-scopes the emitted tokens.css: nothing outside the scope, Before drops the JA layer.
{
  const r = runPlayground({ inputs: [{ filename: "tokens.json", text: fs.readFileSync(fx("dtcg", "tokens.json"), "utf8") }], surface_scope: "web-app", empirical_sector: "tech", locale_mode: "bilingual-en-ja" }, data);
  const css = r.files.find((f) => f.filename === "tokens.css")!.content;
  const after = scopeTokensCss(css, ".s", true);
  const before = scopeTokensCss(css, ".s", false);
  assert.match(after, /\.s :lang\(ja\) :is\(h1, h2, h3, h4\)/, ":is() rules survive scoping");
  assert.doesNotMatch(before, /:lang\(ja\)/, "Before has no JA layer");
  // The real emitter writes two bare :lang(ja) rules; the last value of each JA override must win in After.
  const lastValue = (out: string, prop: string) => [...out.matchAll(new RegExp(`${prop}:\\s*([^;]+);`, "g"))].pop()?.[1];
  assert.equal(lastValue(after, "--font-size-heading"), "28px", "After keeps the JA heading size");
  assert.equal(lastValue(after, "line-break"), "strict", "After keeps the JA utility rules");
  assert.match(before, /--font-size-heading: 32px/);
  for (const out of [after, before]) {
    // Every rule header is the line that ends with "{"; declarations never do.
    for (const line of out.split("\n").filter((l) => l.endsWith("{"))) assert.ok(line.startsWith(".s"), `unscoped selector: ${line}`);
  }
}
{
  const css = [
    ":root{--x:1;--y:var(--x);--bad:url(https://e.example/p.png);color:red}",
    "} :lang(ja){--x:2}",
    ":root, .leak{--z:1}",
    "@media (min-width:1px){:root{--m:1}}",
    ":lang(ja) :is(em, i){font-style:normal}",
  ].join("\n");
  const after = scopeTokensCss(css, ".s", true);
  assert.doesNotMatch(after, /leak|--m:|url\(|color:red/, "unsafe or unscoped content is dropped");
  assert.match(after, /\.s :lang\(ja\) \{\n--x:1;\n--y:var\(--x\);\n\}\n\.s :lang\(ja\) \{\n--x:2;/, "JA element replays base declarations first so aliases re-resolve");
  assert.match(scopeTokensCss(':root{--f:"a}b";--g:1}', ".s", true), /--g:1/, "a quoted brace does not desync the scanner");
  assert.match(after, /\.s :lang\(ja\) :is\(em, i\)/);
  assert.doesNotMatch(scopeTokensCss(css, ".s", false), /:lang/);
}
console.log(`PASS playground: browser-safe, format detection, byte-equal to enja layer on ${cases.length} fixtures`);
