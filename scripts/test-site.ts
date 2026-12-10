/** Pure tests for multi-page helpers (core/check/site.ts); no browser. */
import assert from "node:assert/strict";
import { applyJaPattern, jaMapper, parsePagesFile, parseViewport, summarizeSite, type SiteEntry } from "../core/check/site.js";

assert.deepEqual(parseViewport("390x844"), { width: 390, height: 844 });
for (const bad of ["390", "axb", "100x900", "1280*800"]) assert.throws(() => parseViewport(bad), /viewport/i, bad);

assert.deepEqual(parsePagesFile("# pages\n/\n/pricing\n\n/about # team\n/pricing\n"), ["/", "/pricing", "/about"], "comments, blanks and duplicates are dropped");
assert.throws(() => parsePagesFile("pricing"), /absolute path/);
assert.throws(() => parsePagesFile("# nothing\n"), /no pages/);

const base = "https://example.com";
assert.equal(applyJaPattern("/ja{path}", "/pricing", base), "https://example.com/ja/pricing");
assert.equal(applyJaPattern("/ja{path}", "/", base), "https://example.com/ja/");
assert.equal(applyJaPattern("{path}?lang=ja", "/pricing", base), "https://example.com/pricing?lang=ja");
assert.throws(() => applyJaPattern("/ja", "/x", base), /\{path\}/);

assert.equal(jaMapper(base, undefined, undefined), undefined, "no mapping without a pattern or routes");
assert.equal(jaMapper(base, "/ja{path}", { routes: { kind: "query", ja: "lang" } })!("/a", "https://example.com/a"), "https://example.com/ja/a", "explicit pattern wins over manifest routes");
assert.equal(jaMapper(base, undefined, { routes: { kind: "path-prefix", ja: "/ja" } })!("/a", "https://example.com/a"), "https://example.com/ja/a", "manifest routes: path-prefix");
assert.equal(jaMapper(base, undefined, { routes: { kind: "query", ja: "lang" } })!("/a", "https://example.com/a"), "https://example.com/a?lang=ja", "manifest routes: query");

const entry = (page: string, viewport: string, must: number, should: number): SiteEntry => ({
  page, viewport, url: base + page, mode: "lang-param", locales: ["en", "ja"], summary: { must, should, may: 0, total: must + should }, findings: [], manual: [],
});
const s = summarizeSite([entry("/a", "1280x800", 2, 1), entry("/a", "390x844", 0, 1), entry("/b", "1280x800", 0, 0), entry("/b", "390x844", 1, 0)]);
assert.deepEqual(s, { pages: 2, viewports: 2, results: 4, must: 3, should: 2, may: 0, total: 5, failing: 2 });
console.log("PASS site helpers: viewport, pages file, JA mapping, totals");
