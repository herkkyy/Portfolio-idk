import { getCalendar } from "@/server/contributions";

export async function GET() {
  const { days, status, seconds } = await getCalendar();
  const headers = new Headers({ "Cache-Control": days ? "public, max-age=300" : "no-store" });
  if (status === 429) headers.set("Retry-After", String(seconds));
  return Response.json({ days }, { status, headers });
}
