import assert from "node:assert/strict";
import { command, current, fits, phone, ready, scenario, scroll, shot } from "./browser.mjs";

const fan = "#socials [data-open]";
const cards = "#socials [data-social-photo]";
const center = '[data-social-photo="3"]';

async function waitForFan(page) {
  await page.locator(fan).waitFor();
  await page.waitForFunction(selector => document.querySelector(selector)
    ?.getAnimations({ subtree: true }).every(animation => animation.playState === "finished"), fan);
}

for (const [lang, options] of [["en", { width: 1440, height: 774 }], ["id", phone]]) {
  const path = lang === "id" ? "/id/about" : "/about";

  scenario("Socials spreads seven display-only photos " + lang, options, async page => {
    await ready(page, path);
    await scroll(page, center);
    await waitForFan(page);
    await fits(page);
    await shot(page, "fan-" + lang);
    assert.equal(await page.locator("#socials svg > g").count(), 4);
    assert.match(await page.locator("#socials h2").textContent(), /What’s up On socials/i);
    assert.match(await page.locator("#socials footer p").textContent(), /Herky/);
    assert.deepEqual(await page.locator("#socials nav a[href^='https://']").allTextContents(),
      ["Instagram", "LinkedIn", "GitHub"]);
    assert.equal(await page.locator(fan + " :is(a, button, [tabindex], [role=button], [aria-haspopup])").count(), 0);

    const photos = await page.locator(cards).evaluateAll(async items => {
      await Promise.all(items.map(el => el.querySelector("img").decode()));
      return items.map(el => {
        const img = el.querySelector("img");
        const rect = el.getBoundingClientRect();
        const y = Math.round(rect.top + rect.height / 2);
        const points = [];
        for (let x = Math.ceil(rect.left); x < rect.right; x += 2) {
          if (el.contains(document.elementFromPoint(x, y))) points.push(x);
        }
        return {
          alt: img.alt, cursor: getComputedStyle(el).cursor, tabIndex: el.tabIndex,
          x: points[Math.floor(points.length / 2)], y,
          fits: rect.left >= -1 && rect.right <= innerWidth + 1,
        };
      });
    });
    assert.equal(photos.length, 7);
    const state = () => page.evaluate(() => [location.href, history.length, scrollY]);
    const before = await state();
    for (const photo of photos) {
      assert.ok(photo.alt && photo.fits && photo.x && photo.tabIndex < 0, JSON.stringify(photo));
      assert.doesNotMatch(photo.cursor, /pointer|zoom|grab/);
      if (options.touch) await page.touchscreen.tap(photo.x, photo.y);
      else await page.mouse.click(photo.x, photo.y);
    }
    assert.deepEqual(await state(), before);
    assert.equal(await page.getByRole("dialog").count(), 0);
    assert.equal(await page.locator("html.lenis-stopped, body[data-scroll-locked]").count(), 0);
    if (options.touch) await page.keyboard.press("PageDown");
    else await page.mouse.wheel(0, 320);
    await page.waitForFunction(y => scrollY > y, before[2]);
  });

  scenario("Old album links lead to the inline Socials section " + lang, { ...options, reduce: true }, async page => {
    await ready(page, path + "/hobby?photo=golf-swing");
    assert.equal(current(page), path);
    assert.equal(new URL(page.url()).hash, "#socials");
    await waitForFan(page);
    await page.reload();
    await ready(page);
    await waitForFan(page);
    assert.equal(await page.locator("[data-desk]").count(), 1);
    assert.equal(await page.getByRole("dialog").count(), 0);
    assert.equal(await page.locator(cards).count(), 7);
    assert.equal(await page.locator(fan).evaluate(el => el.getAnimations({ subtree: true }).length), 0);
  });
}

scenario("Socials command stays on About and respects language and theme", { reduce: true }, async page => {
  await ready(page, "/about");
  await command(page, "Socials");
  await waitForFan(page);
  assert.equal(current(page), "/about");
  await command(page, "Toggle Theme");
  await page.waitForSelector('html[data-theme="light"]', { state: "attached" });
  await shot(page, "hobby-light");
  await command(page, "Switch Language");
  await page.waitForURL("/id/about");
  await command(page, "Media sosial");
  await waitForFan(page);
  assert.equal(current(page), "/id/about");
  await fits(page);
});

scenario("Socials narrow screen with a failed image", {
  ...phone, width: 320, height: 700, expectedError: /ERR_FAILED/,
}, async page => {
  await page.route("**/media/hobby/golf-swing-*.webp", route => route.abort("failed"));
  await ready(page, "/about");
  await scroll(page, center);
  await page.locator(center + " [data-error]").waitFor();
  await waitForFan(page);
  await fits(page);
  await shot(page, "hobby-missing");
});

scenario("The stack meets in the middle, opens, and makes room for the hovered photo", {
  width: 1512, height: 861,
}, async page => {
  await ready(page, "/about");
  const position = async top => page.locator(center).evaluate((photo, top) => {
    const y = photo.parentElement.getBoundingClientRect().top;
    scrollTo(0, scrollY + y - top);
  }, top);
  const bounds = () => page.locator(cards).evaluateAll(nodes => nodes.map(el => {
    const { left, top, width, height } = el.getBoundingClientRect();
    return { x: left + width / 2, y: top + height / 2, width, height };
  }));
  await position(625);
  await page.locator("#socials[data-entered]").waitFor();
  assert.equal(await page.locator(fan).count(), 0);
  const stack = await bounds();
  assert.ok(stack.every(card => Math.abs(card.x - stack[3].x) < 1));
  await position(145);
  await waitForFan(page);
  const rest = await bounds();
  assert.ok(rest[6].x - rest[0].x > 2.9 * rest[3].width);

  for (const i of [2, 5, 0, 3]) {
    const point = await page.locator(cards).nth(i).evaluate(card => {
      const { left, right, top, height } = card.getBoundingClientRect();
      const y = Math.round(top + height / 2);
      const exposed = [];
      for (let x = Math.ceil(left); x < right; x += 3) {
        if (card.contains(document.elementFromPoint(x, y))) exposed.push(x);
      }
      return { x: exposed[Math.floor(exposed.length / 2)], y };
    });
    await page.mouse.move(point.x, point.y);
    await page.locator(cards).nth(i).and(page.locator("[data-raised]")).waitFor();
    await waitForFan(page);
    const active = await bounds();
    assert.ok(active[i].y < rest[i].y - 15 && active[i].height > rest[i].height);
    if (i !== 3) {
      assert.ok((active[3].x - rest[3].x) * Math.sign(3 - i) > rest[3].width * .32);
    }
    await page.mouse.move(15, 490);
    await waitForFan(page);
    assert.equal(await page.locator("#socials [data-raised]").count(), 0);
    assert.ok((await bounds()).every((card, index) => Math.abs(card.x - rest[index].x) < 1));
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.mouse.move(rest[3].x, rest[3].y);
  assert.equal(await page.locator("#socials [data-raised]").count(), 0);
  await fits(page);
});
