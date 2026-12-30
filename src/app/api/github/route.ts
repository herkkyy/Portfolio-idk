import { getCalendar } from "@/server/contributions";

export async function GET() {
  const { days, status, seconds } = await getCalendar();
  const headers = new Headers({ "Cache-Control": days ? "public, max-age=300" : "no-store" });
  if (status === 429) headers.set("Retry-After", String(seconds));
  const year = days?.reduce((sum, day) => sum + day.count, 0);
  return Response.json({ days: days?.slice(-22 * 7) ?? null, year }, { status, headers });
}
