import assert from "node:assert/strict";
import { fits, phone, ready, scenario, scroll, shot } from "./browser.mjs";

for (const size of [phone, { width: 320, height: 700, touch: true }, { width: 1512, height: 805 },
  { width: 1440, height: 774 }, { width: 1440, height: 879 }, { width: 1440, height: 880 }]) {
  const key = size.width + "-" + size.height;
  scenario("footer " + key, size, async (page) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", { value: { writeText: async (s) => { window.copied = s; } } });
    });
    for (const path of ["/", "/about"]) {
      await ready(page, path);
      if (path === "/") {
        await scroll(page, ".outro-band");
        const ticker = page.locator(".outro-marquee-bar");
        const state = await ticker.getAttribute("aria-pressed");
        const box = await ticker.boundingBox();
        await ticker.click({ position: { x: box.width * 0.12, y: box.height / 2 } });
        assert.notEqual(await ticker.getAttribute("aria-pressed"), state);
        await ticker.press("Space");
        assert.equal(await ticker.getAttribute("aria-pressed"), state);
        await shot(page, "outro-" + key);
      }
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(240);
      await fits(page);
      if (path === "/") await shot(page, "footer-" + key);
      const email = page.locator(".sticky-foot__email");
      const box = await email.boundingBox();
      assert.ok(box.x >= 0 && box.x + box.width <= size.width + 1);
      await email.click();
      assert.equal(await page.evaluate(() => window.copied), "rizkyherly14@gmail.com");
      await page.locator(".sticky-foot__cmdk").click();
      await page.locator(".cmdk-input").waitFor();
      await page.keyboard.press("Escape");
      await page.locator(".cmdk-dialog").waitFor({ state: "detached" });
      await page.locator(".sticky-foot__top-btn").click();
      await page.waitForFunction(() => scrollY === 0);
      await page.waitForSelector("main:focus");
    }
  });
}
