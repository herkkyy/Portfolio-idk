// Absorbs Chromium extension tracker polling (/hybridaction/zybTrackerStatisticsAction)
// with an empty response so dev/prod logs and browser console stay free of 404 noise.
export function GET() {
  return new Response("", {
    status: 200,
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}

export function POST() {
  return new Response(null, { status: 204 });
}
