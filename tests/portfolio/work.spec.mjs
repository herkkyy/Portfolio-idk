import assert from "node:assert/strict";
import { current, fits, openSearch, phone, ready, scenario, shot, waitFocus } from "./browser.mjs";

const selected = (page) => page.locator(".work-index").getAttribute("data-project");
const item = (page, i) => page.locator(`[data-work-item="${i}"]`);
const mode = (page, name) => page.locator("#mode-" + name).click();
const settle = (page) => page.evaluate(async () => {
  await Promise.all(document.querySelector("#work-panel").getAnimations({ subtree: true })
    .filter((animation) => animation.effect.getTiming().iterations === 1)
    .map((animation) => animation.finished.catch(() => {})));
});
const uniqueLinks = async (page) => {
  const links = await page.locator("#work-panel").getByRole("link").evaluateAll((els) => els.map((el) => el.pathname));
  assert.equal(links.length, 4);
  assert.equal(new Set(links).size, 4);
  await fits(page);
};

scenario("Wheel captions follow selection without moving the controls", { width: 1024, height: 760 }, async (page) => {
  await ready(page, "/work");
  const button = page.locator(".wheel-open-btn");
  const controls = await button.boundingBox();
  const title = page.locator(".wheel-title");
  await page.keyboard.press("ArrowUp");
  await page.waitForSelector('[data-project="04"]');
  await title.locator('[data-roll][aria-hidden="false"]').waitFor();
  await settle(page);
  assert.equal(await title.innerText(), "CareerCode.id");
  assert.equal(await button.getAttribute("href"), "/work/careercode");
  assert.deepEqual(await button.boundingBox(), controls);
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.waitForSelector('[data-project="02"]');
  await title.locator('[data-roll][aria-hidden="false"]').waitFor();
  await settle(page);
  assert.equal(await title.innerText(), "Warehouse Track");
  assert.deepEqual(await button.boundingBox(), controls);
  await shot(page, "work-wheel");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await title.locator("[data-roll]").waitFor({ state: "detached" });
  await page.keyboard.press("ArrowDown");
  await page.waitForSelector('[data-project="03"]');
  assert.equal(await title.innerText(), "CMS Pelita Bahagia");
  assert.equal(await title.locator("[data-roll]").count(), 0);
  assert.deepEqual(await button.boundingBox(), controls);
});

scenario("Work list follows the pointer and restores keyboard focus", { height: 861 }, async (page) => {
  await ready(page, "/work");
  const tip = page.locator('.sb-ghost.is-saying .sb-ghost__say');
  await tip.waitFor();
  await mode(page, "list");
  await settle(page);
  assert.equal(await tip.count(), 0);
  await uniqueLinks(page);
  const row = item(page, 1);
  const pos = await row.boundingBox();
  await page.mouse.move(pos.x + 60, pos.y + pos.height / 2);
  await page.waitForSelector('[data-project="02"]');
  const poster = page.locator("[data-preview]");
  await page.waitForFunction(() => {
    const row = document.querySelector("[data-work-current]").getBoundingClientRect();
    const poster = document.querySelector("[data-preview]").getBoundingClientRect();
    return Math.abs(row.y + row.height / 2 - poster.y - poster.height / 2) < 2;
  });
  const box = await poster.boundingBox();
  assert.ok(Math.abs(box.width - 352) < 2 && Math.abs(box.height - 264) < 2);
  await shot(page, "work-list");
  await page.mouse.wheel(0, pos.height);
  await page.waitForSelector('[data-project="03"]');
  await row.focus();
  await page.keyboard.press("Tab");
  await waitFocus(page, '[data-work-item="2"]');
  await page.keyboard.press("ArrowDown");
  await waitFocus(page, '[data-work-item="3"]');
  await openSearch(page);
  await page.keyboard.press("ArrowUp");
  assert.equal(await selected(page), "04");
  await page.keyboard.press("Escape");
  await waitFocus(page, '[data-work-item="3"]');
  await page.keyboard.press("Enter");
  await page.waitForURL("/work/careercode");
  await page.goBack();
  await page.waitForURL("/work");
  await waitFocus(page, '.work-index--list [data-work-item="3"]');
  assert.equal(await selected(page), "04");
});

