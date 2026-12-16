// Blind rating of Japanese pages, one round per pair A1 vs AE1, A2 vs AE2, A3 vs AE3.
//   npx tsx rating.ts build            -> screens/rating/ (give this folder to raters) and screens/rating-key.json (keep back)
//   npx tsx rating.ts reveal <json...> -> results/RATINGS.md and results/ratings.json, from the files raters download
// Images come from screens.ts (screens/rating-src/<condition>/<viewport>/<page>.jpg).
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { unslug } from "./page-names.js";
import { BUILD_TIME_ROUNDS, keyRounds, RERUN_ROUNDS, type KeyItem, type RatingKey } from "./rating-key.js";

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "screens", "rating-src");
const outDir = join(here, "screens", "rating");
const keyFile = join(here, "screens", "rating-key.json");
// The pairs from the rerun protocol: each A*i* against the AE*i* tuned from its commit. build stores them in the key;
// reveal reads them back from the key, so a kit built earlier (the pilot's A/B, A2/B2) is still scored with its own pairs.
// `build --build-time` rates AE*i* against B*i* instead (#200).
const rounds = process.argv.includes("--build-time") ? BUILD_TIME_ROUNDS : RERUN_ROUNDS;
const viewports = ["1280x800", "390x844"];
const SEED = 20261216;

type Rating = { id: string; choice: "left" | "right" | "same"; note?: string };
type RaterFile = { rater: string; ratings: Rating[] };

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function build() {
  const rand = rng(SEED);
  const items: KeyItem[] = [];
  for (const r of rounds) {
    for (const vp of viewports) {
      for (const f of readdirSync(join(src, r.a, vp)).filter((x) => x.endsWith(".jpg")).sort()) {
        if (!existsSync(join(src, r.b, vp, f))) throw new Error(`missing ${r.b}/${vp}/${f}`);
        const swap = rand() < 0.5;
        items.push({ id: "", round: r.round, page: f.replace(/\.jpg$/, ""), viewport: vp, left: swap ? r.b : r.a, right: swap ? r.a : r.b });
      }
    }
  }
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  items.forEach((it, i) => (it.id = `p${String(i + 1).padStart(2, "0")}`));

  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(join(outDir, "img"), { recursive: true });
  for (const it of items) {
    copyFileSync(join(src, it.left, it.viewport, `${it.page}.jpg`), join(outDir, "img", `${it.id}-L.jpg`));
    copyFileSync(join(src, it.right, it.viewport, `${it.page}.jpg`), join(outDir, "img", `${it.id}-R.jpg`));
  }
  writeFileSync(keyFile, JSON.stringify({ seed: SEED, rounds, items }, null, 2) + "\n");
  // The page sees only ids, viewport widths and the Japanese URL path; nothing names a condition.
  const pairs = items.map((it) => ({ id: it.id, width: it.viewport.split("x")[0], path: `/ja${unslug(it.page)}`.replace(/\/$/, "") }));
  // Saved answers belong to this kit only: a rebuilt or different kit opened in the same browser starts fresh.
  const storageKey = `enja-rating-${SEED}-${createHash("sha256").update(JSON.stringify(items)).digest("hex").slice(0, 12)}`;
  writeFileSync(join(outDir, "index.html"), page(pairs, storageKey));
  console.log(`${items.length} pairs -> ${outDir}\nkey -> ${keyFile} (do not give this to raters)`);
}

