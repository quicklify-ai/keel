import { createFileRoute } from "@tanstack/react-router";
import { serveMcp } from "@/lib/plane/mcp";

export const Route = createFileRoute("/mcp")({
  server: {
    handlers: {
      POST: ({ request }) => {
        const origin = request.headers.get("origin");
        if (origin && origin !== new URL(request.url).origin) {
          return new Response("Origin is not allowed.", { status: 403 });
        }
        return serveMcp(request);
      },
      GET: () =>
        new Response("Connect with an MCP client using HTTP POST.", {
          status: 405,
          headers: { Allow: "POST" },
        }),
    },
  },
});
