import { createFileRoute } from "@tanstack/react-router";
import { isProtocolId, protocolDocument, protocolMarkdown, PROTOCOL_SUMMARIES } from "@/lib/plane/catalog";
import { json, preflight, text } from "@/lib/plane/http";

export const Route = createFileRoute("/api/v1/protocols/$id")({
  server: {
    handlers: {
      GET: ({ request, params }) => {
        const id = params.id;
        if (!isProtocolId(id)) {
          return json(
            {
              error: "This plane does not serve that document.",
              id,
              serving: PROTOCOL_SUMMARIES.map((item) => item.id),
            },
            404,
            "no-store",
          );
        }
        const url = new URL(request.url);
        const format = url.searchParams.get("format");
        const accept = request.headers.get("accept") ?? "";
        const wantsMarkdown =
          format === "md" || format === "markdown" || (!format && accept.includes("text/markdown"));
        if (wantsMarkdown) return text(protocolMarkdown(id), "text/markdown; charset=utf-8");
        return json(protocolDocument(id));
      },
      OPTIONS: () => preflight(),
    },
  },
});
