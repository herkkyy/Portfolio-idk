import assert from "node:assert/strict";
import { test } from "node:test";
import { spotifyStatus } from "../../src/server/spotify.ts";
import { parseCalendar } from "../../src/server/contributions.ts";

const token = { access_token: "sample", expires_in: 3600 };
const song = { type: "track", name: "Sample", id: "a".repeat(22), artists: [{ name: "One" }, { name: "Two" }] };
const history = { items: [{ track: song, played_at: "2025-12-25T00:00:00Z" }] };
const now = { is_playing: true, currently_playing_type: "track", item: song };
function sequence(t, ...replies) {
  const urls = [];
  t.mock.method(globalThis, "fetch", async (url) => {
    urls.push(url);
    const response = replies.shift();
    assert.ok(response);
    return response instanceof Response ? response : Response.json(response);
  });
  return urls;
}

test("Missing credentials never request data", async (t) => {
  const urls = sequence(t);
  assert.deepEqual((await spotifyStatus("", "")()).body, { status: "unavailable" });
  assert.equal(urls.length, 0);
});

test("An expired grant stops retries until the owner reconnects", async t => {
  let clock = Date.now();
  t.mock.method(Date, "now", () => clock);
  const urls = sequence(t, Response.json({ error: "invalid_grant" }, { status: 400 }), token, now);
  const expired = spotifyStatus("client", "expired");
  assert.equal((await expired()).body.status, "unavailable");
  clock += 600000;
  assert.equal((await expired()).body.status, "unavailable");
  assert.equal(urls.length, 1);
  assert.equal((await spotifyStatus("client", "new")()).body.status, "playing");
});

test("The current track is shared across callers without exposing raw fields", async (t) => {
  const urls = sequence(t, token, { ...now, device: "private" });
  const read = spotifyStatus("client", "refresh");
  const [a, b] = await Promise.all([read(), read()]);
  assert.deepEqual(a.body, { status: "playing", track: {
    title: "Sample", artist: "One, Two", url: "https://open.spotify.com/track/" + song.id,
  } });
  assert.deepEqual(a, b);
  assert.deepEqual(await read(), a);
  assert.equal(urls.length, 2);
  assert.match(urls.at(-1), /currently-playing$/);
});

test("Only the newest valid track is returned when playback stops", async t => {
  const clock = Date.parse("2026-12-25T18:00:00Z");
  t.mock.method(Date, "now", () => clock);
  const play = (hours, name) => ({
    played_at: new Date(clock - hours * 3600_000).toISOString(),
    track: { ...song, artists: [{ name }] },
  });
  const items = [play(11, "Previous"), play(-1, "Future"), play(10, "Latest"),
    { ...play(1, "Local"), track: { ...song, is_local: true } }, { played_at: "invalid", track: null }];
  const urls = sequence(t, token, new Response(null, { status: 204 }), { items });
  const { body } = await spotifyStatus("client", "refresh")();
  assert.equal(body.minutesAgo, 600);
  assert.equal(body.track.artist, "Latest");
  assert.doesNotMatch(JSON.stringify(body), /played_at|Previous|Future|Local|rotation/);
  assert.match(urls.at(-1), /recently-played\?limit=5$/);
});

test("Only the last valid song is shown on pause, ad, podcast, local or no player", async (t) => {
  const paused = { ...now, is_playing: false, timestamp: Date.parse("2025-12-26"), item: { ...song, name: "Paused" } };
  const states = [new Response(null, { status: 204 }), { ...now, currently_playing_type: "ad" },
    { ...now, currently_playing_type: "episode" }, { ...now, item: { ...song, is_local: true } },
    { ...paused, timestamp: Date.parse("2025-12-24") }, paused];
  const urls = sequence(t, ...states.flatMap((state) => [token, state, history]));
  for (const state of states) {
    const { body } = await spotifyStatus("client", "refresh")();
    assert.equal(body.status, "recent");
    assert.equal(body.track.title, state === paused ? "Paused" : "Sample");
    assert.match(urls.at(-1), /recently-played/);
  }
});

test("A newly heard track survives delayed history but not revoked access", async (t) => {
  let clock = Date.parse("2025-12-28");
  t.mock.method(Date, "now", () => clock);
  sequence(t, token, { ...now, item: { ...song, name: "Just played" } },
    new Response(null, { status: 204 }), history, new Response(null, { status: 403 }));
  const read = spotifyStatus("client", "refresh");
  assert.equal((await read()).body.status, "playing");
  clock += 30000;
  const { body } = await read();
  assert.equal(body.status, "recent");
  assert.equal(body.track.title, "Just played");
  clock += 30000;
  assert.deepEqual((await read()).body, { status: "unavailable" });
});

test("401 refreshes once, 429 honors backoff, empty history stays unavailable", async (t) => {
  const urls = sequence(t, token, new Response(null, { status: 401 }), token, now,
    token, new Response(null, { status: 429, headers: { "Retry-After": "120" } }),
    token, new Response(null, { status: 204 }), { items: [] });
  assert.equal((await spotifyStatus("client", "refresh")()).body.status, "playing");
  const limited = spotifyStatus("client", "refresh");
  assert.equal((await limited()).retryAfter, 120);
  assert.equal((await limited()).body.status, "unavailable");
  assert.equal(urls.length, 6);
  assert.deepEqual((await spotifyStatus("client", "refresh")()).body, { status: "unavailable" });
});

test("Public contributions require all dates and exact counts, independent of GitHub cell order", () => {
  const days = Array.from({ length: 366 }, (_, i) => {
    const date = new Date(Date.UTC(2026, 0, i + 1)).toISOString().slice(0, 10);
    const id = "contribution-day-component-" + i;
    return '<td id="' + id + '" data-date="' + date + '"></td><tool-tip for="' + id + '">' +
      (i === 2 ? "1 contribution" : "No contributions") + ' on a date.</tool-tip>';
  }).reverse().join("");
  const calendar = parseCalendar(days);
  assert.equal(calendar.length, 365);
  assert.deepEqual(calendar[1], { date: "2026-01-03", count: 1 });
  assert.throws(() => parseCalendar(days.replace("1 contribution", "unknown")));
  assert.throws(() => parseCalendar(days.replace("2026-02-01", "2026-02-02")));
});

test("Turntable receives album title and bounded playback times only for available tracks", async t => {
  const art = "https://i.scdn.co/image/abcdef123";
  const item = { ...song, duration_ms: 145000, album: { name: "Album name", images: [{ url: art, width: 300 }] } };
  sequence(t, token, { ...now, item, progress_ms: 46000 },
    token, { ...now, progress_ms: 150000, item: { ...item, album: { images: [{ url: "https://example.com/private" }] } } });
  const { track } = (await spotifyStatus("client", "refresh")()).body;
  assert.equal(track.album, "Album name");
  assert.equal(track.art, undefined);
  assert.equal(track.progressMs, 46000);
  assert.equal(track.durationMs, 145000);
  const invalid = (await spotifyStatus("client", "refresh")()).body.track;
  assert.equal(invalid.art, undefined);
  assert.equal(invalid.progressMs, undefined);
});
