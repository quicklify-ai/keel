import { createFileRoute } from "@tanstack/react-router";
import { kbDocument } from "@/lib/plane/kb";
import { json, preflight } from "@/lib/plane/http";

export const Route = createFileRoute("/api/v1/kb")({
  server: {
    handlers: {
      GET: () => json(kbDocument()),
      OPTIONS: () => preflight(),
    },
  },
});
