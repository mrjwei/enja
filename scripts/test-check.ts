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


// ---- Review fix: line-height: normal is measured so JA leading rules can fire ----
async function normalLineHeightCase() {
  const { thresholdsFromPriors } = await import("../core/check/thresholds.js");
  const { ALL_RULES } = await import("../core/check/rules/all.js");
  const { runRules } = await import("../core/check/rules/index.js");
  const fs = await import("node:fs");
  const priors = JSON.parse(fs.readFileSync("locales/en-ja-token-priors.json", "utf8"));
  const guardrails = JSON.parse(fs.readFileSync("guardrails.json", "utf8")).guardrails;
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.setContent(
      `<!doctype html><html lang="ja"><body style="margin:0"><h1 style="line-height:normal;font-size:32px">見出しテキスト</h1><p style="line-height:normal;font-size:16px">日本語の本文テキストです。</p></body></html>`,
    );
    const snap = (await page.evaluate(collectorScript())) as StyleSnapshot;
    assert.deepEqual(validateStyleSnapshot(snap), []);
    for (const e of snap.elements) {
      assert.ok(e.lineHeightRatio !== null && e.lineHeightRatio > 0.8 && e.lineHeightRatio < 2, `normal measured: ${e.selector} ${e.lineHeightRatio}`);
    }
    const found = runRules(snap, { guardrails, thresholds: thresholdsFromPriors(priors), rules: ALL_RULES });
    const ids = new Set(found.map((f) => f.ruleId));
    assert.ok(ids.has("ja-heading-leading-too-tight") || ids.has("ja-body-leading-too-tight"), `normal line-height produces leading findings: ${[...ids].join(",")}`);
    console.log(`PASS [2] line-height: normal measured (${snap.elements.map((e) => e.lineHeightRatio).join(", ")}); findings: ${[...ids].join(", ")}`);
  } finally {
    await browser.close();
  }
}
normalLineHeightCase().catch((e) => {
  console.error(e);
  process.exit(1);
});

// --- P4-5 pairing review fixes: role from ancestors, own testid, unique selectors ---
async function pairingFixes() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
    await page.setContent(`<!doctype html><html lang="ja"><body><main data-testid="page">
      <h1><span>アカウント設定</span></h1>
      <table><tr><td><span>12,800</span></td></tr></table>
      <button><span>保存</span></button>
      <header><div><ul><li>x</li><li><a href="#">ホーム</a></li></ul></div></header>
      <footer><div><ul><li>x</li><li><a href="#">フッター</a></li></ul></div></footer>
      <p id="1col">一列目</p><p id="a.b">二列目</p>
    </main></body></html>`);
    const snap = (await page.evaluate(collectorScript())) as StyleSnapshot;
    const by = (t: string) => snap.elements.find((e) => e.text === t)!;
    assert.equal(by("アカウント設定").role, "heading", "span in h1 is heading");
    assert.equal(by("12,800").role, "table-cell", "span in td is table-cell");
    assert.equal(by("保存").role, "control", "span in button is control");
    assert.equal(by("アカウント設定").testId, undefined, "testId is the element's own, not inherited");
    assert.notEqual(by("ホーム").selector, by("フッター").selector, "header/footer links get distinct selectors");
    for (const t of ["ホーム", "フッター", "一列目", "二列目"]) {
      const sel = by(t).selector;
      assert.equal((await page.$$(sel)).length, 1, `selector ${sel} must be valid and unique`);
    }
    console.log("PASS [3] collector roles, own testid, unique escaped selectors");
  } finally {
    await browser.close();
  }
}

pairingFixes().catch((e) => {
  console.error(e);
  process.exit(1);
});
