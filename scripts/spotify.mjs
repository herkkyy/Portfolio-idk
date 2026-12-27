import { createServer } from "node:http";
import { createHash, randomBytes } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { credentials, disconnect, save } from "../src/server/spotifyConfig.mjs";

const owner = "31ijqr5vpsguucd246mtirwspacu";
const origin = "http://127.0.0.1:3327";
const redirect = origin + "/callback";

async function connect() {
  console.log("Daftarkan Redirect URI ini di Spotify Developer Dashboard\n" + redirect);
  let client = credentials().client;
  if (!client) {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    client = (await rl.question("Client ID Spotify (tanpa Client Secret) > ")).trim();
    rl.close();
  }
  if (!/^[a-zA-Z0-9]{32}$/.test(client)) throw new Error("Periksa Client ID di Dashboard Spotify.");

  const state = randomBytes(32).toString("base64url");
  const verifier = randomBytes(48).toString("base64url");
  const query = new URLSearchParams({
    client_id: client, response_type: "code", redirect_uri: redirect, state,
    scope: "user-read-currently-playing user-read-recently-played",
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
  });
  let consumed = false;
  const server = createServer(async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    if (req.method !== "GET" || "http://" + req.headers.host !== origin || consumed) return res.writeHead(404).end();
    const url = new URL(origin + req.url);
    if (url.pathname === "/") {
      return res.writeHead(302, { Location: "https://accounts.spotify.com/authorize?" + query }).end();
    }
    const code = url.searchParams.get("code");
    if (url.pathname !== "/callback" || url.searchParams.get("state") !== state) return res.writeHead(400).end();
    consumed = true;
    try {
      if (!code) throw new Error();
      const token = await fetch("https://accounts.spotify.com/api/token", {
        method: "POST", signal: AbortSignal.timeout(10000),
        body: new URLSearchParams({
          grant_type: "authorization_code", client_id: client, code, code_verifier: verifier, redirect_uri: redirect,
        }),
      });
      if (!token.ok) throw new Error();
      const { access_token, refresh_token } = await token.json();
      if (!access_token || !refresh_token || !/^[\w./+=~-]+$/.test(refresh_token)) throw new Error();
      const me = await fetch("https://api.spotify.com/v1/me", {
        signal: AbortSignal.timeout(10000), headers: { Authorization: "Bearer " + access_token },
      });
      if (!me.ok || (await me.json()).id !== owner) throw new Error();
      save(client, refresh_token);
      const done = "Spotify terhubung. Mulai ulang server portfolio untuk melihat status.";
      console.log(done);
      res.end(done);
    } catch {
      process.exitCode = 1;
      const message = "Koneksi gagal. Periksa akun pemilik dan izin aplikasi, lalu jalankan ulang npm run spotify:connect.";
      console.error(message);
      res.writeHead(400).end(message);
    } finally {
      server.close();
      clearTimeout(timer);
    }
  });
  const timer = setTimeout(() => {
    process.exitCode = 1;
    console.error("Waktu koneksi habis.");
    server.close();
  }, 300000).unref();
  server.listen(3327, "127.0.0.1", () => console.log("Buka " + origin + " di browser dalam lima menit."));
}

if (process.argv.includes("--disconnect")) {
  disconnect();
  console.log("Mulai ulang server. Cabut akses aplikasi di https://www.spotify.com/account/apps/.");
} else {
  await connect();
}
