import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateStyleSnapshot, type StyleSnapshot } from "../core/check/snapshot.js";
import { thresholdsFromPriors, type PriorsForChecks } from "../core/check/thresholds.js";
import { axeFindings } from "../core/check/axe.js";
import { renderHtmlReport, type GuardrailDetail } from "../core/check/report-html.js";
import { ALL_PAIR_RULES, ALL_RULES } from "../core/check/rules/all.js";
import { isJa, pairElements, runPairRules, runRules, unmappedRules, type GuardrailRef, type Rule } from "../core/check/rules/index.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const readJson = (...p: string[]) => JSON.parse(fs.readFileSync(path.join(ROOT, ...p), "utf8"));

const priors = readJson("locales", "en-ja-token-priors.json") as PriorsForChecks;
const guardrails = readJson("guardrails.json").guardrails as GuardrailRef[];
const thresholds = thresholdsFromPriors(priors);

// Thresholds come from the priors.
assert.equal(thresholds.jaHeadingLineHeightMin, 1.4);

// Registered rules must map to real guardrails.
assert.deepEqual(unmappedRules(ALL_RULES, guardrails), [], "every registered rule maps to an existing guardrail id");

// Trivial rule: JA heading line-height below the prior median.
const trivial: Rule = {
  id: "trivial-ja-heading-leading",
  guardrailId: "cjk-heading-leading-and-zero-negative-tracking",
  description: "harness check",
  run: (snap, ctx) =>
    snap.elements
      .filter((e) => isJa(e) && e.role === "heading" && e.lineHeightRatio !== null && e.lineHeightRatio < ctx.thresholds.jaHeadingLineHeightMin)
      .map((element) => ({
        element,
        message: "JA heading line-height is below the empirical JA median.",
        observed: element.lineHeightRatio!,
        expected: ctx.thresholds.jaHeadingLineHeightMin,
      })),
};

const dir = path.join(ROOT, "tests", "fixtures", "snapshots");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));
assert.ok(files.length > 0, "snapshot fixtures exist");
for (const f of files) {
  const snap = readJson("tests", "fixtures", "snapshots", f) as StyleSnapshot;
  assert.deepEqual(validateStyleSnapshot(snap), [], `${f} validates`);
}

// Every shipped rule: <rule-id>.pass.json yields no finding for it, <rule-id>.fail.json yields at least one.
for (const rule of ALL_RULES) {
  for (const kind of ["pass", "fail"] as const) {
    const file = `${rule.id}.${kind}.json`;
    assert.ok(files.includes(file), `missing fixture ${file}`);
    const s = readJson("tests", "fixtures", "snapshots", file) as StyleSnapshot;
    const found = runRules(s, { guardrails, thresholds, rules: [rule] });
    if (kind === "pass") assert.equal(found.length, 0, `${file}: ${JSON.stringify(found)}`);
    else assert.ok(found.length >= 1 && found.every((f) => f.ruleId === rule.id), `${file} must trigger ${rule.id}`);
  }
}

assert.deepEqual(unmappedRules(ALL_PAIR_RULES, guardrails), [], "every pair rule maps to an existing guardrail id");
for (const rule of ALL_PAIR_RULES) {
  for (const kind of ["pass", "fail"] as const) {
    const [en, ja] = (["en", "ja"] as const).map((l) => readJson("tests", "fixtures", "snapshots", `${rule.id}.${kind}.${l}.json`) as StyleSnapshot);
    const found = runPairRules(en, ja, { guardrails, thresholds, rules: [rule] });
    if (kind === "pass") assert.equal(found.length, 0, `${rule.id} pass: ${JSON.stringify(found)}`);
    else assert.ok(found.length >= 1 && found.every((f) => f.ruleId === rule.id), `${rule.id} fail must trigger`);
  }
}

