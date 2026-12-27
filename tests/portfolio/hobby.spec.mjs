import assert from "node:assert/strict";
import { command, current, fits, openSearch, phone, ready, save, scenario, scroll, shot, waitFocus } from "./browser.mjs";

const gallery = "[data-hobby-gallery]";
const full = "[data-hobby-full]";
const trigger = "#hobby-trigger";
const close = "[data-close-hobby]";
const card = (index) => '[data-hobby-photo="' + index + '"]';
const historyLength = (page) => page.evaluate(() => history.length);
const media = (page) => page.evaluate(() => performance.getEntriesByType("resource")
  .filter((r) => r.name.includes("/media/hobby/"))
  .map((r) => ({ path: new URL(r.name).pathname, bytes: r.transferSize })));

async function deskReturned(page, path) {
  await page.waitForURL(path);
  await page.locator(gallery).waitFor({ state: "detached" });
  await waitFocus(page, trigger);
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

  scenario("Hobby fan, viewer and browser history " + lang, options, async (page) => {
    await ready(page, path);
    await scroll(page, trigger);
    assert.equal(await page.locator(trigger + " img").count(), 7);
    assert.equal(await page.locator("[data-desk] " + trigger).count(), 0);
    assert.ok(await page.locator(trigger).evaluate((el) => {
      const rect = el.getBoundingClientRect();
      return document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)
        ?.getAttribute("data-photo-id") === "golf-swing";
    }));
    await shot(page, "hobby-pile-" + lang);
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
    await press(trigger);
    await page.waitForURL(album);
    await page.locator(gallery).waitFor();
    await page.waitForTimeout(900);
    await shot(page, "fan-" + lang);
    await fits(page);
    assert.equal(await page.locator("[data-desk]").count(), 1);
    assert.equal(await page.locator("[data-hobby-photo]").count(), 7);
    assert.match(await page.locator(gallery + " [aria-live]").innerText(), /4 \/ 7/);
    assert.ok(await page.locator(gallery).evaluate((el) => el.contains(document.activeElement)));
    assert.equal(await historyLength(page), initial + 1);
    await page.mouse.wheel(0, 450);
    await page.waitForTimeout(150);
    assert.equal(await page.evaluate(() => scrollY), y);
    const fan = await media(page);
    assert.ok(fan.every(({ path }) => !path.endsWith("-1600.webp")));
    await openSearch(page);
    await page.keyboard.press("Escape");
    await page.locator(".cmdk-dialog").waitFor({ state: "detached" });
    assert.equal(current(page), album);
    if (options.touch) {
      const active = await page.locator(card(3)).boundingBox();
      await page.touchscreen.tap(Math.round(active.x + active.width + 24), Math.round(active.y + active.height / 2));
      await page.locator(card(4) + '[data-position="0"]').waitFor();
      assert.equal(await page.locator(full).count(), 0);
    } else {
      for (let index = 0; index < 7; index++) {
        const button = page.locator(card(index));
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
        await page.waitForTimeout(350);
        assert.equal(await button.getAttribute("data-current"), "true");
        const photo = await button.locator("img").boundingBox();
        const title = await page.locator(gallery + " h2").boundingBox();
        assert.ok(photo.y >= title.y + title.height, "Photo must clear title");
        await shot(page, "hover-" + index);
      }
      await page.locator(card(3)).focus();
      await page.keyboard.press("ArrowRight");
      await waitFocus(page, card(4));
    }
    if (options.touch) await press(card(4));
    else await page.keyboard.press("Enter");
    await checkImage(page, 4);
    await shot(page, "full-" + lang);
    save("hobby-" + lang, { before, fan, enlarged: await media(page) });
    assert.equal(await historyLength(page), initial + 1);
    assert.equal(current(page), album);
    if (options.touch) await press(close);
    else await page.keyboard.press("Escape");
    await page.locator(full).waitFor({ state: "detached" });
    await waitFocus(page, card(4));
    await page.keyboard.press("Escape");
    await deskReturned(page, path);
    assert.equal(await page.evaluate(() => scrollY), y);
    await page.goForward();
    await page.waitForURL(album);
    await page.locator(gallery).waitFor();
    await page.goBack();
    await deskReturned(page, path);
    assert.ok(await desk.evaluate((el) => el === document.querySelector("[data-desk]")));
    assert.equal(await page.evaluate(() => window.veilEvents), 0);
    assert.equal(await page.evaluate(() => scrollY), y);
    await page.mouse.wheel(0, 450);
    await page.waitForFunction((y) => scrollY > y, y);
  });

  scenario("Hobby direct link, reload and all seven photos " + lang, { ...options, reduce: true }, async (page) => {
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
      if (options.touch) {
        if (!index) {
          for (let n = 0; n < 3; n++) await page.locator("[data-hobby-prev]").tap();
        } else await page.locator("[data-hobby-next]").tap();
        await page.locator(card(index)).tap();
      } else await page.locator(card(index)).press("Enter");
      seen.add(await checkImage(page, index));
      await page.keyboard.press("Escape");
      await waitFocus(page, card(index));
    }
    assert.equal(seen.size, 7);
    assert.equal(requests, 0, "Hidden desk must not poll Spotify");
    await page.locator(close).click();
    await deskReturned(page, path);
    assert.equal(await historyLength(page), initial);
  });
}

scenario("Hobby language, theme, fast Escape and ten cycles", { reduce: true }, async (page) => {
  await ready(page, "/about");
  await command(page, "Hobby");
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
      await page.locator(card(3)).press("Enter");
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

scenario("Hobby narrow screen with a failed image", {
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
