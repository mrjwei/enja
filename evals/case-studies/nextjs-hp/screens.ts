// Stage 5 screenshots: full-page PNGs of every page in pages.txt, in EN and JA, at both viewports,
// for each condition served on its own port. Also writes JPEGs of the JA pages for the blind rating.
// Usage: npx tsx screens.ts A=http://localhost:3001 B=http://localhost:3002 [A-repeat=http://localhost:3001 ...]
import { chromium } from "playwright";
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "screens");
const viewports = [
  { name: "1280x800", width: 1280, height: 800 },
  { name: "390x844", width: 390, height: 844 },
];
// Rating JPEGs stop at this height (CSS px) so long posts stay a reasonable size.
const RATING_MAX_HEIGHT = 3200;

const pages = readFileSync(join(here, "pages.txt"), "utf8")
  .split("\n")
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith("#"));

const targets = process.argv.slice(2).map((arg) => {
  const [name, base] = arg.split("=");
  if (!name || !base) throw new Error(`expected NAME=URL, got ${arg}`);
  return { name, base: base.replace(/\/$/, "") };
});
if (targets.length === 0) throw new Error("pass at least one NAME=URL");

export function slug(path: string): string {
  return path === "/" ? "home" : path.replace(/^\//, "").replace(/\//g, "__");
}

const freeze = `*, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important; }`;

const browser = await chromium.launch();
try {
  for (const t of targets) {
    for (const vp of viewports) {
      const ctx = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        deviceScaleFactor: 1,
        reducedMotion: "reduce",
      });
      const page = await ctx.newPage();
      for (const p of pages) {
        for (const locale of ["en", "ja"] as const) {
          const url = t.base + (locale === "ja" ? (p === "/" ? "/ja" : `/ja${p}`) : p);
          await page.goto(url, { waitUntil: "networkidle" });
          await page.addStyleTag({ content: freeze });
          await page.evaluate(() => document.fonts.ready.then(() => undefined));
          // Scroll through once so lazy images load, then return to the top.
          await page.evaluate(async () => {
            for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight) {
              window.scrollTo(0, y);
              await new Promise((r) => setTimeout(r, 50));
            }
            window.scrollTo(0, 0);
          });
          await page.waitForLoadState("networkidle");
          const dir = join(out, t.name, vp.name, locale);
          mkdirSync(dir, { recursive: true });
          const file = join(dir, `${slug(p)}.png`);
          await page.screenshot({ path: file, fullPage: true });
          if (locale === "ja") {
            const h = await page.evaluate(() => document.documentElement.scrollHeight);
            const rdir = join(out, "rating-src", t.name, vp.name);
            mkdirSync(rdir, { recursive: true });
            await page.screenshot({
              path: join(rdir, `${slug(p)}.jpg`),
              fullPage: true,
              type: "jpeg",
              quality: 78,
              clip: { x: 0, y: 0, width: vp.width, height: Math.min(h, RATING_MAX_HEIGHT) },
            });
          }
          console.log(`${t.name} ${vp.name} ${locale} ${p}`);
        }
      }
      await ctx.close();
    }
  }
} finally {
  await browser.close();
}
