import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fits, focused, openSearch, out, phone, ready, save, scenario, scroll, shot } from "./browser.mjs";

const stack = [
  "Laravel 11 & 12", "PHP 8.2+", "MySQL", "DDL/DML, Joins, Triggers, Procedures",
  "Livewire 3 & Volt", "Midtrans PHP SDK (prototype)", "Tailwind CSS", "Vite", "Git Branching",
  "GitHub Collaboration", "Flutter (team MVP sync)", "Figma & PRD", "Remotion (React video)",
  "Claude Code (for Remotion)", "CapCut (campaign editing)", "Jira", "Slack",
];

for (const prefix of ["", "/id"]) {
  const lang = prefix ? "id" : "en";
  const path = prefix + "/about";
  const size = prefix ? phone : { width: 1512, height: 861 };
  scenario("stack " + lang, { ...size, reduce: true }, async (page) => {
    await ready(page, path);
    await scroll(page, ".about-stack-section", "start");
    const key = "stack-" + lang + "-" + size.width;
    const section = page.locator(".about-stack-section");
    const result = await section.evaluate((el) => ({
      record: el.querySelector("a").pathname,
      titles: [...el.querySelectorAll("h2,h3")].map((e) => e.textContent),
      pills: [...el.querySelectorAll(".stack-pill")].map((pill) => ({
        name: pill.textContent, icon: pill.querySelector("svg")?.outerHTML,
        x: pill.offsetLeft, width: pill.offsetWidth, height: pill.offsetHeight,
      })),
    }));
    save(key, result);
    await section.screenshot({ path: join(out, key + ".png") });
    assert.equal(result.record, prefix + "/record");
    assert.equal(result.titles.length, 4);
    assert.deepEqual(result.pills.map((pill) => pill.name), stack);
    assert.ok(result.pills.every((pill) => pill.icon));
    if (process.env.QA_BASELINE) {
      const file = join(process.env.QA_BASELINE, key + ".json");
      assert.ok(existsSync(file), file);
      assert.deepEqual(result, JSON.parse(readFileSync(file, "utf8")));
    }
    await fits(page);
  });

  scenario("desk " + lang, size, async (page) => {
    await page.route("**/api/spotify", (route) => route.fulfill({ json: { status: "unavailable" } }));
    await page.route("**/api/github", (route) => route.fulfill({ json: { days: null } }));
    await ready(page, path);
    const trigger = (name) => page.locator('[data-object="' + name + '"] [data-open-object]');
    const press = (target) => size.touch ? target.tap() : target.click();
    const exit = page.locator("[data-close-object]");
    const location = () => page.evaluate(() => [document.URL, history.length, window.scrollY]);
    assert.equal(await page.locator("[data-portrait-stage], .about-story").count(), 0);
    assert.doesNotMatch(await page.locator("body").innerText(), /color wave|particle portrait/i);
    assert.equal(await page.locator("[data-month]").count(), 108);
    assert.equal(await page.locator("[data-desk] [inert] [data-open-panel]").count(), 3);
    assert.equal(await page.locator("[data-desk] [inert] [data-open-panel]").first().evaluate((button) => {
      button.focus();
      return document.activeElement === button;
    }), false);
    await shot(page, "desk-" + lang);
    if (!size.touch) {
      const rect = await trigger("postcard").boundingBox();
      const x = rect.x + rect.width / 2;
      const y = rect.y + rect.height / 2;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + 60, y + 45, { steps: 12 });
      await page.mouse.up();
      assert.equal(await exit.count(), 0, "drag must not open an object");
    }
    for (const name of ["postcard", "activity", "vinyl"]) {
      await trigger(name).scrollIntoViewIfNeeded();
      const initial = await location();
      if (name === "postcard") {
        const label = await page.locator('[data-open-panel="letter"]').boundingBox();
        const point = [label.x + label.width / 2, label.y + label.height / 2];
        if (size.touch) await page.touchscreen.tap(...point);
        else await page.mouse.click(...point);
      } else if (size.touch) await press(trigger(name));
      else await trigger(name).press(name === "activity" ? "Space" : "Enter");
      await exit.waitFor();
      await page.waitForTimeout(820);
      assert.deepEqual((await location()).slice(0, 2), initial.slice(0, 2));
      await shot(page, name + "-" + lang);
      if (name === "postcard") {
        assert.equal(await page.locator("[data-panel]").count(), 0);
        assert.ok(await focused(page.locator('[data-open-panel="letter"]')));
        const hrefs = await page.locator('[data-object="postcard"] a').evaluateAll((a) => a.map((e) => e.href));
        for (const dest of ["github.com", "linkedin.com", "instagram.com", "mailto:", ".pdf"]) {
          assert.ok(hrefs.some((href) => href.includes(dest)), dest);
        }
        for (const panel of ["letter", "experience", "awards"]) {
          const open = page.locator('[data-open-panel="' + panel + '"]');
          await press(open);
          const overlay = page.locator('[data-panel="' + panel + '"]');
          await overlay.waitFor();
          await page.keyboard.press("Tab");
          await page.waitForTimeout(450);
          await shot(page, panel + "-" + lang);
          assert.match(await overlay.innerText(), { letter: /Telkom/i, experience: /EISD/i, awards: /MotionHack/i }[panel]);
          assert.deepEqual((await location()).slice(0, 2), initial.slice(0, 2));
          if (panel === "letter") {
            await openSearch(page);
            await page.keyboard.press("Escape");
            await page.locator(".cmdk-dialog").waitFor({ state: "detached" });
            assert.ok(await overlay.isVisible());
          }
          if (size.touch) await press(page.locator("[data-close-panel]"));
          else await page.keyboard.press("Escape");
          await overlay.waitFor({ state: "detached" });
          await page.waitForTimeout(100);
          assert.ok(await focused(open), panel);
        }
      } else if (name === "activity") {
        await press(page.getByRole("button", { name: /^EISD/ }));
        const roles = page.locator('[data-object="activity"] a');
        assert.equal(await roles.count(), 2);
        assert.match(await roles.last().innerText(), /Company Visit/);
        assert.equal(await roles.first().getAttribute("href"), prefix + "/record/eisd-practicum");
        assert.equal(await roles.last().getAttribute("href"), prefix + "/record/eisd-hrd");
        const toggle = page.locator("[data-activity-toggle]");
        const before = await toggle.getAttribute("aria-pressed");
        assert.match(before, /^(true|false)$/);
        await press(toggle);
        await page.locator('[data-calendar="disconnected"]').waitFor();
        assert.notEqual(await toggle.getAttribute("aria-pressed"), before);
        await press(page.getByRole("button", { name: prefix ? "Organisasi" : "Organizations" }));
        assert.equal(await toggle.getAttribute("aria-pressed"), before);
      } else {
        const link = page.locator('[data-spotify="unavailable"] [data-spotify-link]');
        assert.equal(await link.getAttribute("href"), "https://open.spotify.com/user/31ijqr5vpsguucd246mtirwspacu");
        assert.equal(await page.locator("[data-spotify] button, [data-spotify] audio").count(), 0);
      }
      if (size.touch) await press(exit);
      else await page.keyboard.press("Escape");
      await trigger(name).waitFor();
      await page.waitForTimeout(800);
      assert.ok(await focused(trigger(name)), name);
      assert.deepEqual(await location(), initial);
      await fits(page);
    }
  });
}