// Findings group by cause (P7-9): a root that never sets line-break: strict is one finding, not one per element.
{
  const snap = readJson("tests", "fixtures", "snapshots", "grouped-by-cause.json") as StyleSnapshot;
  assert.deepEqual(validateStyleSnapshot(snap), [], "grouped-by-cause validates");
  const strict = runRules(snap, { guardrails, thresholds, rules: ALL_RULES.filter((r) => r.id === "ja-missing-strict-line-break") });
  assert.equal(strict.length, 2, "one grouped finding for the root plus one for the element that sets its own value");
  const root = strict.find((f) => f.selector === "html")!;
  assert.equal(root.affected, 5);
  assert.deepEqual(root.samples, ["body > h1", "body > p:nth-of-type(1)", "body > p:nth-of-type(2)"]);
  assert.equal(strict.find((f) => f.selector === "body > section > p")!.affected, 1);
  // snapshots without valueOrigin keep one finding per element
  const flat = JSON.parse(JSON.stringify(snap)) as StyleSnapshot;
  for (const e of flat.elements) delete e.valueOrigin;
  assert.equal(runRules(flat, { guardrails, thresholds, rules: ALL_RULES.filter((r) => r.id === "ja-missing-strict-line-break") }).length, 6);
  // page-level: four weights on the page, one finding that counts the elements using the excess weights
  const weights = runRules(snap, { guardrails, thresholds, rules: ALL_RULES.filter((r) => r.id === "ja-too-many-weights") });
  assert.equal(weights.length, 1, "ja-too-many-weights reports once per page");
  assert.equal(weights[0].affected, 2);
  assert.equal(weights[0].selector, "body > p:nth-of-type(3)");
  // brand headings: 400 body, 500 headings, 700 strong. The message names every weight and its elements and points at strong.
  const brand = readJson("tests", "fixtures", "snapshots", "ja-too-many-weights.brand-headings.json") as StyleSnapshot;
  const brandFinding = runRules(brand, { guardrails, thresholds, rules: ALL_RULES.filter((r) => r.id === "ja-too-many-weights") });
  assert.equal(brandFinding.length, 1);
  assert.equal(brandFinding[0].selector, "body > p > strong", "the finding sits on the outlier, not on a heading");
  assert.equal(brandFinding[0].affected, 1);
  const msg = brandFinding[0].message;
  for (const want of ["400 on p ×2", "500 on h1, h2", "700 on strong", "Move the outlier onto a weight already in use: 700 on strong", "Do not change heading or other brand weights"]) {
    assert.ok(msg.includes(want), `message names "${want}": ${msg}`);
  }
  // When the outlier is itself a heading weight, the message does not also tell the agent to leave headings alone.
  const split = {
    ...brand,
    elements: brand.elements.map((e) => (e.tag === "h2" ? { ...e, fontWeight: 600 } : e.tag === "strong" ? { ...e, fontWeight: 400 } : e)),
  } as StyleSnapshot;
  const splitFinding = runRules(split, { guardrails, thresholds, rules: ALL_RULES.filter((r) => r.id === "ja-too-many-weights") });
  assert.equal(splitFinding.length, 1);
  assert.ok(splitFinding[0].message.includes("600 on h2"), splitFinding[0].message);
  assert.ok(splitFinding[0].message.includes("Headings themselves use more than one weight"), splitFinding[0].message);
  assert.ok(!splitFinding[0].message.includes("Do not change heading"), splitFinding[0].message);
  // denominators
  const { countElements, per100Ja } = await import("../core/check/denominators.js");
  assert.deepEqual(countElements(snap), { total: 6, ja: 6, ja_text: 6 });
  assert.equal(per100Ja(strict, { ja: countElements(snap) }), 33.33);
  assert.equal(per100Ja(strict, { en: { total: 3, ja: 0, ja_text: 0 } }), null);
}

