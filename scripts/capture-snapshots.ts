/**
 * Regenerates tests/fixtures/snapshots/pages/<page>.<lang>.json from the HTML
 * fixtures with Playwright. Run: npm run capture:snapshots
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { collectorScript } from "../core/check/collect.js";
import { validateStyleSnapshot, type StyleSnapshot } from "../core/check/snapshot.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PAGES_DIR = path.join(ROOT, "tests", "fixtures", "pages");
const OUT_DIR = path.join(ROOT, "tests", "fixtures", "snapshots", "pages");
const LANGS = ["en", "ja"] as const;

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    for (const file of fs.readdirSync(PAGES_DIR).filter((f) => f.endsWith(".html"))) {
      const name = path.basename(file, ".html");
      for (const lang of LANGS) {
        await page.goto(`${pathToFileURL(path.join(PAGES_DIR, file)).href}?lang=${lang}`);
        const snap = (await page.evaluate(collectorScript())) as StyleSnapshot;
        snap.url = `fixture://pages/${file}?lang=${lang}`; // keep the stored file machine-independent
        const errors = validateStyleSnapshot(snap);
        if (errors.length) throw new Error(`${name}.${lang}: ${errors.join("; ")}`);
        fs.writeFileSync(path.join(OUT_DIR, `${name}.${lang}.json`), JSON.stringify(snap, null, 2) + "\n");
        console.log(`wrote ${name}.${lang}.json (${snap.elements.length} elements)`);
      }
    }
  } finally {
    await browser.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
