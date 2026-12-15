// Stage 5: compare English screenshots between two conditions (default pairs: A/A-repeat, the screenshot noise
// floor; A/A2, two agent builds without enja, the agent-to-agent baseline; A/B and A2/B2). Reads screens/<cond>/<viewport>/en/*.png from screens.ts, writes diff images to
// screens/diff/ and a JSON + Markdown summary to results/.
// Usage: npx tsx compare-en.ts [X:Y ...]
import { chromium } from "playwright";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const screens = join(here, "screens");
const args = process.argv.slice(2);
// --locale ja compares the Japanese screenshots instead (writes JA-SCREENS.md / ja-screens.json).
const locale = args.includes("--locale") ? args[args.indexOf("--locale") + 1] : "en";
const posArgs = args.filter((a, i) => a !== "--locale" && args[i - 1] !== "--locale");
const pairs = (posArgs.length ? posArgs : ["A:A-repeat", "A:A2", "A:B", "A2:B2", "B2-layer:B2-layer-repeat", "B2-layer:B2-nolayer"]).map((s) => {
  const [x, y] = s.split(":");
  return { x, y };
});
const viewports = ["1280x800", "390x844"];
// A channel difference at or below this is treated as equal (antialiasing noise).
const CHANNEL_TOLERANCE = 16;

type Row = {
  pair: string;
  viewport: string;
  page: string;
  heightX: number;
  heightY: number;
  diffPixels: number;
  diffPct: number;
};

const browser = await chromium.launch();
const page = await browser.newPage();
// tsx compiles with keepNames, which wraps functions in __name(); define it in the page too.
await page.evaluate("globalThis.__name = (f) => f");
const rows: Row[] = [];
try {
  for (const { x, y } of pairs) {
    for (const vp of viewports) {
      const dirX = join(screens, x, vp, locale);
      const dirY = join(screens, y, vp, locale);
      if (!existsSync(dirX) || !existsSync(dirY)) throw new Error(`missing screenshots for ${x} or ${y} at ${vp}`);
      const pngs = (d: string) => readdirSync(d).filter((f) => f.endsWith(".png"));
      const filesX = new Set(pngs(dirX));
      const filesY = new Set(pngs(dirY));
      const onlyOne = [...filesX].filter((f) => !filesY.has(f)).map((f) => `${x}/${vp}/${locale}/${f}`)
        .concat([...filesY].filter((f) => !filesX.has(f)).map((f) => `${y}/${vp}/${locale}/${f}`));
      if (onlyOne.length) throw new Error(`screenshots with no counterpart: ${onlyOne.join(", ")}`);
      for (const file of [...filesX].sort()) {
        const a = readFileSync(join(dirX, file)).toString("base64");
        const b = readFileSync(join(dirY, file)).toString("base64");
        const res = await page.evaluate(
          async ({ a, b, tol }) => {
            const load = (src: string) =>
              new Promise<HTMLImageElement>((ok, fail) => {
                const img = new Image();
                img.onload = () => ok(img);
                img.onerror = fail;
                img.src = `data:image/png;base64,${src}`;
              });
            const [ia, ib] = await Promise.all([load(a), load(b)]);
            const w = Math.max(ia.width, ib.width);
            const h = Math.max(ia.height, ib.height);
            const draw = (img: HTMLImageElement) => {
              const c = document.createElement("canvas");
              c.width = w;
              c.height = h;
              const g = c.getContext("2d")!;
              g.fillStyle = "#ff00ff"; // area outside the shorter page always counts as different
              g.fillRect(0, 0, w, h);
              g.drawImage(img, 0, 0);
              return g.getImageData(0, 0, w, h);
            };
            const da = draw(ia);
            const db = draw(ib);
            const out = document.createElement("canvas");
            out.width = w;
            out.height = h;
            const og = out.getContext("2d")!;
            const od = og.createImageData(w, h);
            let diff = 0;
            for (let i = 0; i < da.data.length; i += 4) {
              const d =
                Math.abs(da.data[i] - db.data[i]) > tol ||
                Math.abs(da.data[i + 1] - db.data[i + 1]) > tol ||
                Math.abs(da.data[i + 2] - db.data[i + 2]) > tol;
              if (d) {
                diff++;
                od.data[i] = 220;
                od.data[i + 1] = 0;
                od.data[i + 2] = 0;
                od.data[i + 3] = 255;
              } else {
                const grey = Math.round((da.data[i] + da.data[i + 1] + da.data[i + 2]) / 3);
                od.data[i] = od.data[i + 1] = od.data[i + 2] = 255 - Math.round((255 - grey) * 0.25);
                od.data[i + 3] = 255;
              }
            }
            og.putImageData(od, 0, 0);
            return { ha: ia.height, hb: ib.height, diff, total: w * h, png: out.toDataURL("image/png").split(",")[1] };
          },
          { a, b, tol: CHANNEL_TOLERANCE },
        );
        const pairName = `${x} vs ${y}`;
        if (res.diff > 0) {
          const dd = join(screens, "diff", locale === "en" ? "" : locale, `${x}-vs-${y}`, vp);
          mkdirSync(dd, { recursive: true });
          writeFileSync(join(dd, file), Buffer.from(res.png, "base64"));
        }
        rows.push({
          pair: pairName,
          viewport: vp,
          page: file.replace(/\.png$/, ""),
          heightX: res.ha,
          heightY: res.hb,
          diffPixels: res.diff,
          diffPct: Math.round((res.diff / res.total) * 10000) / 100,
        });
        console.log(`${pairName} ${vp} ${file}: ${((res.diff / res.total) * 100).toFixed(2)}%`);
      }
    }
  }
} finally {
  await browser.close();
}

writeFileSync(join(here, "results", `${locale}-screens.json`), JSON.stringify({ channelTolerance: CHANNEL_TOLERANCE, rows }, null, 2) + "\n");

const md: string[] = [
  `## ${locale === "en" ? "English" : "Japanese"} screenshots compared`,
  "",
  `Full-page screenshots, pixel by pixel; a channel difference of ${CHANNEL_TOLERANCE}/255 or less counts as equal. Area below the shorter page counts as different.`,
  "",
];
for (const { x, y } of pairs) {
  const pr = rows.filter((r) => r.pair === `${x} vs ${y}`);
  const same = pr.filter((r) => r.diffPixels === 0).length;
  md.push(`### ${x} vs ${y}: ${same} of ${pr.length} identical`, "");
  md.push(`| Page | Viewport | Height ${x} | Height ${y} | Pixels different | Share different |`, "|---|---|---|---|---|---|");
  // A few differing pixels must not read as 0%.
  const share = (r: Row) => (r.diffPixels > 0 && r.diffPct < 0.01 ? "<0.01%" : `${r.diffPct}%`);
  for (const r of pr) md.push(`| \`${r.page}\` | ${r.viewport} | ${r.heightX} | ${r.heightY} | ${r.diffPixels} | ${share(r)} |`);
  md.push("");
}
writeFileSync(join(here, "results", `${locale.toUpperCase()}-SCREENS.md`), md.join("\n"));
