import { spotifyStatus } from "@/server/spotify";
import { credentials } from "@/server/spotifyConfig.mjs";

let current: { client?: string; refresh?: string; read: ReturnType<typeof spotifyStatus> } | undefined;

export async function GET() {
  const { client, refresh } = credentials();
  if (!current || current.client !== client || current.refresh !== refresh) {
    current = { client, refresh, read: spotifyStatus(client ?? "", refresh ?? "") };
  }
  const { body, retryAfter } = await current.read();
  const headers = new Headers({ "Cache-Control": "no-store" });
  if (retryAfter) headers.set("Retry-After", String(retryAfter));
  return Response.json(body, { headers });
}
