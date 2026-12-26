import assert from "node:assert/strict";
import { command, fits, ready, save, scenario, shot } from "./browser.mjs";

scenario("Fallbacks without WebGL and theme inside About", { noGL: true }, async (page) => {
  await ready(page, "/");
  await page.locator('.hero-section[data-building="false"]').waitFor();
  await page.waitForTimeout(700);
  const logo = page.locator(".hero-section .fluid-wordmark__dom");
  await logo.waitFor();
  assert.ok(await logo.evaluate((el) => el.checkVisibility({ opacityProperty: true })));
  await shot(page, "home-no-webgl");
  await ready(page, "/about");
  const desk = page.locator('[data-object="postcard"] [data-open-object]');
  await desk.press("Enter");
  await page.locator("[data-close-object]").waitFor();
  await command(page, "Toggle Theme");
  await page.waitForSelector('html[data-theme="light"]', { state: "attached" });
  await page.locator("[data-close-object]").waitFor();
  await shot(page, "postcard-light");
  await page.keyboard.press("Escape");
  await desk.waitFor();
  await page.reload();
  await ready(page);
  assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
  await shot(page, "desk-light");
});

scenario("Limit renderer downloads to the shelf", {}, async (page) => {
  const report = {};
  const renderer = new Set();
  const checks = [];
  page.on("response", (response) => {
    if (!response.url().includes("/_next/static/") || response.request().resourceType() !== "script") return;
    checks.push(response.text().then((code) => {
      if (code.includes("WebGLRenderer") || code.includes("Empty emblem")) renderer.add(response.url());
    }));
  });
  for (const path of ["/", "/about", "/about/hobby", "/record/eisd-practicum", "/record"]) {
    await ready(page, path);
    if (path === "/record") await page.locator("[data-record-emblem] canvas").waitFor();
    await page.waitForTimeout(350);
    await Promise.all(checks);
    const entries = await page.evaluate(() => performance.getEntriesByType("resource")
      .map(({ name, transferSize }) => ({ name, transferSize })));
    const dynamic = entries.filter(({ name }) => renderer.has(name) || /\/emblems\/.*\.svg/.test(name));
    report[path] = {
      bytes: entries.reduce((total, resource) => total + resource.transferSize, 0),
      dynamic,
      images: entries.filter(({ name }) => name.includes("/media/")),
    };
    save("route-requests", report);
    assert.equal(dynamic.length > 0, path === "/record", path);
    if (path === "/") assert.ok(report[path].images.every(({ name }) => !name.includes("/emblems/")));
  }
});

// A 1440 × 774 display at 200% zoom has 720 × 387 CSS pixels.
scenario("200% reflow emulation on laptop", { width: 720, height: 387, dpr: 2, reduce: true }, async (page) => {
  for (const path of ["/", "/about", "/about/hobby", "/record", "/record/motionlab", "/motionlab", "/work"]) {
    await ready(page, path);
    await fits(page);
    await shot(page, "zoom-" + (path.slice(1).replaceAll("/", "-") || "home"));
    if (path.endsWith("/hobby")) {
      await page.locator("[data-close-hobby]").click();
      await page.waitForURL("/about");
    }
  }
});
