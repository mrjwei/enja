import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";
import { scopeTokensCss } from "../web/src/lib/scope-css.js";
import { exportStarter, loadBrandTokenSet } from "../cli/layer.js";
import { buildLayerZip, crc32, LAYER_ZIP_FILES, MANIFEST_FILENAME, detectTokenFormat, runPlayground, type PlaygroundData, type PlaygroundOptions, type TokenFormat } from "../core/playground/index.js";
import { importDtcgPath } from "../cli/io/importers.js";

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
// 5. The download zip: deterministic, valid (CRCs and offsets), bytes equal to the emitted files, and the manifest
// leads back to the same tokens. Read in-process so no system unzip is needed (macOS unzip also mangles UTF-8 names).
function readZip(zip: Uint8Array): Map<string, Uint8Array> {
  const dv = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  const eocd = zip.length - 22;
  assert.equal(dv.getUint32(eocd, true), 0x06054b50, "end-of-central-directory signature");
  const count = dv.getUint16(eocd + 10, true);
  let at = dv.getUint32(eocd + 16, true);
  const out = new Map<string, Uint8Array>();
  for (let i = 0; i < count; i++) {
    assert.equal(dv.getUint32(at, true), 0x02014b50, "central directory signature");
    const crc = dv.getUint32(at + 16, true);
    const size = dv.getUint32(at + 20, true);
    const nameLen = dv.getUint16(at + 28, true);
    const local = dv.getUint32(at + 42, true);
    const name = new TextDecoder().decode(zip.subarray(at + 46, at + 46 + nameLen));
    assert.equal(dv.getUint32(local, true), 0x04034b50, `${name}: local header signature`);
    const dataAt = local + 30 + dv.getUint16(local + 26, true) + dv.getUint16(local + 28, true);
    const data = zip.subarray(dataAt, dataAt + size);
    assert.equal(crc32(data), crc, `${name}: crc32`);
    assert.ok(!out.has(name), `${name}: duplicate entry`);
    out.set(name, data);
    at += 46 + nameLen;
  }
  return out;
}
const writeEntries = (entries: Map<string, Uint8Array>, dir: string) => {
  for (const [name, data] of entries) {
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    fs.writeFileSync(path.join(dir, name), data);
  }
};
{
  const opts = { surface_scope: "web-app", empirical_sector: "tech", locale_mode: "bilingual-en-ja" } as const;
  const dtcgFile = { filename: "tokens.json", text: fs.readFileSync(fx("dtcg", "tokens.json"), "utf8") };
  const modesDir = fx("dtcg", "figma-modes");
  // Mode names come from file names, so spaces and Japanese names must survive the zip.
  const renamed: Record<string, string> = { "light.json": "Light Mode.json", "dark.json": "ダーク.json" };
  const modeFiles = fs.readdirSync(modesDir).filter((f) => f.endsWith(".json")).map((f) => ({ filename: renamed[f] ?? f, text: fs.readFileSync(path.join(modesDir, f), "utf8") }));

  const read = (...p: string[]) => fs.readFileSync(fx(...p), "utf8");
  const cases5: Array<[string, Array<{ filename?: string; text: string }>]> = [
    ["single dtcg file", [dtcgFile]],
    ["figma per-mode files", modeFiles],
    ["figma per-mode files without .json", modeFiles.map((f) => ({ ...f, filename: f.filename.replace(/\.json$/, ".tokens") }))],
    ["figma per-mode files with uppercase .JSON", modeFiles.map((f) => ({ ...f, filename: f.filename.replace(/\.json$/, ".JSON") }))],
    ["pasted dtcg (no filename)", [{ text: dtcgFile.text }]],
    ["tailwind-v4", [{ filename: "theme.css", text: read("tailwind-v4", "theme.css") }]],
    ["css-vars", [{ filename: "tokens.css", text: read("css-vars", "tokens.css") }]],
    ["css-vars pasted", [{ text: read("css-vars", "tokens.css") }]],
    ["design-md", [{ filename: "DESIGN.md", text: read("design-md", "DESIGN.md") }]],
  ];
  for (const [label, inputs] of cases5) {
    const r = runPlayground({ inputs: [...inputs], ...opts }, data);
    const zip = buildLayerZip(r, opts, [...inputs]);
    assert.deepEqual(zip, buildLayerZip(r, opts, [...inputs]), `${label}: same input gives a byte-identical zip`);
    const entries = readZip(zip);
    for (const name of LAYER_ZIP_FILES) {
      assert.equal(new TextDecoder().decode(entries.get(name)), r.files.find((f) => f.filename === name)!.content, `${label}: ${name} equals the emitted file`);
    }
    const zdir = fs.mkdtempSync(path.join(os.tmpdir(), "enja-zip-"));
    try {
      writeEntries(entries, zdir);
      const manifest = yaml.load(fs.readFileSync(path.join(zdir, MANIFEST_FILENAME), "utf8")) as Record<string, unknown>;
      assert.equal(manifest.empirical_sector, "tech");
      assert.equal(manifest.surface_scope, "web-app");
      assert.equal(manifest.locale_mode, "bilingual-en-ja");
      const again = loadBrandTokenSet(manifest.brand as Parameters<typeof loadBrandTokenSet>[0], zdir);
      assert.deepEqual(again, r.tokenSet, `${label}: manifest brand re-imports to the same token set`);
      assert.deepEqual(manifest.required_guardrail_categories, categories, `${label}: manifest carries the categories the run used`);
      const cliOut = path.join(zdir, "cli-out");
      exportStarter({ manifestPath: path.join(zdir, MANIFEST_FILENAME), outDir: cliOut, rootDir: zdir });
      for (const name of LAYER_ZIP_FILES) {
        assert.equal(fs.readFileSync(path.join(cliOut, name), "utf8"), new TextDecoder().decode(entries.get(name)), `${label}: ${name} from enja layer on the unzipped manifest is byte-equal to the zip entry`);
      }
    } finally {
      fs.rmSync(zdir, { recursive: true, force: true });
    }
  }
  assert.throws(() => buildLayerZip(runPlayground({ inputs: modeFiles, ...opts }, data), opts, [modeFiles[0], { ...modeFiles[1], filename: modeFiles[0].filename.toUpperCase() }]), /same name/, "colliding mode names are refused");
  assert.throws(() => buildLayerZip(runPlayground({ inputs: modeFiles, ...opts }, data), opts, [{ ...modeFiles[0], filename: "a:b.json" }, modeFiles[1]]), /rename it/, "unsafe mode names are refused");
}
console.log(`PASS playground: browser-safe, format detection, byte-equal to enja layer on ${cases.length} fixtures`);