scenario("Work grid moves on both axes, suppresses drag clicks and opens repeated faces", { height: 861 }, async (page) => {
  await ready(page, "/work");
  for (const next of ["list", "grid", "wheel", "grid", "list", "wheel", "grid"]) {
    await mode(page, next);
    assert.equal(await selected(page), "01");
  }
  await settle(page);
  await uniqueLinks(page);
  await shot(page, "work-grid");
  const media = item(page, 0).locator("[data-work-media]").first();
  const before = await media.boundingBox();
  const x = before.x + before.width / 2;
  const y = before.y + before.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 231, y - 60, { steps: 9 });
  const during = await media.boundingBox();
  await page.mouse.up();
  assert.ok(during.x > before.x + 90 && during.y < before.y - 20);
  await page.waitForTimeout(900);
  assert.equal(current(page), "/work");
  const copy = page.locator('[data-work-face][aria-hidden="true"]:not([hidden])')
    .filter({ visible: true });
  const idx = await copy.evaluateAll((els) => els.findIndex((el) => {
    const rect = el.getBoundingClientRect();
    return rect.y > 80 && rect.bottom < innerHeight - 80 && rect.x > 0 && rect.right < innerWidth;
  }));
  assert.ok(idx >= 0);
  const path = await copy.nth(idx).evaluate((el) => el.closest("a").pathname);
  await copy.nth(idx).click();
  await page.waitForURL(path);
  await page.locator(".case-back").click();
  await page.waitForURL("/work");
  await waitFocus(page, '.work-index--grid a[href="' + path + '"]');
});

scenario("Work list touch selects before navigation", { ...phone, width: 320, height: 640 }, async (page) => {
  await ready(page, "/id/work");
  await mode(page, "list");
  await settle(page);
  await uniqueLinks(page);
  await shot(page, "work-list-mobile");
  await item(page, 1).tap();
  await page.waitForSelector('[data-project="02"]');
  assert.equal(current(page), "/id/work");
  await item(page, 1).tap();
  await page.waitForURL("/id/work/warehouse-track");
  await page.goBack();
  await page.waitForURL("/id/work");
  await waitFocus(page, '[data-work-item="1"]');
  await mode(page, "grid");
  await settle(page);
  await uniqueLinks(page);
  await shot(page, "work-grid-mobile");
  await page.setViewportSize({ width: 615, height: 350 });
  await page.waitForFunction(() => {
    const card = document.querySelector("[data-work-current]").getBoundingClientRect();
    const dock = document.querySelector(".work-mode-dock").getBoundingClientRect();
    return card.bottom < dock.top && card.top > 54;
  });
  await shot(page, "work-grid-landscape");
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForFunction(() => document.querySelectorAll("[data-work-face]").length === 4);
  await uniqueLinks(page);
  await mode(page, "list");
  assert.equal(await page.locator("[data-work-face]").count(), 4);
  await uniqueLinks(page);
});

scenario("Work grid bends near the pointer and plays one muted preview", { height: 861 }, async (page) => {
  await ready(page, "/work");
  await mode(page, "grid");
  await settle(page);
  const card = page.locator("[data-work-current]");
  const before = await card.boundingBox();
  await page.mouse.move(before.x + before.width / 2, before.y + before.height / 2);
  await page.waitForFunction(() => {
    const clips = document.querySelectorAll("#work-panel video");
    return clips.length === 1 && clips[0].muted && !clips[0].paused && clips[0].currentTime > 0;
  });
  assert.ok((await card.boundingBox()).width > before.width + 5);
  await mode(page, "list");
  await settle(page);
  assert.equal(await page.locator(".work-index [inert]").count(), 0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForFunction(() => !document.querySelector("#work-panel video"));
  await uniqueLinks(page);
});
