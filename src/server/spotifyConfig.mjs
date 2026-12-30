import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import { randomUUID } from "node:crypto";

// This project can live under Apache's document root. Keep OAuth data outside it.
const dir = join(homedir(), ".config", "herky-portfolio");
const file = join(dir, "spotify.json");

export function credentials() {
  const { SPOTIFY_CLIENT_ID, SPOTIFY_REFRESH_TOKEN } = process.env;
  if (SPOTIFY_CLIENT_ID || SPOTIFY_REFRESH_TOKEN) {
    return { client: SPOTIFY_CLIENT_ID, refresh: SPOTIFY_REFRESH_TOKEN };
  }
  if (process.env.VERCEL) return {};
  try {
    const { client, refresh } = JSON.parse(readFileSync(file, "utf8"));
    if (typeof client === "string" && typeof refresh === "string") return { client, refresh };
  } catch {
    // A first visit before the owner connects still shows the public profile.
  }
  return {};
}

export function save(client, refresh) {
  mkdirSync(dir, { mode: 0o700, recursive: true });
  const temp = join(dir, randomUUID());
  writeFileSync(temp, JSON.stringify({ client, refresh }), { mode: 0o600, flag: "wx" });
  renameSync(temp, file);
}

export function disconnect() {
  rmSync(file, { force: true });
}
