import assert from "node:assert/strict";
import { command, current, fits, hoverPhoto, openSearch, phone, ready, save, scenario, scroll, shot, waitFocus } from "./browser.mjs";

const gallery = "[data-hobby-gallery]";
const full = "[data-hobby-full]";
const trigger = "#hobby-trigger";
const close = "[data-close-hobby]";
const card = (index) => '[data-social-photo="' + index + '"]';
const historyLength = (page) => page.evaluate(() => history.length);
const media = (page) => page.evaluate(() => performance.getEntriesByType("resource")
  .filter((r) => r.name.includes("/media/hobby/"))
  .map((r) => ({ path: new URL(r.name).pathname, bytes: r.transferSize })));

async function deskReturned(page, path, selector = trigger) {
  await page.waitForURL(path);
  await page.locator(gallery).waitFor({ state: "detached" });
  await waitFocus(page, selector);
  assert.equal(await page.locator("[data-desk]").count(), 1);
  assert.equal(await page.locator("html.lenis-stopped, body[data-scroll-locked]").count(), 0);
}

async function checkImage(page, index) {
  const enlarged = page.locator(full + " img");
  await enlarged.waitFor();
  const photo = await enlarged.evaluate(async (image) => {
    await image.decode();
    const rect = image.getBoundingClientRect();
    return {
      alt: image.alt, src: image.currentSrc,
      fits: rect.left >= -1 && rect.right <= innerWidth + 1 && rect.top >= -1 && rect.bottom <= innerHeight + 1,
      uncropped: getComputedStyle(image).objectFit === "contain" ||
        Math.abs(rect.width / rect.height - image.naturalWidth / image.naturalHeight) < 0.01,
    };
  });
  assert.ok(photo.alt && photo.fits && photo.uncropped, JSON.stringify(photo));
  assert.equal(photo.alt, await page.locator(card(index) + " img").getAttribute("alt"));
  return photo.src;
}

