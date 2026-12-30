import { createServer } from "node:http";
import { createHash, randomBytes } from "node:crypto";
import { credentials, disconnect, save } from "../src/server/spotifyConfig.mjs";

const owner = "31ijqr5vpsguucd246mtirwspacu";
const scope = "user-read-currently-playing user-read-recently-played";

function page(content) {
  return `<!doctype html><html lang="id"><meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Herky Radio · Sambungkan akun</title>
  <style>
  *{box-sizing:border-box}body{background:#f8f5ed;color:#191817;margin:0;font:16px/1.5 system-ui}
  main{max-width:38rem;padding:clamp(24px,5vw,48px) 21px;margin:auto}
  header{font:700 14px monospace;letter-spacing:.06em;border-bottom:2px solid;padding-bottom:1rem}
  h1{font:500 clamp(34px,5vw,48px)/1.04 Georgia;letter-spacing:-.04em;margin-bottom:0}
  ol{padding-left:1.35em}li{margin:1.1em 0}code{user-select:all;overflow-wrap:anywhere;background:#ede7db;padding:.1em .25em}
  a{color:#3829aa;text-underline-offset:3px}small{display:block;color:#5b554a;line-height:1.45}
  input,button{font:inherit;border:1px solid #211f1a;padding:.75em;border-radius:4px;width:100%;margin:.45em 0}
  button{cursor:pointer;background:#f69a3f;font-weight:650;margin-top:1em}button:hover{background:#ffac5e}
  </style><main><header>HERKY RADIO &nbsp; / &nbsp; BANDUNG</header>${content}</main></html>`;
}

function setup(nonce, client, redirect) {
  return page(`<h1>Sambungkan akun musik</h1>
    <p>Setelah terhubung, pengunjung halaman About bisa melihat lagu yang sedang atau terakhir kamu putar, artis, album, durasi, dan kapan kamu mendengarnya. Audio tetap di perangkatmu.</p>
    <ol>
      <li>Masuk ke <a href="https://developer.spotify.com/dashboard" target="_blank" rel="noopener noreferrer">Spotify Developer Dashboard</a> dengan akun Premium milikmu. Pilih <b>Create app</b> dan gunakan <code>Herky Radio</code> sebagai nama.</li>
      <li>Isi deskripsi dengan <code>Show my current or last track on my personal portfolio.</code> Pilih <b>Web API</b> jika diminta. Tambahkan alamat berikut ke <b>Redirect URIs</b> persis seperti tertulis, lalu simpan aplikasi.<p><code>${redirect}</code></p></li>
      <li>Buka pengaturan aplikasi. Salin <b>Client ID</b> ke kolom ini dan lanjutkan untuk menyetujui akses baca.</li>
    </ol>
    <form action="/connect" method="post">
      <input type="hidden" name="nonce" value="${nonce}">
      <label>Client ID<input required name="client" autocomplete="off" autocapitalize="off" spellcheck="false"
        maxlength="32" pattern="[a-zA-Z0-9]{32}" value="${client}"></label>
      <small>Jangan masukkan Client Secret atau kata sandi. Token disimpan di Mac ini, di luar folder situs.</small>
      <button>Lanjut ke Spotify →</button>
    </form>`);
}

function authorize(client, redirect) {
  const state = randomBytes(32).toString("base64url");
  const verifier = randomBytes(48).toString("base64url");
  const query = new URLSearchParams({
    client_id: client, response_type: "code", redirect_uri: redirect, state, scope,
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
  });
  return { state, verifier, client, redirect, url: "https://accounts.spotify.com/authorize?" + query };
}

async function exchange({ client, verifier, redirect }, code) {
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
}

function connect(port) {
  let origin;
  const nonce = randomBytes(24).toString("base64url");
  const validId = /^[a-zA-Z0-9]{32}$/;
  const existing = credentials().client;
  let pending;
  let saving = false;
  const server = createServer(async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'");
    res.setHeader("Referrer-Policy", "same-origin");
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    if ("http://" + req.headers.host !== origin || saving) return res.writeHead(403).end();
    const url = new URL(origin + req.url);
    const redirect = origin + "/callback";
    if (req.method === "GET" && url.pathname === "/") {
      return res.end(setup(nonce, validId.test(existing) ? existing : "", redirect));
    }
    if (req.method === "POST" && url.pathname === "/connect") {
      if (req.headers.origin !== origin || req.headers["content-type"] !== "application/x-www-form-urlencoded") {
        return res.writeHead(403).end();
      }
      let body = "";
      try {
        for await (const chunk of req) {
          if (body.length + chunk.length > 512) return res.writeHead(413).end();
          body += chunk;
        }
      } catch {
        return res.writeHead(400).end();
      }
      const form = new URLSearchParams(body);
      if (form.get("nonce") !== nonce) return res.writeHead(403).end();
      const client = form.get("client")?.trim();
      if (!client || !validId.test(client)) return res.writeHead(400).end(page('Periksa Client ID. <a href="/">Coba lagi</a>'));
      pending = authorize(client, redirect);
      return res.writeHead(303, { Location: pending.url }).end();
    }
    if (req.method !== "GET" || url.pathname !== "/callback") return res.writeHead(404).end();
    if (!pending || url.searchParams.get("state") !== pending.state) return res.writeHead(400).end();
    const attempt = pending;
    pending = undefined;
    saving = true;
    try {
      const code = url.searchParams.get("code");
      if (!code) throw new Error();
      await exchange(attempt, code);
      console.log("Akun terhubung di Mac ini.");
      res.end(page(`<h1>Akun terhubung</h1><p>Buka ulang <a href="http://127.0.0.1:3311/about">About lokal</a> untuk melihat lagu. Situs publik memakai pengaturan server terpisah.</p>`));
      clearTimeout(timer);
      server.close();
    } catch {
      saving = false;
      res.writeHead(400).end(page('<h1>Akun belum terhubung</h1><p>Periksa akun pemilik, izin akses, dan alamat Redirect URI. <a href="/">Coba lagi</a></p>'));
    }
  });
  const timer = setTimeout(() => {
    console.log("Waktu koneksi habis. Jalankan ulang npm run spotify:connect.");
    server.close();
  }, 3600000).unref();
  server.listen(port, "127.0.0.1", () => {
    origin = "http://127.0.0.1:" + server.address().port;
    console.log("Buka " + origin + " di browser dalam satu jam.");
  });
}

if (process.argv.includes("--disconnect")) {
  disconnect();
  console.log("Data lokal dihapus. Cabut akses aplikasi di https://www.spotify.com/account/apps/.");
} else {
  connect(Number(process.env.SPOTIFY_SETUP_PORT ?? 3327));
}
