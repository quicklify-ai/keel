import { createFileRoute } from "@tanstack/react-router";
import { mcpResponses } from "@/lib/plane/mcp";

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "POST, GET, DELETE, OPTIONS",
  "access-control-allow-headers": "content-type, accept, mcp-session-id, mcp-protocol-version",
  "access-control-expose-headers": "mcp-session-id",
};

function jsonRpc(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...CORS,
    },
  });
}

function sse(payload: unknown): Response {
  const data = typeof payload === "string" ? payload : JSON.stringify(payload);
  return new Response(`event: message\ndata: ${data}\n\n`, {
    status: 200,
    headers: {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-store",
      ...CORS,
    },
  });
}

export const Route = createFileRoute("/mcp")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const accept = request.headers.get("accept") ?? "";
        if (accept && !accept.includes("application/json") && !accept.includes("text/event-stream") && !accept.includes("*/*")) {
          return jsonRpc({ jsonrpc: "2.0", id: null, error: { code: -32000, message: "Accept application/json or text/event-stream." } }, 406);
        }
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return jsonRpc({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error." } }, 400);
        }
        const responses = mcpResponses(body);
        if (!responses || (Array.isArray(body) && responses.length === 0)) {
          return new Response(null, { status: 202, headers: CORS });
        }
        const payload = Array.isArray(body) ? responses : responses[0];
        const stream = accept.includes("text/event-stream") && !accept.includes("application/json");
        return stream ? sse(payload) : jsonRpc(payload);
      },
      GET: () =>
        jsonRpc(
          { jsonrpc: "2.0", id: null, error: { code: -32601, message: "This server is stateless. POST JSON-RPC to /mcp." } },
          405,
        ),
      DELETE: () => new Response(null, { status: 200, headers: CORS }),
      OPTIONS: () =>
        new Response(null, {
          status: 204,
          headers: { ...CORS, "access-control-max-age": "86400" },
        }),
    },
  },
});