for (const [lang, options] of [["en", { width: 1440, height: 774 }], ["id", phone]]) {
  const path = lang === "id" ? "/id/about" : "/about";
  const album = path + "/hobby";

  scenario("Socials fan, viewer and browser history " + lang, options, async (page) => {
    await ready(page, path);
    await scroll(page, trigger);
    assert.equal(await page.locator("#socials img").count(), 7);
    assert.equal(await page.locator("#socials nav a").count(), 3);
    assert.equal(await page.locator("#socials svg > g").count(), 4);
    assert.match(await page.locator("#socials h2").textContent(), /What’s up On socials/i);
    assert.match(await page.locator("#socials footer p").textContent(), /Herky/);
    assert.equal(await page.locator("[data-desk] " + trigger).count(), 0);
    await shot(page, "hobby-pile-" + lang);
    await page.locator("#socials [data-open]").waitFor();
    await page.waitForTimeout(960);
    const desk = await page.locator("[data-desk]").elementHandle();
    const initial = await historyLength(page);
    const before = await media(page);
    const y = await page.evaluate(() => scrollY);
    assert.ok(before.every(({ path }) => path.endsWith("-480.webp")));
    await page.evaluate(() => {
      window.veilEvents = 0;
      addEventListener("rh:veil-reveal", () => window.veilEvents++);
      addEventListener("rh:veil-done", () => window.veilEvents++);
    });
    const press = (selector) => options.touch ? page.locator(selector).tap() : page.locator(selector).click();
    await shot(page, "fan-" + lang);
    await fits(page);
    assert.equal(await page.locator("[data-desk]").count(), 1);
    assert.equal(await page.locator("[data-social-photo]").count(), 7);
    assert.equal(await historyLength(page), initial);
    const fan = await media(page);
    assert.ok(fan.every(({ path }) => !path.endsWith("-1600.webp")));
    if (options.touch) {
      const active = await page.locator(card(3)).boundingBox();
      await page.touchscreen.tap(Math.round(active.x + active.width + 24), Math.round(active.y + active.height / 2));
      await page.locator(card(4) + '[data-position="0"]').waitFor();
      assert.equal(await page.locator(full).count(), 0);
    } else {
      for (let index = 0; index < 7; index++) {
        const button = page.locator(card(index));
        await hoverPhoto(page, index);
        await page.waitForTimeout(350);
        assert.equal(await button.getAttribute("data-current"), "true");
        const photo = await button.locator("img").boundingBox();
        const title = await page.locator("#socials h2").boundingBox();
        assert.ok(photo.y >= title.y + title.height, "Photo must clear title");
        await shot(page, "hover-" + index);
      }
      await page.locator(card(3)).focus();
      await page.keyboard.press("ArrowRight");
      await waitFocus(page, card(4));
    }
    if (options.touch) {
      await page.locator(card(4)).evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
      const rect = await page.locator(card(4)).boundingBox();
      await page.touchscreen.tap(rect.x + rect.width / 2, rect.y + rect.height / 2);
    } else await page.keyboard.press("Enter");
    const selectedUrl = album + "?photo=camera-mirror";
    await page.waitForURL(selectedUrl);
    await page.locator(gallery).waitFor();
    await page.waitForTimeout(550);
    await checkImage(page, 4);
    assert.equal(await page.locator(gallery + " p").count(), 0);
    assert.ok(await page.locator(gallery).evaluate((el) => el.contains(document.activeElement)));
    await page.mouse.wheel(0, 450);
    await page.waitForTimeout(150);
    assert.equal(await page.evaluate(() => scrollY), y);
    await shot(page, "full-" + lang);
    await openSearch(page);
    await page.keyboard.press("Escape");
    await page.locator(".cmdk-dialog").waitFor({ state: "detached" });
    assert.equal(current(page), album);
    save("hobby-" + lang, { before, fan, enlarged: await media(page) });
    assert.equal(await historyLength(page), initial + 1);
    assert.equal(current(page), album);
    if (options.touch) await press(close);
    else await page.keyboard.press("Escape");
    await deskReturned(page, path, card(4));
    assert.equal(await page.evaluate(() => scrollY), y);
    await page.goForward();
    await page.waitForURL(selectedUrl);
    await page.locator(gallery).waitFor();
    await page.goBack();
    await deskReturned(page, path, card(4));
    assert.ok(await desk.evaluate((el) => el === document.querySelector("[data-desk]")));
    assert.equal(await page.evaluate(() => window.veilEvents), 0);
    assert.equal(await page.evaluate(() => scrollY), y);
    await page.mouse.wheel(0, 450);
    await page.waitForFunction((y) => scrollY > y, y);
  });

  scenario("Socials direct link, reload and all seven photos " + lang, { ...options, reduce: true }, async (page) => {
    let requests = 0;
    await page.route("**/api/spotify", (route) => {
      requests++;
      return route.fulfill({ json: { status: "unavailable" } });
    });
    await ready(page, album);
    await page.locator(gallery).waitFor();
    await page.reload();
    await ready(page);
    await page.locator(gallery).waitFor();
    const initial = await historyLength(page);
    assert.equal(await page.locator("[data-desk]").count(), 1);
    const seen = new Set();
    for (let index = 0; index < 7; index++) {
      const next = (index + 3) % 7;
      if (options.touch && index) {
        await page.locator(card(next)).tap();
        await page.locator(card(next) + '[data-position="0"]').waitFor();
      }
      if (options.touch) await page.locator(card(next)).tap();
      else await page.locator(card(next)).press("Enter");
      seen.add(await checkImage(page, next));
      await page.keyboard.press("Escape");
      await waitFocus(page, card(next));
    }
    assert.equal(seen.size, 7);
    assert.equal(requests, 0, "Hidden desk must not poll Spotify");
    await page.locator(close).click();
    await deskReturned(page, path);
    assert.equal(await historyLength(page), initial);
  });
}

scenario("Socials language, theme, fast Escape and ten cycles", { reduce: true }, async (page) => {
  await ready(page, "/about");
  await command(page, "Socials");
  await page.locator(gallery).waitFor();
  await command(page, "Toggle Theme");
  await page.waitForSelector('html[data-theme="light"]', { state: "attached" });
  await shot(page, "hobby-light");
  await command(page, "Switch Language");
  await page.waitForURL("/id/about/hobby");
  await page.locator(gallery).waitFor();
  await page.keyboard.press("Escape");
  await deskReturned(page, "/id/about");
  const session = await page.context().newCDPSession(page);
  const samples = [];
  for (let n = 0; n < 10; n++) {
    await page.locator(trigger).click();
    await page.locator(gallery).waitFor();
    if (n === 0) {
      await page.locator(full).waitFor();
      await page.goBack();
    } else await page.keyboard.press("Escape");
    await deskReturned(page, "/id/about");
    if ([0, 4, 9].includes(n)) {
      await session.send("HeapProfiler.collectGarbage");
      samples.push({ cycle: n + 1, ...await session.send("Runtime.getHeapUsage"), ...await session.send("Memory.getDOMCounters") });
    }
  }
  save("hobby-cycles", samples);
});

scenario("Socials narrow screen with a failed image", {
  ...phone, width: 320, height: 700, expectedError: /ERR_FAILED/,
}, async (page) => {
  await page.route("**/media/hobby/golf-swing-*.webp", (route) => route.abort("failed"));
  await ready(page, "/about/hobby");
  await page.locator(gallery + " [data-error]").first().waitFor();
  await fits(page);
  await shot(page, "hobby-missing");
  await page.locator(close).tap();
  await deskReturned(page, "/about");
});
