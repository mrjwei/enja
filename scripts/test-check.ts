import assert from "node:assert/strict";
import { chromium } from "playwright";
import { collectorScript } from "../core/check/collect.js";
import { validateStyleSnapshot, type StyleSnapshot } from "../core/check/snapshot.js";

const PAGE = `<!doctype html><html lang="en"><head><style>
  body{font:16px/1.5 sans-serif;margin:0}
  .ja{line-height:1.7;letter-spacing:0.02em;font-feature-settings:"palt";line-break:strict;width:20em}
  .hidden{display:none}
  td{padding:4px}
</style></head><body>
  <h1 id="title">Heading</h1>
  <p>English body text</p>
  <div lang="ja"><p class="ja">日本語の本文テキストです。</p><button>送信</button></div>
  <p class="hidden">invisible</p>
  <table><tr><td>cell</td></tr></table>
  <input placeholder="Email">
</body></html>`;

async function main() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
    await page.setContent(PAGE);
    const snap = (await page.evaluate(collectorScript())) as StyleSnapshot;
    const errors = validateStyleSnapshot(snap);
    assert.deepEqual(errors, [], errors.join("; "));
    assert.equal(snap.documentLang, "en");
    const by = (t: string) => snap.elements.find((e) => e.text.startsWith(t))!;
    assert.ok(!snap.elements.some((e) => e.text === "invisible"), "hidden elements skipped");
    assert.equal(by("Heading").role, "heading");
    assert.equal(by("Heading").selector, "#title");
    assert.equal(by("English").lang, "en");
    const ja = by("日本語");
    assert.equal(ja.lang, "ja");
    assert.equal(ja.role, "body");
    assert.equal(ja.lineHeightRatio, 1.7);
    assert.equal(ja.lineBreak, "strict");
    assert.match(ja.fontFeatureSettings, /palt/);
    assert.ok(Math.abs(ja.letterSpacingPx - 0.32) < 0.01);
    assert.ok(Math.abs(ja.inlineSize.em - 20) < 0.01, `inline size em ${ja.inlineSize.em}`);
    assert.equal(by("送信").role, "control");
    assert.equal(by("cell").role, "table-cell");
    assert.equal(by("Email").role, "control");
    // validator rejects malformed data
    assert.ok(validateStyleSnapshot({ ...snap, elements: [{ ...snap.elements[0], role: "nope" }] }).length > 0);
    assert.ok(validateStyleSnapshot(null).length > 0);
    console.log(`PASS [1] collector output validates (${snap.elements.length} text elements)`);
  } finally {
    await browser.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
