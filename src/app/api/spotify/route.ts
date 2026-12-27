import { spotifyStatus } from "@/server/spotify";
import { credentials } from "@/server/spotifyConfig.mjs";

let status: ReturnType<typeof spotifyStatus> | undefined;

export async function GET() {
  if (!status) {
    const { client, refresh } = credentials();
    status = spotifyStatus(client ?? "", refresh ?? "");
  }
  const { body, retryAfter } = await status();
  const headers = new Headers({ "Cache-Control": "no-store" });
  if (retryAfter) headers.set("Retry-After", String(retryAfter));
  return Response.json(body, { headers });
}
