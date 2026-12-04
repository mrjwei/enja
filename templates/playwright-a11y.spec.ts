/**
 * Drop-in Playwright + @axe-core/playwright WCAG 2.2 AA accessibility audit template.
 *
 * Installation in a target project:
 *   npm install -D @playwright/test @axe-core/playwright
 *
 * Environment variables:
 *   A11Y_BASE_URL                Target URL to audit (default: "http://localhost:3000")
 *   A11Y_JA_PATH                 Optional Japanese route to audit (e.g. "/ja")
 *   A11Y_DIALOG_TRIGGER_SELECTOR Optional selector that opens a modal dialog/drawer
 *   A11Y_FORM_SELECTOR           Optional selector for a form to trigger invalid submission state
 *
 * Mandatory Coverage Caveat (WCAG 2.2 / ISO/IEC 40500:2025):
 *   Automated axe-core checks catch only a subset of accessibility defects
 *   (~57% by volume in a Deque Systems study). Always pair this suite with
 *   manual keyboard traversal, Japanese IME (`!event.isComposing`) verification,
 *   320px/200% zoom reflow checks, and screen-reader testing (VoiceOver, NVDA, or JAWS).
 */

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const BASE_URL = process.env.A11Y_BASE_URL ?? "http://localhost:3000";
const JA_PATH = process.env.A11Y_JA_PATH;
const DIALOG_TRIGGER_SELECTOR = process.env.A11Y_DIALOG_TRIGGER_SELECTOR;
const FORM_SELECTOR = process.env.A11Y_FORM_SELECTOR;

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"];

async function runWcagAudit(page: Page, contextLabel: string) {
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();

  const summary = results.violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    help: v.help,
    nodes: v.nodes.slice(0, 5).map((n) => n.target.join(" ")),
  }));

  expect(
    results.violations,
    `[${contextLabel}] axe-core WCAG 2.2 AA violations:\n${JSON.stringify(summary, null, 2)}`
  ).toEqual([]);
}

test.describe("WCAG 2.2 AA & Bilingual Accessibility Audit", () => {
  test("initial render passes axe-core WCAG 2.2 AA checks", async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: "networkidle" });
    await runWcagAudit(page, "initial-render");

    if (JA_PATH) {
      const jaUrl = new URL(JA_PATH, BASE_URL).toString();
      await page.goto(jaUrl, { waitUntil: "networkidle" });
      await expect(page.locator("html")).toHaveAttribute("lang", /^ja/i);
      await runWcagAudit(page, "initial-render-ja");
    }
  });

  test("dialog open state passes audit, closes on Escape, and restores focus", async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: "networkidle" });

    const trigger = DIALOG_TRIGGER_SELECTOR
      ? page.locator(DIALOG_TRIGGER_SELECTOR).first()
      : page.locator('[aria-haspopup="dialog"], button[data-dialog-trigger]').first();

    test.skip((await trigger.count()) === 0, "No dialog trigger found on target page.");

    await trigger.focus();
    await trigger.click();

    const dialog = page.getByRole("dialog").first();
    await expect(dialog).toBeVisible();
    await runWcagAudit(page, "dialog-open");

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("form validation error state exposes accessible alerts and passes audit", async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: "networkidle" });

    const form = FORM_SELECTOR ? page.locator(FORM_SELECTOR).first() : page.locator("form").first();
    test.skip((await form.count()) === 0, "No form found on target page.");

    const submitButton = form.locator('button[type="submit"], input[type="submit"]').first();
    test.skip((await submitButton.count()) === 0, "No submit control found inside target form.");

    await submitButton.click();

    const invalidOrAlert = form.locator('[aria-invalid="true"], [role="alert"], [aria-live="assertive"]');
    await expect(invalidOrAlert.first()).toBeVisible();
    await runWcagAudit(page, "form-error-state");
  });

  test("keyboard focus indicator remains visible and unobstructed (SC 2.4.7 / 2.4.11)", async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: "networkidle" });

    for (let step = 0; step < 5; step++) {
      await page.keyboard.press("Tab");
      const activeBox = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        if (!el || el === document.body) return null;
        const rect = el.getBoundingClientRect();
        const style = window.getComputedStyle(el);
        return {
          tag: el.tagName,
          width: rect.width,
          height: rect.height,
          top: rect.top,
          bottom: rect.bottom,
          outlineStyle: style.outlineStyle,
          outlineWidth: style.outlineWidth,
          boxShadow: style.boxShadow,
        };
      });

      if (activeBox) {
        expect(activeBox.width).toBeGreaterThan(0);
        expect(activeBox.height).toBeGreaterThan(0);
        expect(activeBox.top).toBeGreaterThanOrEqual(0);
        expect(activeBox.bottom).toBeLessThanOrEqual(await page.evaluate(() => window.innerHeight));
        const hasIndicator =
          (activeBox.outlineStyle !== "none" && activeBox.outlineWidth !== "0px") ||
          activeBox.boxShadow !== "none";
        expect(hasIndicator, `Focused ${activeBox.tag} is missing visible focus styling`).toBe(true);
      }
    }
  });
});
