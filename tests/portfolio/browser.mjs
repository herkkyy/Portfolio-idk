import { after, test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { chromium } from "playwright";

const baseURL = process.env.BASE_URL || "http://127.0.0.1:3000";
export const out = process.env.QA_DIR || mkdtempSync(join(tmpdir(), "herky-"));
mkdirSync(out, { recursive: true });
export const save = (name, value) => writeFileSync(join(out, name + ".json"), JSON.stringify(value, null, 2));
export const shot = (page, name) => page.screenshot({ path: join(out, name + ".png") });
export const phone = { width: 390, height: 844, touch: true };
export const routes = ["motionlab", "eisd-practicum", "eisd-hrd", "daspro-sql", "cci", "sre", "produktifkuy"];
export const current = (page) => new URL(page.url()).pathname;
export const focused = (locator) => locator.evaluate((el) => el === document.activeElement);
export const waitFocus = (page, selector) => page.waitForFunction(
  (selector) => document.activeElement?.matches(selector), selector
);
export const openSearch = async (page) => {
  await page.keyboard.press("Meta+k");
  await waitFocus(page, ".cmdk-input");
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
};
export const command = async (page, query) => {
  await openSearch(page);
  await page.locator(".cmdk-input").fill(query);
  await page.locator('.cmdk-item[data-selected="true"]').waitFor();
  await page.keyboard.press("Enter");
  await page.locator(".cmdk-dialog").waitFor({ state: "detached" });
};
export const activeBook = (page) => page.locator("[data-book-slug].is-center").getAttribute("data-book-slug");
export const ready = async (page, path) => {
  if (path) {
    const response = await page.goto(path, { waitUntil: "domcontentloaded" });
    assert.equal(response.status(), 200, path);
  }
  await page.waitForSelector("html.is-veil-done", { state: "attached", timeout: 15000 });
  await page.evaluate(() => document.fonts.ready.then(() => true));
};
export const fits = async (page) => {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(overflow <= 1, page.url() + " overflows by " + overflow + "px");
};
export const center = async (locator) => locator.evaluate((el) => {
  const { x, y, width, height } = el.getBoundingClientRect();
  return { dx: x + (width - innerWidth) / 2, dy: y + (height - innerHeight) / 2, width, height };
});
export const scroll = async (page, target, position = "center") => {
  await page.locator(target).evaluate((el, block) => el.scrollIntoView({ behavior: "instant", block }), position);
};

export async function hoverPhoto(page, index) {
  const button = page.locator('[data-social-photo="' + index + '"]');
  const edge = await button.evaluate((el) => {
    const { top, left, width, height } = el.getBoundingClientRect();
    const y = top + height / 2;
    const exposed = [];
    for (let x = left; x < left + width; x += 2) {
      if (el.contains(document.elementFromPoint(x, y))) exposed.push(x);
    }
    return { x: exposed[Math.floor(exposed.length / 2)], y };
  });
  assert.ok(edge.x, "Photo " + index + " must be exposed");
  await page.mouse.move(edge.x, edge.y);
}

let browser;
after(async () => browser?.close());

export function scenario(name, options, fn) {
  test(name, async (t) => {
    browser ??= await chromium.launch({ channel: "chrome" });
    const { width = 1512, height = 805, touch = false, reduce = false, dpr = 1 } = options;
    const context = await browser.newContext({
      baseURL, viewport: { width, height }, deviceScaleFactor: dpr, hasTouch: touch,
      isMobile: touch, reducedMotion: reduce ? "reduce" : "no-preference",
    });
    const page = await context.newPage();
    page.setDefaultTimeout(5500);
    page.setDefaultNavigationTimeout(15000);
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error" && !options.expectedError?.test(msg.text())) errors.push(msg.text());
    });
    if (!options.fullBoot) {
      await page.addInitScript(() => sessionStorage.setItem("rh:veil-seen", "1"));
    }
    if (options.noGL) {
      await page.addInitScript(() => {
        const original = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (type, ...args) {
          return type.includes("webgl") ? null : original.call(this, type, ...args);
        };
      });
    }
    try {
      await fn(page, t);
      assert.deepEqual(errors, [], "Browser errors in " + name);
    } catch (error) {
      const key = name.replace(/[^a-z0-9]+/gi, "-");
      await shot(page, "failure-" + key).catch(() => {});
      t.diagnostic(JSON.stringify({ url: page.url(), errors, out }));
      throw error;
    } finally {
      await context.close();
    }
  });
}
