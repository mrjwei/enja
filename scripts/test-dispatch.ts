/** Regression tests for core/check/dispatch.ts and the CLI wiring around it. Needs Chromium. */
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { dispatchRules, extractText, glossaryHits } from "../core/check/dispatch.js";
import { collectorScript } from "../core/check/collect.js";
import { renderHtmlReport } from "../core/check/report-html.js";
import { thresholdsFromPriors } from "../core/check/thresholds.js";
import { loadPack } from "../cli/io/rules.js";
import type { PackRule } from "../core/rules/load.js";
import { runCheck } from "../cli/check.js";
import type { StyleSnapshot } from "../core/check/snapshot.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const thresholds = thresholdsFromPriors(JSON.parse(fs.readFileSync(path.join(ROOT, "locales", "en-ja-token-priors.json"), "utf8")));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "enja-dispatch-"));

const packRule = (pack: string, id: string) => loadPack(pack).rules.find((r) => r.id === id)!;
const custom = (id: string, kind: PackRule["check"]["kind"], params: Record<string, unknown>): PackRule => ({
  id, title: id, title_ja: id, severity: "must", locales: ["both"], surface_scope: "both", check: { kind, params }, sources: [{ title: "t", type: "community-spec" }],
});

const browser = await chromium.launch();
try {
  const page = await (await browser.newContext()).newPage();
  const run = async (html: string, rules: PackRule[], locale: "en" | "ja" = "ja") => {
    await page.setContent(html);
    const snapshot = (await page.evaluate(collectorScript())) as StyleSnapshot;
    return dispatchRules(rules, { page, locale, snapshot, thresholds });
  };
  const ids = (r: { findings: Array<{ ruleId: string }> }) => r.findings.map((f) => f.ruleId);

  // [1] IME Enter: both guard styles pass, an unguarded keydown submit fails.
  const form = (guard: string) => `<html lang="ja"><body><form id="f"><input type="text" name="memo"></form><script>(() => {
    const f = document.getElementById("f");
    f.addEventListener("keydown", (e) => { if (e.key === "Enter") { ${guard} e.preventDefault(); f.requestSubmit(); } });
    f.addEventListener("submit", (e) => e.preventDefault());
  })();</script></body></html>`;
  const ime = packRule("ja-forms", "ja-form-ime-enter-no-submit");
  assert.deepEqual(ids(await run(form("if (e.isComposing) return;"), [ime])), [], "isComposing guard passes");
  assert.deepEqual(ids(await run(form("if (e.keyCode === 229) return;"), [ime])), [], "keyCode 229 guard passes");
  const un = await run(form(""), [ime]); assert.deepEqual(ids(un), ["ja-form-ime-enter-no-submit"], "unguarded Enter fails " + JSON.stringify(un.manual));

  // [2] normalize skips hidden / readonly / disabled inputs instead of throwing.
  const phone = packRule("ja-forms", "ja-form-phone-normalizes-fullwidth");
  const bank = packRule("ja-forms", "ja-form-bank-normalizes-fullwidth");
  const norm = `<html lang="ja"><body><form>
    <input type="hidden" name="phone_token"><input type="tel" name="phone_ro" readonly><input type="tel" name="phone_off" disabled>
    <input type="hidden" name="account_id"><input type="text" name="bank_account" id="b">
  </form><script>document.getElementById("b").addEventListener("blur", (e) => { e.target.value = e.target.value.normalize("NFKC"); });</script></body></html>`;
  assert.deepEqual(ids(await run(norm, [phone, bank])), [], "inert inputs are skipped, the real one normalises");

  // [4] invalid page patterns and rule regexes become findings, not crashes.
  const postal = packRule("ja-forms", "ja-form-postal-pattern");
  const badPattern = await run(`<html lang="ja"><body><input name="postal_code" pattern="\\d{3}\\-?\\d{4}"></body></html>`, [postal]);
  assert.ok(ids(badPattern).includes(postal.id) && /invalid pattern/.test(badPattern.findings[0].message), "invalid pattern is reported");
  // [11] no pattern attribute means nothing to test
  assert.deepEqual(ids(await run(`<html lang="ja"><body><input name="postal_code"></body></html>`, [postal])), [], "missing pattern is not a failure");
  const badRe = await run(`<html lang="ja"><body><p>x</p></body></html>`, [custom("c1", "dom", { selector: "p", text_matches: "(" }), custom("c2", "text", { pattern: "[" })]);
  assert.equal(badRe.findings.length, 2, "invalid rule regex is a finding");

  // [5] interaction rules run last and the page is reloaded; a navigating click does not poison later rules.
  const file = path.join(tmp, "nav.html");
  fs.writeFileSync(file, `<!doctype html><html lang="ja"><body><main><h1>見出し</h1><button id="go" onclick="location.href='?moved=1'">進む</button></main></body></html>`);
  const url = pathToFileURL(file).href;
  await page.goto(url);
  const snap = (await page.evaluate(collectorScript())) as StyleSnapshot;
  const click = custom("i-click", "interaction", { selector: "#go", action: "click", expect_selector: "#never" });
  const dom = custom("d-h1", "dom", { selector: "h1", forbidden: true });
  const ax = custom("a-main", "axe", { rules: ["landmark-one-main"] });
  const nav = await dispatchRules([click, dom, ax], { page, locale: "ja", snapshot: snap, thresholds, reload: async () => void (await page.goto(url)) });
  assert.deepEqual(ids(nav).sort(), ["d-h1", "i-click"], "all rules report despite navigation");
  assert.equal(page.url(), url, "page is restored after the interaction phase");

  // [9] a missing textlint rule package falls back to needs-review.
  const tl = await run(`<html lang="ja"><body><p>これはテストです。</p></body></html>`, [custom("tl", "text", { engine: "textlint", textlint_rules: ["no-such-rule-xyz"] })]);
  assert.deepEqual(ids(tl), []);
  assert.ok(tl.manual.some((m) => m.ruleId === "tl"), "missing textlint rule goes to needs-review");

  // [10] glossary: longer katakana words are not variants; [12] mixed_only
  const g = [{ preferred: "ユーザー", variants: ["ユーザ"] }, { preferred: "サーバー", variants: ["サーバ"] }];
  assert.equal(glossaryHits("ユーザビリティを改善します", g).length, 0);
  assert.equal(glossaryHits("サーバントリーダー", g).length, 0);
  assert.equal(glossaryHits("ユーザを追加", g).length, 1);
  const verbs = packRule("data-saas", "data-saas-ja-no-mixed-button-verbs");
  const btns = (...l: string[]) => `<html lang="ja"><body>${l.map((x) => `<button>${x}</button>`).join("")}</body></html>`;
  assert.deepEqual(ids(await run(btns("作成", "削除"), [verbs])), [], "consistent bare nouns pass");
  assert.deepEqual(ids(await run(btns("作成する", "削除する"), [verbs])), [], "consistent する forms pass");
  assert.deepEqual(ids(await run(btns("作成する", "作成"), [verbs])), [verbs.id], "mixed forms fail");

  // [14] nested scope matches are read once; [15] g flag does not skip later chunks
  await page.setContent(`<html lang="ja"><body><div><div><p>foo</p></div></div></body></html>`);
  assert.equal((await extractText(page, "div")).length, 1, "nested scope text read once");
  const g2 = await run(`<html lang="ja"><body><p>foo</p><p>foo</p><p>foo</p></body></html>`, [custom("g", "text", { pattern: "foo", flags: "gu" })]);
  assert.equal(g2.findings.length, 3, "g flag does not carry lastIndex across chunks");

  // [6] furigana: only personal-name fields, looked up in the same form
  const furi = packRule("ja-forms", "ja-form-name-needs-furigana");
  const login = `<html lang="ja"><body><form><input name="username"><input name="company_name"><input name="file_name" type="text"><input type="password" name="pw"></form></body></html>`;
  assert.deepEqual(ids(await run(login, [furi])), [], "login/company/file name fields are not personal names");
  const twoForms = `<html lang="ja"><body><form><input name="full_name" autocomplete="name"></form><form><input name="x_kana"></form></body></html>`;
  assert.deepEqual(ids(await run(twoForms, [furi])), [furi.id], "kana field in another form does not satisfy the rule");
  assert.deepEqual(ids(await run(`<html lang="ja"><body><form><input name="sei"><input name="sei_kana"></form></body></html>`, [furi])), []);

  // [7] healthcare emergency numbers need phone context
  const uk = packRule("healthcare", "healthcare-no-uk-emergency-numbers-in-ja");
  const text = (t: string) => `<html lang="ja"><body><p>${t}</p></body></html>`;
  for (const ok of ["初診料 999円", "予約は111件です", "合計 1,111 人", "TEL 03-111-9999"]) assert.deepEqual(ids(await run(text(ok), [uk])), [], `${ok} passes`);
  for (const bad of ["999に電話してください", "緊急時は 999 に電話", "Call 999 now", "電話: 111"]) assert.deepEqual(ids(await run(text(bad), [uk])), [uk.id], `${bad} fails`);

  // [13] waived findings render in their own section, not as must/should rows
  const f = (ruleId: string, waived?: boolean) => ({ ruleId, guardrailId: "", severity: "must" as const, selector: "x", lang: "ja", message: "m", ...(waived ? { waived: { owner: "team-a", expires: "2026-12-31", reason: "legacy" } } : {}) });
  const html = renderHtmlReport({ url: "u", findings: [f("live-rule"), f("waived-rule", true)], summary: { must: 1, should: 0, may: 0, total: 1 }, screenshots: {}, guardrails: [], guardrailBase: "x/" });
  const [activePart, waivedPart] = html.split("Waived / 免除");
  assert.ok(activePart.includes("live-rule") && !activePart.includes("waived-rule"), "waived finding is not in the findings table");
  assert.ok(waivedPart.includes("waived-rule") && waivedPart.includes("team-a") && !waivedPart.includes('class="must"'), "waived finding is listed in its own section");

  // CLI wiring: [3] pack snapshot copies do not hide ja elements on an en page
  const en = path.join(tmp, "en.html");
  fs.writeFileSync(en, `<!doctype html><html lang="en"><body><p>Hello</p><section lang="ja"><p style="word-break:break-all">日本語の本文テキストです。</p></section></body></html>`);
  const r3 = await runCheck({ url: en, mode: { kind: "single" }, rulePacks: ["core"] });
  assert.equal(r3.findings.filter((x) => x.ruleId === "ja-break-all").length, 1, "ja-break-all still reported once with --rule-pack core");
  // [8] --a11y with the core pack reports each axe violation once
  const bad = path.join(ROOT, "tests", "fixtures", "pages", "bad.html");
  const r8 = await runCheck({ url: bad, mode: { kind: "single" }, rulePacks: ["core"], a11y: true });
  const keys = r8.findings.filter((x) => x.ruleId.startsWith("axe")).map((x) => `${x.ruleId.startsWith("axe:") ? x.ruleId.slice(4) : x.observed}|${x.selector}|${x.lang}`);
  assert.ok(keys.length > 0 && keys.length === new Set(keys).size, `axe findings are not duplicated: ${keys.join(" ; ")}`);
  // [16] manifest + --rule-pack: identical rule dedupes, a different rule with the same id is an error
  const manifest = path.join(ROOT, "tests", "fixtures", "rules", "acme-manifest.yaml");
  await runCheck({ url: bad, mode: { kind: "single" }, manifest, rulePacks: ["ja-microcopy"] });
  await assert.rejects(
    runCheck({ url: bad, mode: { kind: "single" }, manifest, rulePacks: [path.join(ROOT, "tests", "fixtures", "rule-packs", "clash-pack.yaml")] }),
    /differs from the rule with the same id/,
  );

  console.log("PASS dispatch regressions");
} finally {
  await browser.close();
  fs.rmSync(tmp, { recursive: true, force: true });
}