// Per-rule severity and tolerances (P7-8).
{
  const only = (id: string) => ALL_RULES.filter((r) => r.id === id);
  const tight = readJson("tests", "fixtures", "snapshots", "ja-negative-tracking.pass.json") as StyleSnapshot;
  const el = tight.elements.find((e) => e.role !== "heading")!;
  el.fontSizePx = 16;
  el.letterSpacingPx = -0.08;
  for (const id of ["ja-negative-tracking", "ja-heading-negative-tracking"]) {
    assert.deepEqual(runRules(tight, { guardrails, thresholds, rules: only(id) }), [], "-0.08px on 16px (0.005em) is ignored");
  }
  // HP pilot (Stage 0): -0.07px on a 14px control is 0.005em; labelled correct but kept below the tolerance.
  el.fontSizePx = 14;
  el.role = "control";
  el.letterSpacingPx = -0.07;
  assert.deepEqual(runRules(tight, { guardrails, thresholds, rules: only("ja-negative-tracking") }), [], "-0.07px on a 14px control is ignored");
  el.letterSpacingPx = -0.45;
  assert.equal(runRules(tight, { guardrails, thresholds, rules: only("ja-negative-tracking") }).length, 1, "-0.45px on 14px is flagged");
  el.fontSizePx = 16;
  el.letterSpacingPx = -0.16; // exactly 0.01em: still within tolerance
  assert.equal(runRules(tight, { guardrails, thresholds, rules: only("ja-negative-tracking") }).length, 0);
  el.letterSpacingPx = -0.5;
  assert.equal(runRules(tight, { guardrails, thresholds, rules: only("ja-negative-tracking") }).length, 1, "-0.5px on 16px is flagged");

  const strict = readJson("tests", "fixtures", "snapshots", "ja-missing-strict-line-break.fail.json") as StyleSnapshot;
  const sf = runRules(strict, { guardrails, thresholds, rules: only("ja-missing-strict-line-break") });
  assert.ok(sf.length >= 1 && sf.every((f) => f.severity === "should"), "ja-missing-strict-line-break reports as should");
  const stack = readJson("tests", "fixtures", "snapshots", "ja-latin-only-font-stack.fail.json") as StyleSnapshot;
  assert.ok(runRules(stack, { guardrails, thresholds, rules: only("ja-latin-only-font-stack") }).every((f) => f.severity === "must"));
}

// Script-aware rules (P7-7): Latin-only labels inside a lang="ja" page are not held to JA typography.
{
  const mixed = readJson("tests", "fixtures", "snapshots", "latin-labels-in-ja.json") as StyleSnapshot;
  assert.deepEqual(validateStyleSnapshot(mixed), [], "latin-labels-in-ja validates");
  const scriptRules = ALL_RULES.filter((r) =>
    ["ja-latin-only-font-stack", "ja-missing-strict-line-break", "ja-heading-leading-too-tight", "ja-body-leading-too-tight", "ja-heading-negative-tracking", "ja-negative-tracking", "ja-palt-on-prose", "ja-measure-too-long"].includes(r.id),
  );
  assert.equal(scriptRules.length, 8);
  const found = runRules(mixed, { guardrails, thresholds, rules: scriptRules });
  assert.ok(found.every((f) => f.selector === "main > p:nth-of-type(2)"), `only the kana paragraph is flagged: ${JSON.stringify(found.map((f) => [f.ruleId, f.selector]))}`);
  assert.ok(found.some((f) => f.ruleId === "ja-latin-only-font-stack"), "the Japanese paragraph still gets the font-stack finding");
  // snapshots captured before hasKanaKanji existed fall back to the element text
  const legacy = JSON.parse(JSON.stringify(mixed)) as StyleSnapshot;
  for (const e of legacy.elements) delete e.hasKanaKanji;
  assert.deepEqual(runRules(legacy, { guardrails, thresholds, rules: scriptRules }), found, "text fallback matches the recorded flag");
}

// Page fixtures: bad triggers every rule id, good triggers none.
const page = (name: string, lang: "en" | "ja") => readJson("tests", "fixtures", "snapshots", "pages", `${name}.${lang}.json`) as StyleSnapshot;
const pageFindings = (name: string) => {
  const opts = { guardrails, thresholds };
  return [
    ...(["en", "ja"] as const).flatMap((l) => runRules(page(name, l), { ...opts, rules: ALL_RULES })),
    ...runPairRules(page(name, "en"), page(name, "ja"), { ...opts, rules: ALL_PAIR_RULES }),
  ];
};
assert.deepEqual(pageFindings("good"), [], "good page triggers no rule");
const badIds = new Set(pageFindings("bad").map((f) => f.ruleId));
const missingIds = [...ALL_RULES, ...ALL_PAIR_RULES].map((r) => r.id).filter((id) => !badIds.has(id));
assert.deepEqual(missingIds, [], `bad page must trigger every rule; missing: ${missingIds.join(", ")}`);

