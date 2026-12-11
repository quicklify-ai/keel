const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, OPTIONS",
  "access-control-allow-headers": "content-type, accept",
};

export function json(body: unknown, status = 200, cache = "public, max-age=60"): Response {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": cache,
      ...CORS,
    },
  });
}

export function text(body: string, contentType: string): Response {
  return new Response(body, {
    status: 200,
    headers: {
      "content-type": contentType,
      "cache-control": "public, max-age=60",
      ...CORS,
    },
  });
}

export function preflight(): Response {
  return new Response(null, {
    status: 204,
    headers: { ...CORS, "access-control-max-age": "86400" },
  });
}
