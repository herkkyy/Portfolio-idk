import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { hoverPhoto, out, ready, scenario } from "./browser.mjs";

// Keep capture outside frame-time tests. Preserve each screencast timestamp, including stalls.
async function record(page, name, action) {
  const dir = mkdtempSync(join(out, "capture-"));
  const client = await page.context().newCDPSession(page);
  const times = [];
  client.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
    client.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
    writeFileSync(join(dir, times.length + ".jpg"), Buffer.from(data, "base64"));
    times.push(metadata.timestamp);
  });
  try {
    await client.send("Page.startScreencast", { format: "jpeg", quality: 91 });
    await action();
    await client.send("Page.stopScreencast");
    const manifest = times.map((at, i) =>
      "file " + i + ".jpg\noption framerate 60\nduration " + (times[i + 1] ? times[i + 1] - at : 0.1)
    );
    writeFileSync(join(dir, "list.txt"), manifest.join("\n"));
    execFileSync("ffmpeg", [
      "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", join(dir, "list.txt"),
      "-vf", "fps=60,pad=ceil(iw/2)*2:ceil(ih/2)*2", "-pix_fmt", "yuv420p", "-c:v", "libx264",
      "-preset", "veryfast", "-crf", "16", "-movflags", "+faststart", join(out, name + ".mp4"),
    ]);
  } finally {
    await client.detach();
    rmSync(dir, { recursive: true, force: true });
  }
}

scenario("opening film", { fullBoot: true }, async (page) => {
  await page.goto("/", { waitUntil: "commit" });
  await record(page, "home", async () => {
    await ready(page);
    await page.waitForTimeout(1250);
    await page.mouse.wheel(0, 930);
    await page.keyboard.press("PageDown");
    await page.waitForSelector("#top[data-ready]", { timeout: 16000 });
    await page.waitForTimeout(1400);
    const box = await page.locator("[data-kinetic-name]").boundingBox();
    await page.mouse.move(box.x + 20, box.y + box.height / 2);
    await page.mouse.move(box.x + box.width * .9, box.y + box.height * .26, { steps: 70 });
    await page.mouse.move(box.x + box.width * .1, box.y + box.height * .9, { steps: 70 });
    await page.mouse.move(30, 200, { steps: 16 });
    await page.waitForTimeout(1200);
    await page.mouse.wheel(0, 480);
    await page.waitForTimeout(850);
  });
});

scenario("slow navigation film", { height: 861 }, async page => {
  await page.addInitScript(() => localStorage.setItem("rh-theme", "light"));
  await ready(page, "/work");
  const gate = Promise.withResolvers();
  await page.route("**/*rizky-herly.jpg*", async route => {
    await gate.promise;
    await route.continue();
  });
  await record(page, "slow", async () => {
    await page.waitForTimeout(550);
    await page.locator('.bar-nav__link[href="/about"]').click();
    try {
      await page.locator("[data-delayed] [data-veil-count]").waitFor();
      await page.waitForTimeout(880);
    } finally {
      gate.resolve();
    }
    await page.waitForFunction(() => !document.documentElement.dataset.veilNav);
    await page.waitForTimeout(1700);
  });
});

scenario("Carter film", { height: 861 }, async (page) => {
  await page.addInitScript(() => localStorage.setItem("rh-theme", "light"));
  await ready(page, "/work");
  await record(page, "motion", async () => {
    await page.waitForTimeout(550);
    await page.mouse.move(418, 410);
    await page.mouse.wheel(0, 220);
    await page.waitForTimeout(1100);
    await page.locator("#mode-list").click();
    await page.waitForTimeout(850);
    await page.mouse.move(285, 368, { steps: 24 });
    await page.mouse.wheel(0, 255);
    await page.waitForTimeout(1050);
    await page.mouse.move(255, 585, { steps: 32 });
    await page.waitForTimeout(850);
    await page.locator("#mode-grid").click();
    await page.waitForTimeout(1150);
    await page.mouse.move(507, 435, { steps: 28 });
    await page.mouse.wheel(160, 130);
    await page.waitForTimeout(1200);
    await page.locator('.bar-nav__link[href="/about"]').click();
    await page.waitForURL("/about");
    await page.waitForFunction(() => !document.documentElement.dataset.veilNav);
    await page.waitForTimeout(1100);
    for (const piece of ["vinyl", "activity"]) {
      const trigger = page.locator(`[data-slot="${piece}"] [data-open-object]`);
      await trigger.click();
      await page.waitForTimeout(1200);
      if (piece === "vinyl") {
        await page.mouse.move(855, 348, { steps: 28 });
        await page.mouse.move(635, 461, { steps: 36 });
      } else {
        await page.locator("[data-activity-toggle]").click();
      }
      await page.waitForTimeout(1100);
      await page.keyboard.press("Escape");
      await page.waitForTimeout(960);
    }
    await page.locator('[data-slot="postcard"] [data-open-object]').click();
    await page.waitForTimeout(1050);
    await page.locator('[data-open-panel="letter"]').click();
    await page.waitForTimeout(1500);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(800);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(1050);
    await page.mouse.wheel(0, 550);
    await page.waitForTimeout(1400);
  });
});

