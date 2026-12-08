/** Proves ja-form-bad.html fails and ja-form-good.html passes each ja-forms behaviour. Needs Chromium. */
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium, type Page } from "playwright";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pageUrl = (name: string) => pathToFileURL(path.join(ROOT, "tests", "fixtures", "pages", name)).href;

const submits = async (page: Page) => Number(await page.locator("#submit-count").textContent());

/** Enter pressed after compositionstart: a correct form does not submit. */
async function imeEnterSubmits(page: Page): Promise<number> {
  await page.locator("#memo").focus();
  await page.locator("#memo").dispatchEvent("compositionstart");
  await page.keyboard.press("Enter");
  return submits(page);
}

async function normalized(page: Page, id: string, typed: string): Promise<string> {
  await page.locator(id).fill(typed);
  await page.locator(id).blur();
  return page.locator(id).inputValue();
}

const browser = await chromium.launch();
try {
  const page = await (await browser.newContext()).newPage();

  for (const [name, ok] of [["ja-form-good.html", true], ["ja-form-bad.html", false]] as const) {
    await page.goto(pageUrl(name));
    const has = async (sel: string) => (await page.locator(sel).count()) > 0;
    // furigana: a name field has a paired furigana field
    assert.equal(await has("input[name$=_kana]"), ok, `${name}: furigana field`);
    // postal code: autocomplete + a pattern that accepts full-width digits
    assert.equal(await has('input[name=postal_code][autocomplete="postal-code"]'), ok, `${name}: postal autocomplete`);
    const pattern = (await page.locator("#postal_code").getAttribute("pattern")) ?? "";
    assert.equal(new RegExp(`^(?:${pattern})$`, "u").test("１５０００１１"), ok, `${name}: postal pattern accepts full-width`);
    assert.equal(new RegExp(`^(?:${pattern})$`, "u").test("1500011"), true, `${name}: postal pattern accepts half-width`);
    // date of birth: era (和暦/西暦) is stated or selectable
    assert.equal(await has("#birth_era option"), ok, `${name}: era selector`);
    // IME: Enter during composition does not submit
    assert.equal(await imeEnterSubmits(page), ok ? 0 : 1, `${name}: IME Enter submits ${ok ? "never" : "prematurely"}`);
    // phone/bank: full-width input is normalised on blur
    assert.equal(await normalized(page, "#phone", "０３ー１２３４ー５６７８") === "03-1234-5678", ok, `${name}: phone normalisation`);
    assert.equal(await normalized(page, "#bank_account", "１２３４５６７") === "1234567", ok, `${name}: bank normalisation`);
  }
  console.log("PASS ja-form fixtures: good clears and bad triggers furigana, postal, era, IME Enter, phone/bank");
} finally {
  await browser.close();
}
