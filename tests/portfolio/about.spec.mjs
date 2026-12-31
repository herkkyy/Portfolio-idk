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
    await page.locator('[data-desk] [data-source="github"]').waitFor();
    assert.equal(await page.locator("[data-month]").count(), 0);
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
        assert.ok(!hrefs.some((href) => href.endsWith(".pdf")));
        for (const dest of ["github.com", "linkedin.com", "instagram.com", "mailto:"]) {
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
        const toggle = page.locator("[data-activity-toggle]");
        await page.locator('[data-calendar="disconnected"]').waitFor();
        assert.equal(await toggle.getAttribute("aria-label"), prefix ? "Organisasi" : "Organizations");
        await press(toggle);
        assert.equal(await toggle.getAttribute("aria-label"), "GitHub");
        assert.equal(await page.locator("[data-month]").count(), 108);
        await press(page.getByRole("button", { name: /^EISD/ }));
        const roles = page.locator('[data-object="activity"] a');
        assert.equal(await roles.count(), 2);
        assert.match(await roles.last().innerText(), /Company Visit/);
        assert.equal(await roles.first().getAttribute("href"), prefix + "/record/eisd-practicum");
        assert.equal(await roles.last().getAttribute("href"), prefix + "/record/eisd-hrd");
        assert.equal(await toggle.getAttribute("aria-label"), "GitHub");
        await press(toggle);
        await page.locator('[data-calendar="disconnected"]').waitFor();
        assert.equal(await toggle.getAttribute("aria-label"), prefix ? "Organisasi" : "Organizations");
        await press(toggle);
        assert.ok(await page.getByRole("button", { name: /^EISD/, pressed: true }).isVisible());
      } else {
        const link = page.locator('[data-spotify="unavailable"] [data-spotify-link]');
        assert.equal(await link.getAttribute("href"), "https://open.spotify.com/user/31ijqr5vpsguucd246mtirwspacu");
        assert.doesNotMatch(await link.innerText(), /spotify/i);
        assert.match(await link.innerText(), /radio::offline/i);
        assert.equal(await page.locator("[data-spotify] button, [data-spotify] audio").count(), 0);
      }
      if (size.touch) await press(exit);
      else await page.keyboard.press("Escape");
      await trigger(name).waitFor();
      if (name === "activity") {
        const preview = page.locator('[data-slot="activity"] [data-source="roles"]');
        assert.match(await preview.locator('[aria-pressed="true"]').textContent(), /EISD/);
        await page.waitForFunction(() => document.activeElement?.closest('[data-slot="activity"]'));
        if (size.touch) await press(trigger(name));
        else await trigger(name).press("Space");
        await page.waitForTimeout(820);
        assert.ok(await page.getByRole("button", { name: /^EISD/, pressed: true }).isVisible());
        await press(exit);
        await trigger(name).waitFor();
      }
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

scenario("Interrupted postcard and calendar lifts blend into the resting stack", { height: 861 }, async page => {
  await page.route("**/api/github", route =>
    route.fulfill({ json: { days: [{ date: "2026-12-23", count: 9 }] } }));
  await ready(page, "/about");
  await page.locator('[data-calendar="ready"]').waitFor();
  for (const item of ["postcard", "activity"]) {
    const trigger = page.locator(`[data-slot="${item}"] [data-open-object]`);
    await trigger.press("Enter");
    await page.locator("[data-close-object]").waitFor();
    const trace = await page.evaluate(async item => {
      const focus = document.querySelector(`[role="dialog"] [data-object="${item}"]`);
      const slot = document.querySelector(`[data-slot="${item}"]`);
      const frame = () => new Promise(requestAnimationFrame);
      await frame();
      await frame();
      document.querySelector("[data-close-object]").click();
      let blend = false;
      let blank = false;
      const start = performance.now();
      while (focus.isConnected && performance.now() - start < 2500) {
        const alpha = Number(getComputedStyle(focus).opacity);
        const preview = slot.querySelector("[data-object]");
        const visible = preview && getComputedStyle(preview).visibility === "visible";
        if (visible && alpha > .05 && alpha < .95) blend = true;
        if (!visible && alpha < .1) blank = true;
        await frame();
      }
      return { blend, blank };
    }, item);
    assert.deepEqual(trace, { blend: true, blank: false });
    await trigger.waitFor();
    assert.equal(await page.locator(`[data-object="${item}"]`).count(), 1);
  }
});