scenario("return from article film", {}, async (page) => {
  await ready(page, "/record?focus=daspro-sql");
  await record(page, "record", async () => {
    await page.mouse.move(52, 180);
    await page.waitForTimeout(4300);
    await page.keyboard.press("ArrowLeft");
    await page.waitForTimeout(850);
    await page.keyboard.press("ArrowLeft");
    const book = page.locator('[data-book-slug="eisd-practicum"].is-center');
    await book.waitFor();
    await page.waitForTimeout(1000);
    await book.click();
    await page.locator("[data-dossier-paper]").waitFor();
    await page.waitForTimeout(1400);
    await page.mouse.move(200, 120);
    await page.locator(".dossier-rail .dossier-toc__link").nth(2).click();
    await page.waitForTimeout(1550);
    await page.locator("[data-dossier-close]").click();
    await book.waitFor();
    await page.waitForTimeout(1350);
  });
});

scenario("Socials film", { height: 862 }, async (page) => {
  await page.addInitScript(() => localStorage.setItem("rh-theme", "light"));
  await ready(page, "/about");
  await record(page, "socials", async () => {
    await page.waitForTimeout(550);
    await page.mouse.wheel(0, 585);
    await page.waitForTimeout(1150);
    await page.locator("#socials").evaluate(el => el.scrollIntoView({behavior:"smooth", block:"start"}));
    await page.waitForTimeout(1920);
    await page.mouse.wheel(0, 208);
    await page.waitForTimeout(1100);
    for (const i of [0, 1, 2, 3, 4, 5, 6]) {
      await hoverPhoto(page, i);
      await page.waitForTimeout(550);
    }
    await page.mouse.down();
    await page.mouse.up();
    await page.locator("[data-hobby-full]").waitFor();
    await page.waitForTimeout(950);
    await page.keyboard.press("ArrowLeft");
    await page.waitForTimeout(680);
    await page.keyboard.press("Escape");
    await page.locator("[data-hobby-full]").waitFor({ state: "detached" });
    await page.waitForTimeout(1500);
  });
});

scenario("refresh film", { height: 861 }, async page => {
  await page.addInitScript(() => localStorage.setItem("rh-theme", "light"));
  await ready(page, "/record");
  await record(page, "reload", async () => {
    await page.reload({ waitUntil: "domcontentloaded" });
    await ready(page);
    await page.waitForTimeout(1790);
    const active = page.locator(".book-3d.is-center");
    const box = await active.boundingBox();
    await page.mouse.move(box.x + box.width * .48, box.y + box.height * .52);
    await page.waitForTimeout(700);
    await page.mouse.move(box.x + box.width * .98, box.y + box.height * .52, { steps: 30 });
    await page.waitForTimeout(970);
    await page.mouse.move(730, 140, { steps: 22 });
    await page.mouse.wheel(0, 790);
    await page.waitForTimeout(1750);
    await active.click();
    await page.locator("[data-dossier-paper]").waitFor();
    await page.waitForTimeout(1280);
    await page.mouse.wheel(0, 590);
    await page.waitForTimeout(1040);
    await page.keyboard.press("Escape");
    await active.waitFor();
    await page.waitForTimeout(1400);
  });
});

scenario("campus film", { height: 861 }, async page => {
  await ready(page, "/");
  await page.locator("#moments").evaluate(el => el.scrollIntoView({ behavior: "instant" }));
  await page.waitForTimeout(1400);
  await record(page, "campus", async () => {
    const delta = await page.locator("#moments").evaluate(el => (el.offsetHeight - innerHeight) / 9.12);
    await page.mouse.move(704, 447);
    await page.waitForTimeout(850);
    for (let i = 0; i < 8; i++) {
      await page.mouse.wheel(0, delta * (i === 0 ? 1.12 : 1));
      await page.mouse.move(i % 2 ? 1230 : 363, 408, { steps: 33 });
      await page.waitForTimeout(920);
    }
    await page.mouse.wheel(0, delta * .8);
    await page.waitForTimeout(1050);
    await page.mouse.wheel(0, -delta * 2);
    await page.waitForTimeout(1480);
  });
});
