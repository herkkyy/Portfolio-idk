import assert from "node:assert/strict";
import { command, fits, ready, save, scenario, shot } from "./browser.mjs";

scenario("Fallbacks without WebGL and theme inside About", { noGL: true }, async (page) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "gpu", { value: undefined }));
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
  assert.equal(await page.locator("[data-spotify] canvas").count(), 0);
  await page.locator("[data-playing] > div").first().waitFor();
  await shot(page, "desk-light");
});

scenario("Only the desk and shelf load their own 3D scenes", {}, async (page) => {
  const report = {};
  const renderer = new Set();
  const turntable = new Set();
  const checks = [];
  page.on("response", (response) => {
    if (!response.ok() || !response.url().includes("/_next/static/") || response.request().resourceType() !== "script") return;
    checks.push(response.text().then((code) => {
      if (code.includes("Empty emblem")) renderer.add(response.url());
      if (code.includes("No graphics context")) turntable.add(response.url());
    }));
  });
  for (const path of ["/", "/about", "/about/hobby", "/record/eisd-practicum", "/record"]) {
    await ready(page, path);
    if (path === "/record") await page.locator("[data-record-emblem] canvas").waitFor();
    if (path === "/about") await page.locator("[data-renderer] canvas").waitFor();
    await page.waitForTimeout(350);
    await Promise.all(checks);
    const entries = await page.evaluate(() => performance.getEntriesByType("resource")
      .map(({ name, transferSize }) => ({ name, transferSize })));
    const emblems = entries.filter(({ name }) => renderer.has(name) || /\/emblems\/.*\.svg/.test(name));
    const vinyl = entries.filter(({ name }) => turntable.has(name));
    report[path] = {
      bytes: entries.reduce((total, resource) => total + resource.transferSize, 0),
      dynamic: [...emblems, ...vinyl],
      images: entries.filter(({ name }) => name.includes("/media/")),
    };
    save("route-requests", report);
    assert.equal(emblems.length > 0, path === "/record", path);
    assert.equal(vinyl.length > 0, path === "/about", path);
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

scenario("Changing motion preferences releases and restores Lenis and the vinyl", {}, async (page) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "gpu", { value: undefined }));
  await ready(page, "/about");
  const vinyl = page.locator('[data-renderer="webgl2"] canvas');
  await vinyl.waitFor();
  await page.locator("html.lenis").waitFor();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForSelector("html:not(.lenis)", { state: "attached" });
  await vinyl.waitFor({ state: "detached" });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await vinyl.waitFor();
  await page.locator("html.lenis").waitFor();
  assert.equal(await page.locator("[data-spotify] canvas").count(), 1);
  await vinyl.evaluate((el) => el.getContext("webgl2").getExtension("WEBGL_lose_context").loseContext());
  await vinyl.waitFor({ state: "detached" });
  await page.locator("[data-playing] > div").first().waitFor();
  await shot(page, "vinyl-context-loss");
});

scenario("Paper stays printed and the pointer trail clears in both themes", { dpr: 2 }, async (page) => {
  await ready(page, "/about");
  const paper = page.locator(".paper-clip-box");
  const canvas = page.locator(".paper-ripple-canvas canvas");
  await canvas.waitFor();
  for (const theme of ["dark", "light"]) {
    if (theme === "light") await command(page, "Toggle Theme");
    await page.locator('html[data-theme="' + theme + '"]').waitFor();
    assert.match(await paper.evaluate((el) => getComputedStyle(el, "::before").backgroundImage), /radial-gradient/);
    await page.mouse.move(120, 145);
    await page.mouse.move(485, 260, { steps: 16 });
    await shot(page, "paper-wake-" + theme);
    await page.waitForTimeout(2100);
    await shot(page, "paper-rest-" + theme);
  }
});
