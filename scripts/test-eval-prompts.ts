/** The eval prompt set (evals/prompts): 10 prompts x EN/JA, valid front matter and lang, variants and brand fixture present. */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), "evals", "prompts");
const IDS = ["settings", "signup", "table", "pricing", "dashboard", "empty-state", "error-state", "article", "address", "toast"];
const front = (s: string) => Object.fromEntries([...(/^---\n([\s\S]*?)\n---\n/.exec(s)?.[1] ?? "").matchAll(/^(\w+): (.*)$/gm)].map((m) => [m[1], m[2]]));

for (const id of IDS) {
  for (const loc of ["en", "ja"]) {
    const s = fs.readFileSync(path.join(dir, `${id}.${loc}.md`), "utf8");
    const fm = front(s);
    assert.equal(fm.id, id, `${id}.${loc}: id`);
    assert.equal(fm.locale, loc, `${id}.${loc}: locale`);
    assert.ok(s.includes(`<html lang="${loc}">`), `${id}.${loc}: asks for html lang=${loc}`);
    if (loc === "ja") assert.ok(/[぀-ヿ一-鿿]/.test(s.replace(/^---[\s\S]*?---/, "")), `${id}.ja: Japanese body`);
  }
}
assert.equal(fs.readdirSync(dir).filter((f) => /\.(en|ja)\.md$/.test(f)).length, 20, "20 prompt files");
const signupJa = fs.readFileSync(path.join(dir, "signup.ja.md"), "utf8");
assert.ok(signupJa.includes("ふりがな") && signupJa.includes("郵便番号"), "sign-up asks for ふりがな and 郵便番号");
assert.ok(fs.readFileSync(path.join(dir, "address.ja.md"), "utf8").includes("和暦"), "address asks for 和暦/西暦");
for (const v of ["brand", "new-project"]) for (const loc of ["en", "ja"]) assert.ok(fs.existsSync(path.join(dir, "variants", `${v}.${loc}.md`)), `variant ${v}.${loc}`);
assert.ok(fs.readFileSync(path.join(dir, "variants", "brand.en.md"), "utf8").includes("{{brand-tokens.json}}"));
JSON.parse(fs.readFileSync(path.join(dir, "brand-tokens.json"), "utf8"));
console.log("PASS eval prompts: 10 prompts x EN/JA, variants and brand fixture");