// HTML report renders findings with bilingual guardrail links and escapes content.
const badFindings = pageFindings("bad");
const details = readJson("guardrails.json").guardrails as GuardrailDetail[];
const html = renderHtmlReport({
  url: "fixture://<bad>",
  findings: badFindings,
  summary: { must: 1, should: 0, may: 0, total: badFindings.length },
  screenshots: {},
  guardrails: details,
  guardrailBase: "https://example.test/",
});
assert.ok(badFindings.every((f) => html.includes(f.ruleId)), "report lists every finding rule id");
assert.ok(html.includes("https://example.test/guardrails/") && html.includes('lang="ja"'));
assert.ok(html.includes("fixture://&lt;bad&gt;") && !html.includes("<bad>"), "url is HTML-escaped");

// axe violations map onto existing guardrails and inherit their severity.
const axe = axeFindings(
  [
    { id: "color-contrast", impact: "serious", help: "Elements must meet minimum color contrast", nodes: [{ target: [".btn"] }] },
    { id: "some-new-axe-rule", impact: "minor", help: "Unmapped rule", nodes: [{ target: ["main", "p"] }] },
  ],
  "ja",
  guardrails,
);
assert.deepEqual(axe.map((f) => [f.ruleId, f.guardrailId]), [["axe:color-contrast", "enforce-wcag-contrast-floors"], ["axe:some-new-axe-rule", "semantic-landmarks-and-native-html-first"]]);
assert.ok(axe.every((f) => f.severity === guardrails.find((g) => g.id === f.guardrailId)!.severity));
assert.equal(axe[1].selector, "main p");

const snap = readJson("tests", "fixtures", "snapshots", "trivial-ja-heading.json") as StyleSnapshot;
const findings = runRules(snap, { guardrails, thresholds, rules: [trivial] });
assert.equal(findings.length, 1, "only the JA heading is flagged");
assert.equal(findings[0].selector, "h1");
assert.equal(findings[0].severity, guardrails.find((g) => g.id === trivial.guardrailId)!.severity);
assert.equal(findings[0].guardrailId, trivial.guardrailId);