for (const width of [320, 1059, 1060, 1512]) {
  scenario("Postcard layers and outside click at " + width, { width, height: 861, reduce: true }, async (page) => {
    await ready(page, "/about");
    const card = page.locator('[data-object="postcard"] [data-open-object]');
    const rect = await card.boundingBox();
    if (width === 1512) {
      assert.ok(Math.abs(rect.width - 646) < 6);
      assert.ok(Math.abs(rect.y - 252) < 8);
    }
    await fits(page);
    await shot(page, "desk-" + width);
    await card.press("Enter");
    const letter = page.locator('[data-open-panel="letter"]');
    await page.waitForFunction(() => document.activeElement?.matches('[data-open-panel="letter"]'));
    await letter.press("Enter");
    const panel = page.locator('[data-panel="letter"]');
    await panel.waitFor();
    await panel.locator("p").first().click();
    assert.ok(await panel.isVisible());
    await page.mouse.click(4, 4);
    await panel.waitFor({ state: "detached" });
    assert.ok(await focused(letter));
    await page.mouse.click(4, 4);
    await card.waitFor();
    await fits(page);
  });
}

scenario("Calendar states and public contribution counts", {
  reduce: true, expectedError: /429|503/,
}, async (page) => {
  const days = [{ date: "2026-12-22", count: 0 }, { date: "2026-12-23", count: 3 }];
  let reply;
  await page.route("**/api/github", (route) => route.fulfill(reply));
  await ready(page, "/about");
  await page.locator('[data-object="activity"] [data-open-object]').click();
  for (const [state, response] of [
    ["limited", { status: 429 }], ["failed", { status: 503 }], ["empty", { json: { days: [] } }],
    ["ready", { json: { days } }],
  ]) {
    reply = response;
    await page.locator("[data-activity-toggle]").click();
    const calendar = page.locator('[data-calendar="' + state + '"]');
    await calendar.waitFor();
    assert.match(await calendar.locator("a").getAttribute("href"), /github.com\/herkkyy/);
    if (state === "ready") {
      assert.equal(await calendar.locator("[data-count]").first().getAttribute("data-count"), "0");
      assert.match(await calendar.locator("p").innerText(), /3 contributions/);
    }
    await page.getByRole("button", { name: "Organizations" }).click();
  }
});

