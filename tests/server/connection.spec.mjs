import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("../../scripts/spotify.mjs", import.meta.url));
const service = `
  globalThis.fetch = async (url, init) => {
    if (url === "https://accounts.spotify.com/api/token" && init.body.get("code_verifier") &&
        new URL(init.body.get("redirect_uri")).pathname === "/callback") {
      return Response.json({ access_token: "simulated-access", refresh_token: "simulated-refresh" });
    }
    if (url === "https://api.spotify.com/v1/me" && init.headers.Authorization === "Bearer simulated-access") {
      return Response.json({ id: process.env.TEST_OWNER });
    }
    throw new Error("Unexpected request");
  };
`;

test("Loopback PKCE verifies state and owner, then disconnects cleanly", { timeout: 10000 }, async (t) => {
  const home = mkdtempSync(join(tmpdir(), "herky-spotify-"));
  const file = join(home, ".config/herky-portfolio/spotify.json");
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const owner = "31ijqr5vpsguucd246mtirwspacu";
  for (const account of ["another-user", owner]) {
    const child = spawn(process.execPath, ["--import", "data:text/javascript," + encodeURIComponent(service), script],
      { env: { HOME: home, SPOTIFY_SETUP_PORT: "0", SPOTIFY_CLIENT_ID: "a".repeat(32), TEST_OWNER: account } });
    t.after(() => { if (child.exitCode === null) child.kill(); });
    const closed = once(child, "close");
    let output = "";
    for await (const chunk of child.stdout.iterator({ destroyOnReturn: false })) {
      output += chunk;
      if (output.includes(" di browser")) break;
    }
    const origin = output.match(/Buka (http:\/\/127\.0\.0\.1:\d+) /)?.[1];
    assert.ok(origin);
    child.stdout.on("data", (s) => { output += s; });
    child.stderr.on("data", (s) => { output += s; });
    const form = await (await fetch(origin)).text();
    const nonce = form.match(/name="nonce" value="([^"]+)"/)?.[1];
    assert.ok(nonce);
    const submit = (source, value, client = "a".repeat(32)) => fetch(origin + "/connect", {
      method: "POST", redirect: "manual",
      headers: { Origin: source, "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ nonce: value, client }),
    });
    assert.equal((await submit("https://example.org", nonce)).status, 403);
    assert.equal((await submit(origin, "wrong")).status, 403);
    assert.equal((await submit(origin, nonce, "invalid")).status, 400);
    const start = await submit(origin, nonce);
    assert.equal(start.status, 303);
    const authorization = new URL(start.headers.get("location"));
    assert.equal(authorization.origin, "https://accounts.spotify.com");
    const query = authorization.searchParams;
    assert.equal(query.get("code_challenge_method"), "S256");
    assert.equal(query.get("redirect_uri"), origin + "/callback");
    assert.equal(query.get("scope"), "user-read-currently-playing user-read-recently-played");
    const callback = origin + "/callback?code=test&state=";
    assert.equal((await fetch(callback + "wrong")).status, 400);
    assert.equal(existsSync(file), false);
    const done = await fetch(callback + query.get("state"));
    assert.equal(done.status, account === owner ? 200 : 400);
    if (account === owner) {
      assert.equal((await closed)[0], 0);
    } else {
      assert.equal((await fetch(callback + query.get("state"))).status, 400);
      assert.equal((await fetch(origin)).status, 200, "owner can retry without restarting");
      child.kill();
      await closed;
    }
    assert.equal(existsSync(file), account === owner);
    assert.doesNotMatch(output + await done.text(), /simulated-(access|refresh)/);
  }
  assert.equal(statSync(file).mode & 0o777, 0o600);
  assert.equal(JSON.parse(readFileSync(file, "utf8")).refresh, "simulated-refresh");
  assert.equal(spawnSync(process.execPath, [script, "--disconnect"], { env: { HOME: home } }).status, 0);
  assert.equal(existsSync(file), false);
});