assert.throws(
  () => runRules(snap, { guardrails, thresholds, rules: [{ ...trivial, guardrailId: "does-not-exist" }] }),
  /unknown guardrails/,
);
// --- P4-5 pairing review fixes: duplicate keys pair by document order ---
{
  const mk = (selector: string, text: string, testId?: string) =>
    ({ ...snap.elements[0], selector, text, testId, role: "body" }) as StyleSnapshot["elements"][number];
  const wrap = (elements: StyleSnapshot["elements"]) => ({ ...snap, elements }) as StyleSnapshot;
  const same = "div > ul > li:nth-of-type(2) > a";
  const en = wrap([mk(same, "Home"), mk(same, "Terms"), mk("p", "Hi", "greet")]);
  const ja = wrap([mk(same, "ホーム"), mk(same, "規約"), mk("p", "やあ", "greet")]);
  assert.deepEqual(
    pairElements(en, ja).map(([e, j]) => [e.text, j.text]),
    [["Home", "ホーム"], ["Terms", "規約"], ["Hi", "やあ"]],
    "shared keys pair by document order",
  );
}
// --- P7-10: state differences and ignore markers skip pairs; pairing tolerates an extra wrapper ---
{
  const mk = (selector: string, text: string, extra: Partial<StyleSnapshot["elements"][number]> = {}) =>
    ({ ...snap.elements[0], selector, text, role: "control", testId: undefined, paint: { color: "rgb(0, 0, 0)", backgroundColor: "rgb(255, 255, 255)", borderRadiusPx: 4, paddingPx: [4, 8, 4, 8] }, ...extra }) as StyleSnapshot["elements"][number];
  const wrap = (elements: StyleSnapshot["elements"]) => ({ ...snap, elements }) as StyleSnapshot;
  const parity = ALL_PAIR_RULES.find((r) => r.id === "locale-parity-drift")!;
  const run = (en: StyleSnapshot, ja: StyleSnapshot) => runPairRules(en, ja, { guardrails, thresholds, rules: [parity] });
  const hi = { color: "rgb(255, 255, 255)", backgroundColor: "rgb(29, 78, 216)", borderRadiusPx: 4, paddingPx: [4, 8, 4, 8] as [number, number, number, number] };
  const sel = "nav > a:nth-of-type(1)";
  // plain drift is reported
  assert.equal(run(wrap([mk(sel, "English")]), wrap([mk(sel, "English", { paint: hi })])).length >= 1, true, "drift without state is reported");
  // language switcher: aria-current on one side
  assert.equal(run(wrap([mk(sel, "English", { state: { ariaCurrent: "page", hreflang: "en" } })]), wrap([mk(sel, "English", { paint: hi, state: { hreflang: "en" } })])).length, 0, "aria-current difference is skipped");
  for (const k of ["ariaPressed", "ariaSelected", "hreflang"] as const) {
    assert.equal(run(wrap([mk(sel, "x", { state: { [k]: "true" } })]), wrap([mk(sel, "x", { paint: hi, state: { [k]: "false" } })])).length, 0, `${k} difference is skipped`);
  }
  // equal state is still compared
  assert.ok(run(wrap([mk(sel, "x", { state: { ariaCurrent: "page" } })]), wrap([mk(sel, "x", { paint: hi, state: { ariaCurrent: "page" } })])).length >= 1, "same state still compares");
  // data-enja-ignore on either side
  assert.equal(run(wrap([mk(sel, "x")]), wrap([mk(sel, "x", { paint: hi, state: { ignore: true } })])).length, 0, "ignored element is skipped");
  // an extra wrapper in the JA template does not break pairing (last 4 path segments)
  const enP = mk("body > main > section > div > ul > li:nth-of-type(2) > a", "Home");
  const jaP = mk("body > main > section > div > div > ul > li:nth-of-type(2) > a", "ホーム");
  assert.equal(pairElements(wrap([enP]), wrap([jaP])).length, 1, "extra wrapper still pairs");
  // full-path matches win over tail matches: a JA footer link is not paired with an EN header link of the same tail
  const enHead = mk("body > header > nav > ul > li:nth-of-type(3) > a", "Blog");
  const enFoot = mk("body > footer > nav > ul > li:nth-of-type(3) > a", "Legal");
  const jaFoot = mk("body > footer > nav > ul > li:nth-of-type(3) > a", "法務");
  const exactPairs = pairElements(wrap([enHead, enFoot]), wrap([jaFoot]));
  assert.equal(exactPairs.length, 1);
  assert.equal(exactPairs[0][0].text, "Legal", "full path pairs before the shared tail");
  assert.equal(validateStyleSnapshot(wrap([mk(sel, "x", { state: { ariaCurrent: "page", ignore: true } })])).length, 0, "state validates");
  assert.ok(validateStyleSnapshot(wrap([mk(sel, "x", { state: { ignore: "yes" } as never })])).length > 0, "bad state is rejected");
  console.log("PASS P7-10 parity state skips and pairing");
}
console.log(`PASS ${ALL_RULES.length} rules and ${ALL_PAIR_RULES.length} pair rules have pass/fail fixtures; rule engine runs on ${files.length} stored snapshot(s) without a browser`);