function page(pairs: { id: string; width: string; path: string }[], storageKey: string) {
  return `<!DOCTYPE html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>日本語ページの比較 / Japanese page comparison</title>
<style>
  body { margin: 0; font: 15px/1.7 system-ui, "Hiragino Sans", "Noto Sans JP", sans-serif; color: #1f1f1d; background: #f2f1ed; }
  header, .bar { padding: 16px 24px; background: #fbfaf7; border-bottom: 1px solid #d4d3cd; }
  header p { margin: 4px 0; max-width: 60em; }
  .bar { position: sticky; top: 0; display: flex; gap: 12px; align-items: center; flex-wrap: wrap; z-index: 2; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; padding: 16px 24px; }
  .col { background: #fff; border: 1px solid #d4d3cd; overflow: auto; max-height: 75vh; }
  .col h3 { position: sticky; top: 0; margin: 0; padding: 6px 10px; background: #1f1f1d; color: #fbfaf7; font-size: 14px; }
  .col img { display: block; margin: 0 auto; max-width: 100%; }
  .narrow img { max-width: 390px; }
  button { font: inherit; padding: 8px 14px; border: 1px solid #1f1f1d; background: #fbfaf7; cursor: pointer; }
  button.on { background: #1f1f1d; color: #fbfaf7; }
  textarea { width: 100%; box-sizing: border-box; font: inherit; }
  .choices { padding: 0 24px 24px; display: flex; gap: 12px; flex-wrap: wrap; align-items: center; }
  .note { padding: 0 24px 24px; }
  input { font: inherit; padding: 6px; }
</style></head><body>
<header>
  <h1 style="font-size:20px;margin:0 0 8px">日本語ページの比較 / Japanese page comparison</h1>
  <p>同じサイトの日本語ページを2つずつ並べています。日本語の読みやすさと組版（行間、字間、改行位置、文字の太さ、書体）を見て、良いと思う方を選んでください。英語部分やデザインの好みではなく、日本語として自然に読めるかで判断してください。</p>
  <p>Each pair shows the same Japanese page built two ways. Pick the one whose Japanese reads better and is typeset more naturally (line spacing, letter spacing, line breaks, weights, typeface). Judge the Japanese text, not the overall visual style.</p>
  <p>回答はこのブラウザに自動保存されます。最後に「結果をダウンロード」を押して、ファイルを返送してください。/ Answers save in this browser. When done, press “Download results” and send the file back.</p>
</header>
<div class="bar">
  <label>お名前 / Name <input id="rater" placeholder="例: rater-1"></label>
  <span id="pos"></span>
  <button id="prev">← 前へ</button><button id="next">次へ →</button>
  <button id="dl">結果をダウンロード / Download results</button>
  <span id="done"></span>
</div>
<div id="pair"></div>
<script>
const PAIRS = ${JSON.stringify(pairs)};
const KEY = ${JSON.stringify(storageKey)};
const IDS = new Set(PAIRS.map((p) => p.id));
let state;
try { state = JSON.parse(localStorage.getItem(KEY) || "null"); } catch { state = null; }
if (!state || typeof state !== "object" || typeof state.ratings !== "object" || !state.ratings) state = { rater: "", ratings: {}, i: 0 };
for (const id of Object.keys(state.ratings)) if (!IDS.has(id)) delete state.ratings[id];
state.rater = typeof state.rater === "string" ? state.rater : "";
state.i = Math.min(Math.max(0, Number.isInteger(state.i) ? state.i : 0), PAIRS.length - 1);
const $ = (id) => document.getElementById(id);
$("rater").value = state.rater;
$("rater").oninput = (e) => { state.rater = e.target.value; save(); };
function save() { localStorage.setItem(KEY, JSON.stringify(state)); }
function render() {
  const p = PAIRS[state.i], r = state.ratings[p.id] || {};
  $("pos").textContent = (state.i + 1) + " / " + PAIRS.length + "  ·  " + p.path + "  ·  幅 " + p.width + "px";
  $("done").textContent = "回答済み " + Object.keys(state.ratings).filter(k => state.ratings[k].choice).length + " / " + PAIRS.length;
  const narrow = p.width === "390" ? " narrow" : "";
  $("pair").innerHTML =
    '<div class="grid"><div class="col' + narrow + '"><h3>左 / Left</h3><img src="img/' + p.id + '-L.jpg" alt="左のページ"></div>' +
    '<div class="col' + narrow + '"><h3>右 / Right</h3><img src="img/' + p.id + '-R.jpg" alt="右のページ"></div></div>' +
    '<div class="choices">' +
    ['left:左の方が良い / Left is better','same:差がない / No difference','right:右の方が良い / Right is better']
      .map(s => { const [v, t] = s.split(":"); return '<button data-v="' + v + '" class="' + (r.choice === v ? "on" : "") + '">' + t + '</button>'; }).join("") +
    '</div><div class="note"><textarea rows="2" placeholder="気づいた点（任意）/ Notes (optional)">' + (r.note || "").replace(/</g, "&lt;") + '</textarea></div>';
  document.querySelectorAll(".choices button").forEach(b => b.onclick = () => {
    state.ratings[p.id] = Object.assign(state.ratings[p.id] || {}, { choice: b.dataset.v }); save();
    if (state.i < PAIRS.length - 1) state.i++; save(); render(); window.scrollTo(0, 0);
  });
  document.querySelector(".note textarea").oninput = (e) => { state.ratings[p.id] = Object.assign(state.ratings[p.id] || {}, { note: e.target.value }); save(); };
}
$("prev").onclick = () => { if (state.i > 0) { state.i--; save(); render(); } };
$("next").onclick = () => { if (state.i < PAIRS.length - 1) { state.i++; save(); render(); } };
$("dl").onclick = () => {
  const ratings = PAIRS.filter(p => state.ratings[p.id] && state.ratings[p.id].choice).map(p => Object.assign({ id: p.id }, state.ratings[p.id]));
  const blob = new Blob([JSON.stringify({ rater: state.rater || "anonymous", ratings }, null, 2)], { type: "application/json" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
  a.download = "ratings-" + (state.rater || "anonymous").replace(/[^\\w-]+/g, "_") + ".json"; a.click();
};
render();
</script></body></html>
`;
}

