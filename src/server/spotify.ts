type Track = {
  title: string; artist: string; url: string;
  album?: string; durationMs?: number; progressMs?: number;
};
type SpotifyItem = {
  type?: string; is_local?: boolean; id?: string; name?: string;
  artists?: { name: string }[]; duration_ms?: number;
  album?: { name?: string };
};
export type RadioStatus = {
  status: "playing" | "recent";
  track: Track;
  minutesAgo?: number;
};
type Status = RadioStatus | { status: "unavailable" };
type Observation = { time: number; track: Track };
type Play = { played_at: string; track: SpotifyItem | null };

function publicTrack(item: SpotifyItem | null, progress?: number) {
  if (!item || item.is_local || item.type !== "track" || !item.name?.trim() ||
      !item.id || !/^[a-zA-Z0-9]{22}$/.test(item.id)) return;
  const artist = item.artists?.map((a) => a.name).filter(Boolean).join(", ");
  if (!artist) return;
  const track: Track = { title: item.name, artist, url: "https://open.spotify.com/track/" + item.id };
  if (item.album?.name?.trim()) track.album = item.album.name;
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
      if (!response.ok) {
        if (response.status === 400 && (await response.json()).error === "invalid_grant") {
          refreshToken = "";
        }
        throw new Error("Authorization unavailable");
      }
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
    const now = Date.now();
    const playing = track && current.is_playing;
    if (playing) {
      observed = { time: now, track };
      return { status: "playing", track };
    } else if (track && current.timestamp > (observed?.time ?? 0) && current.timestamp <= now) {
      // Paused playback can be newer than the available history.
      observed = { track, time: current.timestamp };
    }
    const history = await read("recently-played?limit=5");
    const entries: Play[] = history.status === 204 ? [] : (await history.json()).items;
    for (const entry of entries) {
      const time = Date.parse(entry.played_at);
      if (!Number.isFinite(time) || time <= (observed?.time ?? 0) || time > now) continue;
      const recent = publicTrack(entry.track);
      if (recent) observed = { track: recent, time };
    }
    if (!observed) return unavailable;
    return { status: "recent", track: observed.track,
      minutesAgo: Math.floor((now - observed.time) / 60_000) };
  }

  return async () => {
    if (!clientId || !refreshToken) return { body: unavailable, retryAfter: 300 };
    if (Date.now() >= Math.max(validUntil, retryAt)) {
      pending ??= inspect().catch(() => unavailable).then((body) => {
        cached = body;
        validUntil = Date.now() + (body.status === "unavailable" ? 15_000 : 29_000);
        pending = undefined;
        return body;
      });
      await pending;
    }
    return { body: cached, retryAfter: Math.max(0, Math.ceil((retryAt - Date.now()) / 1000)) };
  };
}