// ---- Review fixes: JA typography rules (tracking on body, feature on/off, JA family matching) ----
{
  const byId = (id: string) => ALL_RULES.find((r) => r.id === id)!;
  const base = readJson("tests", "fixtures", "snapshots", "ja-palt-on-prose.pass.json") as StyleSnapshot;
  const body = base.elements.find((e) => e.role === "body")!;
  const withEl = (patch: Partial<StyleSnapshot["elements"][number]>): StyleSnapshot => ({
    ...base,
    elements: [{ ...body, ...patch }],
  });
  const count = (id: string, s: StyleSnapshot) => runRules(s, { guardrails, thresholds, rules: [byId(id)] }).length;

  // negative tracking: heading-only rule stays scoped, sibling covers body/control
  assert.equal(count("ja-negative-tracking", withEl({ letterSpacingPx: -0.8 })), 1, "body negative tracking flagged");
  assert.equal(count("ja-negative-tracking", withEl({ role: "control", letterSpacingPx: -0.8 })), 1, "control negative tracking flagged");
  assert.equal(count("ja-negative-tracking", withEl({ role: "heading", letterSpacingPx: -0.8 })), 0, "headings left to the heading rule");
  assert.equal(count("ja-heading-negative-tracking", withEl({ letterSpacingPx: -0.8 })), 0);

  // explicitly disabled OpenType features are off
  assert.equal(count("ja-palt-on-prose", withEl({ fontFeatureSettings: '"palt" 0' })), 0, "palt 0 is off");
  assert.equal(count("ja-palt-on-prose", withEl({ fontFeatureSettings: '"palt" off' })), 0, "palt off is off");
  assert.equal(count("ja-palt-on-prose", withEl({ fontFeatureSettings: '"palt" 1' })), 1, "palt 1 is on");
  assert.equal(count("ja-palt-on-prose", withEl({ fontFeatureSettings: '"kern" 0, "palt"' })), 1, "bare palt is on");
  const cell = { role: "table-cell" as const, text: "1,200", fontVariantNumeric: "normal" };
  assert.equal(count("tabular-nums-missing", withEl({ ...cell, fontFeatureSettings: '"tnum" 0' })), 1, "tnum 0 is not tabular");
  assert.equal(count("tabular-nums-missing", withEl({ ...cell, fontFeatureSettings: '"tnum" 1' })), 0, "tnum 1 is tabular");
  assert.equal(count("tabular-nums-missing", withEl({ ...cell, fontFeatureSettings: '"tnum"' })), 0, "bare tnum is tabular");

  // JA family detection must not match Latin/Korean "Gothic" families
  const fam = (...f: string[]) => count("ja-latin-only-font-stack", withEl({ fontFamilies: f, fontFamily: f.join(", ") }));
  assert.equal(fam("Century Gothic", "sans-serif"), 1, "Century Gothic is Latin");
  assert.equal(fam("Gothic A1", "sans-serif"), 1, "Gothic A1 is Korean");
  for (const ok of ["Noto Sans JP", "Noto Sans CJK JP", "Hiragino Sans", "Yu Gothic", "YuGothic", "游ゴシック", "Meiryo", "メイリオ", "MS PGothic", "ＭＳ ゴシック", "BIZ UDPGothic", "M PLUS 1p", "Kosugi Maru", "IPAexGothic", "Source Han Sans JP", "Zen Kaku Gothic New"]) {
    assert.equal(fam(ok, "sans-serif"), 0, `${ok} is a JA family`);
  }
  console.log("PASS review-fix cases: negative tracking, feature on/off, JA family matching");
}

// --- locale-parity-drift tolerance (em-proportional and sub-pixel values) ---
{
  const parity = ALL_PAIR_RULES.find((r) => r.id === "locale-parity-drift")!;
  const base = readJson("tests", "fixtures", "snapshots", "locale-parity-drift.pass.en.json") as StyleSnapshot;
  const make = (fontSizePx: number, paint: Partial<NonNullable<StyleSnapshot["elements"][number]["paint"]>>): StyleSnapshot => ({
    ...base,
    elements: base.elements.map((e) => ({ ...e, fontSizePx, paint: { ...e.paint!, ...paint } })),
  });
  const check = (en: StyleSnapshot, ja: StyleSnapshot) => runPairRules(en, ja, { guardrails, thresholds, rules: [parity] });

  // em padding: 0.5em 1em at 16px (EN) vs 15px (JA) is the same design intent.
  assert.equal(check(make(16, { paddingPx: [8, 16, 8, 16] }), make(15, { paddingPx: [7.5, 15, 7.5, 15] })).length, 0, "em-proportional padding passes");
  // sub-pixel rounding at identical font-size.
  assert.equal(check(make(16, { paddingPx: [8, 16, 8, 16] }), make(16, { paddingPx: [8.2, 16, 8.2, 16] })).length, 0, "sub-pixel padding passes");
  // genuine drift still fails.
  assert.ok(check(make(16, { paddingPx: [8, 8, 8, 8] }), make(16, { paddingPx: [16, 16, 16, 16] })).length >= 1, "real padding drift is reported");
  assert.ok(check(make(16, { borderRadiusPx: 8 }), make(16, { borderRadiusPx: 2 })).length >= 1, "radius drift is reported");
  // colours stay exact.
  assert.ok(check(make(16, { color: "rgb(17, 24, 39)" }), make(16, { color: "rgb(17, 24, 40)" })).length >= 1, "colour mismatch is reported");
  console.log("PASS locale-parity-drift tolerance cases");
}