function reveal(files: string[]) {
  if (!existsSync(keyFile)) throw new Error("no key; run build first");
  const key: RatingKey = JSON.parse(readFileSync(keyFile, "utf8"));
  const rounds = keyRounds(key);
  const byId = new Map(key.items.map((k) => [k.id, k]));
  if (!files.length) throw new Error("usage: rating.ts reveal <ratings.json...>");
  const paths = files.map((f) => resolve(f));
  const dup = paths.find((p, i) => paths.indexOf(p) !== i);
  if (dup) throw new Error(`${dup} is given twice`);
  const parsed: RaterFile[] = paths.map((f) => JSON.parse(readFileSync(f, "utf8")));
  // Raters are told apart by file, not by name: a blank name downloads as "anonymous", so names can repeat.
  const counts = new Map<string, number>();
  for (const rf of parsed) counts.set(rf.rater, (counts.get(rf.rater) ?? 0) + 1);
  const raters = parsed.map((rf, i) => ({ ...rf, rater: counts.get(rf.rater)! > 1 ? `${rf.rater} (${basename(paths[i])})` : rf.rater }));
  const rows = raters.flatMap((rf) => {
    const seen = new Set<string>();
    return rf.ratings.map((r) => {
      const k = byId.get(r.id);
      if (!k) throw new Error(`unknown pair ${r.id} in ${rf.rater}`);
      if (seen.has(r.id)) throw new Error(`pair ${r.id} rated twice by ${rf.rater}`);
      seen.add(r.id);
      if (r.choice !== "left" && r.choice !== "right" && r.choice !== "same") throw new Error(`bad choice ${String(r.choice)} for ${r.id} by ${rf.rater}`);
      const preferred = r.choice === "same" ? "same" : r.choice === "left" ? k.left : k.right;
      return { rater: rf.rater, ...k, choice: r.choice, preferred, note: r.note ?? "" };
    });
  });
  writeFileSync(join(here, "results", "ratings.json"), JSON.stringify({ key: key.items, rows }, null, 2) + "\n");

  const md = ["## Blind rating of Japanese pages", "", `${raters.length} rater(s): ${raters.map((r) => r.rater).join(", ")}. Threshold (criterion 3): ${rounds.map((r) => r.b).join("/")} preferred over ${rounds.map((r) => r.a).join("/")} in at least 60% of JA pairs.`, ""];
  for (const r of rounds) {
    const rr = rows.filter((x) => x.round === r.round);
    const n = rr.length;
    const nb = rr.filter((x) => x.preferred === r.b).length;
    const na = rr.filter((x) => x.preferred === r.a).length;
    const ns = rr.filter((x) => x.preferred === "same").length;
    const pct = (x: number) => (n ? ((x / n) * 100).toFixed(0) : "0");
    md.push(`### ${r.a} vs ${r.b}`, "");
    md.push(`${n} ratings: ${r.b} preferred ${nb} (${pct(nb)}%), ${r.a} preferred ${na} (${pct(na)}%), no difference ${ns} (${pct(ns)}%). Criterion 3 ${n && nb / n >= 0.6 ? "met" : "not met"}.`, "");
    md.push(`| Rater | ${r.b} | ${r.a} | No difference |`, "|---|---|---|---|");
    for (const rf of raters) {
      const x = rr.filter((y) => y.rater === rf.rater);
      md.push(`| ${rf.rater} | ${x.filter((y) => y.preferred === r.b).length} | ${x.filter((y) => y.preferred === r.a).length} | ${x.filter((y) => y.preferred === "same").length} |`);
    }
    md.push("");
    md.push(`| Page | Viewport | ${raters.map((x) => x.rater).join(" | ")} |`, `|---|---|${raters.map(() => "---|").join("")}`);
    const keys = key.items.filter((k) => k.round === r.round).sort((a, b) => (a.page + a.viewport).localeCompare(b.page + b.viewport));
    for (const k of keys) {
      md.push(`| \`${k.page}\` | ${k.viewport} | ${raters.map((rf) => rr.find((y) => y.rater === rf.rater && y.id === k.id)?.preferred ?? "–").join(" | ")} |`);
    }
    md.push("");
  }
  const aeRows = rows.filter((x) => rounds.some((r) => r.round === x.round));
  const aePref = aeRows.filter((x) => rounds.some((r) => r.round === x.round && x.preferred === r.b)).length;
  md.push(`### Overall`, "", `${rounds.map((r) => r.b).join("/")} preferred in ${aePref} of ${aeRows.length} ratings (${aeRows.length ? ((aePref / aeRows.length) * 100).toFixed(0) : "0"}%). Criterion 3 ${aeRows.length && aePref / aeRows.length >= 0.6 ? "met" : "not met"} overall.`, "");
  const notes = rows.filter((x) => x.note.trim());
  if (notes.length) {
    md.push("### Rater notes", "");
    for (const x of notes) md.push(`- ${x.rater}, \`${x.page}\` ${x.viewport} (${x.left} left, ${x.right} right): ${x.note.trim()}`);
    md.push("");
  }
  writeFileSync(join(here, "results", "RATINGS.md"), md.join("\n"));
  console.log(md.join("\n"));
}

const [cmd, ...rest] = process.argv.slice(2);
if (cmd === "build") build();
else if (cmd === "reveal") reveal(rest);
else throw new Error("usage: rating.ts build | reveal <ratings.json...>");