scenario("Spotify status uses only the current or recent track", { reduce: true }, async (page) => {
  const track = { title: "Fixture", artist: "Artist", url: "https://open.spotify.com/track/fixture" };
  let status;
  await page.route("**/api/spotify", (route) => route.fulfill({ json: { status, track } }));
  for (status of ["playing", "recent"]) {
    await ready(page, "/about");
    const info = page.locator('[data-spotify="' + status + '"]');
    await info.waitFor();
    assert.equal(await info.locator("a").getAttribute("href"), track.url);
    assert.match(await info.innerText(), status === "playing" ? /Now playing/ : /Last played/);
    assert.equal(await info.locator("[data-playing]").getAttribute("data-playing"), String(status === "playing"));
  }
});

scenario("Vinyl keeps one renderer while moving and responds to the pointer", { height: 861 }, async (page) => {
  const track = { title: "Fixture", artist: "Artist", url: "https://open.spotify.com/track/fixture",
    progressMs: 58_000, durationMs: 150_000 };
  await page.route("**/api/spotify", route => route.fulfill({ json: { status: "playing", track } }));
  await ready(page, "/about");
  const selector = "[data-playing=true] canvas";
  const canvas = page.locator(selector);
  await canvas.waitFor();
  const original = await canvas.elementHandle();
  const trigger = page.locator('[data-object="vinyl"] [data-open-object]');
  const screen = page.locator("[data-deck-screen]");
  const transform = () => screen.evaluate(el => getComputedStyle(el).transform);
  await page.waitForTimeout(1500);
  const rest = await transform();
  await shot(page, "desk-settled");
  await trigger.press("Enter");
  await page.locator("[data-close-object]").waitFor();
  await page.waitForTimeout(1350);
  const raised = await transform();
  assert.notEqual(rest, raised);
  assert.ok(await original.evaluate(el => el.isConnected));
  const bounds = await canvas.boundingBox();
  await page.mouse.move(bounds.x + bounds.width * .85, bounds.y + bounds.height * .2);
  await page.waitForTimeout(450);
  assert.notEqual(raised, await transform());
  await shot(page, "vinyl-playing");
  await page.keyboard.press("Escape");
  await trigger.waitFor();
  assert.ok(await original.evaluate(el => el.isConnected));
  assert.equal(await canvas.count(), 1);
  await original.dispose();
});
