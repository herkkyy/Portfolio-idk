const SAFE_JSONP_IDENT = /^[A-Za-z0-9_$]+$/;

export function GET(request: Request) {
  const url = new URL(request.url);
  const rawCb =
    url.searchParams.get("__callback__") ?? url.searchParams.get("callback");
  const body =
    rawCb && SAFE_JSONP_IDENT.test(rawCb)
      ? `typeof window!=="undefined"&&typeof window["${rawCb}"]==="function"&&window["${rawCb}"]({"errNo":0,"data":{}});`
      : "";

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export function POST() {
  return new Response(null, { status: 204 });
}
