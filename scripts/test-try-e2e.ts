/**
 * Browser round-trip for /try against the built static export (web/out): upload the DTCG fixtures, click
 * Generate and Download, unzip the download, and compare every layer file with what `enja layer` writes.
 * Run `npm --prefix web run build` first.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";
import { chromium } from "playwright";
import { exportStarter } from "../cli/layer.js";
import { LAYER_ZIP_FILES, MANIFEST_FILENAME } from "../core/playground/index.js";
import { readZip } from "./lib/read-zip.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "web", "out");
const DTCG = path.join(ROOT, "tests", "fixtures", "brands", "dtcg");
assert.ok(fs.existsSync(path.join(OUT, "try", "index.html")), "web/out/try/index.html is missing; build the web gallery first");

const TYPES: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".txt": "text/plain", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent((req.url ?? "/").split("?")[0]);
  if (p.endsWith("/")) p += "index.html";
  const file = path.join(OUT, p);
  if (!file.startsWith(OUT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404).end("not found");
    return;
  }
  res.writeHead(200, { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream" }).end(fs.readFileSync(file));
});
await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${(server.address() as { port: number }).port}`;

/** What `enja layer` writes for these token files, with the playground's defaults (web-app, tech, bilingual). */
function goldenLayer(tokensPath: string, categories: string[]): Map<string, string> {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "enja-e2e-golden-"));
  try {
    const manifestPath = path.join(tmp, "project-guardrails.yaml");
    fs.writeFileSync(
      manifestPath,
      yaml.dump({
        project_name: "Playground",
        locale_mode: "bilingual-en-ja",
        surface_scope: "web-app",
        empirical_sector: "tech",
        required_guardrail_categories: categories,
        brand: { tokens_path: tokensPath, tokens_format: "dtcg" },
      }),
    );
    const outDir = path.join(tmp, "out");
    exportStarter({ manifestPath, outDir, rootDir: tmp });
    return new Map(fs.readdirSync(outDir).map((n) => [n, fs.readFileSync(path.join(outDir, n), "utf8")]));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

const guardrails = JSON.parse(fs.readFileSync(path.join(ROOT, "guardrails.json"), "utf8")) as { guardrails: Array<{ category: string }> };
const categories = [...new Set(guardrails.guardrails.map((g) => g.category))].sort();

const cases = [
  { name: "single DTCG file", tokens: path.join(DTCG, "tokens.json"), files: [path.join(DTCG, "tokens.json")] },
  { name: "Figma per-mode files", tokens: path.join(DTCG, "figma-modes"), files: fs.readdirSync(path.join(DTCG, "figma-modes")).map((n) => path.join(DTCG, "figma-modes", n)) },
];

const browser = await chromium.launch();
try {
  for (const c of cases) {
    const page = await browser.newPage({ acceptDownloads: true });
    await page.goto(`${base}/try/`);
    await page.setInputFiles('input[type="file"]', c.files);
    await page.getByRole("button", { name: "Generate layer" }).click();
    const downloadButton = page.getByRole("button", { name: /Download layer/ });
    await downloadButton.waitFor();
    const [download] = await Promise.all([page.waitForEvent("download"), downloadButton.click()]);
    const zipPath = await download.path();
    assert.ok(zipPath, `${c.name}: download has a file`);
    const entries = readZip(new Uint8Array(fs.readFileSync(zipPath)));
    const golden = goldenLayer(c.tokens, categories);

    for (const name of LAYER_ZIP_FILES) {
      assert.ok(golden.has(name), `${c.name}: enja layer writes ${name}`);
      assert.equal(new TextDecoder().decode(entries.get(name)), golden.get(name), `${c.name}: ${name} in the download equals enja layer`);
    }
    assert.ok(entries.has(MANIFEST_FILENAME), `${c.name}: manifest is in the zip`);
    await page.close();
    console.log(`ok  ${c.name}`);
  }
} finally {
  await browser.close();
  server.close();
}
console.log(`PASS try-e2e: ${cases.length} uploads round-trip to a download equal to enja layer`);
