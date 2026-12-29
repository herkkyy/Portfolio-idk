type Track = {
  title: string; artist: string; url: string;
  art?: string; durationMs?: number; progressMs?: number;
};
type SpotifyItem = {
  type?: string; is_local?: boolean; id?: string; name?: string;
  artists?: { name: string }[]; duration_ms?: number;
  album?: { images?: { url: string; width: number }[] };
};
type Status = { status: "playing" | "recent"; track: Track } | { status: "unavailable" };
type Observation = { time: number; track: Track };

function publicTrack(item: SpotifyItem | null, progress?: number) {
  if (!item || item.is_local || item.type !== "track" || !item.name?.trim() ||
      !item.id || !/^[a-zA-Z0-9]{22}$/.test(item.id)) return;
  const artist = item.artists?.map((a) => a.name).filter(Boolean).join(", ");
  if (!artist) return;
  const track: Track = { title: item.name, artist, url: "https://open.spotify.com/track/" + item.id };
  const images = item.album?.images?.filter(image => /^https:\/\/i\.scdn\.co\/image\/[a-zA-Z0-9]+$/.test(image.url));
  if (images?.length) track.art = (images.find(image => image.width === 300) ?? images[0]).url;
  const duration = item.duration_ms;
  if (duration && Number.isSafeInteger(duration) && duration > 0) {
    track.durationMs = duration;
    if (progress !== undefined && Number.isSafeInteger(progress) && progress >= 0 && progress <= duration) {
      track.progressMs = progress;
    }
  }
  return track;
}

export function spotifyStatus(clientId: string, refreshToken: string) {
  const unavailable: Status = { status: "unavailable" };
  let access = "";
  let expires = 0;
  let observed: Observation | undefined;
  let pending: Promise<Status> | undefined;
  let cached: Status = unavailable;
  let validUntil = 0;
  let retryAt = 0;

  async function request(url: string, init: RequestInit) {
    const response = await fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(4000) });
    if (response.status === 429) {
      retryAt = Date.now() + Math.max(Number(response.headers.get("retry-after")) || 60, 30) * 1000;
    }
    if ([400, 401, 403].includes(response.status)) {
      access = "";
      observed = undefined;
    }
    return response;
  }

  async function read(path: string, retry = true): Promise<Response> {
    if (!access || Date.now() >= expires) {
      const response = await request("https://accounts.spotify.com/api/token", {
        method: "POST",
        body: new URLSearchParams({ grant_type: "refresh_token", client_id: clientId, refresh_token: refreshToken }),
      });
      if (!response.ok) throw new Error("Authorization unavailable");
      const token = await response.json();
      if (!token.access_token) throw new Error("Missing authorization");
      access = token.access_token;
      expires = Date.now() + (token.expires_in - 60) * 1000;
      if (token.refresh_token) refreshToken = token.refresh_token;
    }
    const response = await request("https://api.spotify.com/v1/me/player/" + path, {
      headers: { Authorization: "Bearer " + access },
    });
    if (response.status === 401 && retry) return read(path, false);
    if (!response.ok) throw new Error("Status unavailable");
    return response;
  }

  async function inspect(): Promise<Status> {
    const response = await read("currently-playing");
    const current = response.status === 204 ? null : await response.json();
    const track = current?.currently_playing_type === "track" && publicTrack(current.item, current.progress_ms);
    if (track && current.is_playing) {
      observed = { time: Date.now(), track };
      return { status: "playing", track };
    }
    // A paused item can be newer than Spotify's playback history.
    if (track && current.timestamp > (observed?.time ?? 0)) {
      observed = { track, time: current.timestamp };
    }
    const history = await read("recently-played?limit=5");
    const entries = history.status === 204 ? [] : (await history.json()).items;
    for (const entry of entries) {
      const recent = publicTrack(entry.track);
      const time = Date.parse(entry.played_at);
      if (recent && time > (observed?.time ?? 0)) observed = { track: recent, time };
    }
    return observed ? { status: "recent", track: observed.track } : unavailable;
  }

  return async () => {
    if (!clientId || !refreshToken) return { body: unavailable, retryAfter: 300 };
    if (Date.now() >= Math.max(validUntil, retryAt)) {
      pending ??= inspect().catch(() => unavailable).then((body) => {
        cached = body;
        validUntil = Date.now() + (body.status === "unavailable" ? 60_000 : 29_000);
        pending = undefined;
        return body;
      });
      await pending;
    }
    return { body: cached, retryAfter: Math.max(0, Math.ceil((retryAt - Date.now()) / 1000)) };
  };
}
