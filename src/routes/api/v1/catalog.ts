import { createFileRoute } from "@tanstack/react-router";
import { PROTOCOL_SUMMARIES } from "@/lib/plane/catalog";
import { json, preflight } from "@/lib/plane/http";

export const Route = createFileRoute("/api/v1/catalog")({
  server: {
    handlers: {
      GET: () =>
        json({
          serving: PROTOCOL_SUMMARIES.map((item) => ({
            ...item,
            href: `/api/v1/protocols/${item.id}`,
            markdown: `/api/v1/protocols/${item.id}?format=md`,
          })),
        }),
      OPTIONS: () => preflight(),
    },
  },
});