scenario("Calendar states and public contribution counts", {
  reduce: true, expectedError: /429|503/,
}, async (page) => {
  const days = [{ date: "2026-12-22", count: 0 }, { date: "2026-12-23", count: 3 }];
  let reply = { json: { days: null } };
  await page.route("**/api/github", (route) => route.fulfill(reply));
  await ready(page, "/about");
  await page.locator('[data-object="activity"] [data-open-object]').click();
  await page.locator('[data-calendar="disconnected"]').waitFor();
  await page.locator("[data-activity-toggle]").click();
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

scenario("Organization and selection survive opening a record and returning", { reduce: true }, async page => {
  await ready(page, "/about");
  const trigger = page.locator('[data-object="activity"] [data-open-object]');
  await trigger.click();
  await page.getByRole("button", { name: "Organizations" }).click();
  await page.getByRole("button", { name: /^CCI/ }).click();
  await page.locator('[data-object="activity"] a[href="/record/cci"]').click();
  await page.waitForURL("/record/cci");
  await page.goBack();
  await page.waitForURL("/about");
  await trigger.click();
  await page.getByRole("button", { name: /^CCI/, pressed: true }).waitFor();
});

for (const width of [320, 390, 1512]) {
  scenario("GitHub calendar on the desk and in focus at " + width, {
    width, height: 861, reduce: true, touch: width < 600,
  }, async (page) => {
    const days = Array.from({ length: 154 }, (_, index) => ({
      date: new Date(Date.UTC(2026, 0, index + 1)).toISOString().slice(0, 10), count: index === 1 ? 9 : 0,
    }));
    let requests = 0;
    await page.route("**/api/github", route => {
      requests++;
      return route.fulfill({ json: { days, year: 75 } });
    });
    await ready(page, "/about");
    const trigger = page.locator('[data-object="activity"] [data-open-object]');
    const calendar = page.locator('[data-calendar="ready"]');
    await calendar.waitFor();
    const cell = calendar.locator('[data-count="9"]');
    const shade = () => cell.evaluate(el => getComputedStyle(el).backgroundColor);
    assert.equal(await shade(), "rgb(235, 235, 235)");
    assert.equal(requests, 1);
    await trigger.click();
    const toggle = page.locator("[data-activity-toggle]");
    const before = await toggle.boundingBox();
    assert.equal(await shade(), "rgb(57, 211, 83)");
    await toggle.click();
    const after = await toggle.boundingBox();
    assert.ok(Math.abs(before.y - after.y) < 1 && Math.abs(before.x + before.width - after.x - after.width) < 1);
    await toggle.click();
    await calendar.waitFor();
    await page.keyboard.press("Escape");
    await trigger.waitFor();
    assert.equal(await shade(), "rgb(235, 235, 235)");
    await trigger.click();
    await toggle.waitFor();
    assert.equal(await shade(), "rgb(57, 211, 83)");
    assert.equal(requests, 1);
    assert.equal(await calendar.locator("[data-day]").count(), 154);
    assert.equal(await calendar.locator("[data-contributions]").textContent(), "75/YR");
    assert.match(await calendar.locator("time").textContent(), /\d\d:\d\dWIB/);
    assert.ok(await calendar.evaluate(el => {
      const bounds = el.getBoundingClientRect();
      const last = el.querySelector("[data-day]:last-child").getBoundingClientRect();
      const title = el.querySelector("strong").getBoundingClientRect();
      const swap = el.parentElement.querySelector("button").getBoundingClientRect();
      return last.bottom < bounds.bottom && last.right < bounds.right && title.right < swap.left;
    }));
    await fits(page);
  });
}

scenario("Radio shows the current or recent track with album, duration and source icon", { reduce: true }, async (page) => {
  const track = { title: "Fixture", artist: "Artist", album: "Debut", durationMs: 188000, url: "https://open.spotify.com/track/fixture" };
  let status = "playing";
  await page.route("**/api/spotify", (route) => route.fulfill({ json: { status, track, minutesAgo: 600 } }));
  await ready(page, "/about");
  for (status of ["playing", "recent"]) {
    if (status === "recent") {
      await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    }
    const info = page.locator('[data-spotify="' + status + '"]');
    await info.waitFor();
    assert.equal(await info.locator("a").getAttribute("href"), track.url);
    const text = await info.innerText();
    assert.match(text, status === "playing" ? /radio::on-air/i : /radio::off-air[\s\S]*10h ago/i);
    assert.match(text, /album::[\s\S]*debut[\s\S]*length::[\s\S]*3:08/i);
    await info.locator('img[alt="Spotify"]').waitFor();
    assert.doesNotMatch(text, /spotify/i);
    assert.doesNotMatch(await page.locator('[data-object="vinyl"] [data-open-object]').getAttribute("aria-label"), /spotify/i);
    assert.equal(await info.locator("[data-playing]").getAttribute("data-playing"), String(status === "playing"));
  }
  await page.waitForLoadState("networkidle");
  await page.reload({ waitUntil: "domcontentloaded" });
  await ready(page);
  await page.locator('[data-spotify="recent"] [data-spotify-link]').waitFor();
});

scenario("Radio shows duration on a phone and keeps long names inside the display", { ...phone, reduce: true }, async page => {
  const track = { title: "A very long title for a song in the music collection", artist: "Artist", album: "An album with an unusually long name", durationMs: 188000, url: "https://example.com/track" };
  await page.route("**/api/spotify", route => route.fulfill({ json: { status: "recent", track, minutesAgo: 600 } }));
  await ready(page, "/id/about");
  await page.locator('[data-object="vinyl"] [data-open-object]').tap();
  const info = page.locator('[data-spotify="recent"] [data-spotify-link]');
  await info.waitFor();
  assert.match(await info.innerText(), /10J LALU[\s\S]*DURASI::[\s\S]*3:08/i);
  assert.ok(await info.evaluate(el => el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1));
  await fits(page);
  await shot(page, "vinyl-recent-phone");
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
