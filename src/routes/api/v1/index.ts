import { createFileRoute } from "@tanstack/react-router";
import { planeManifest } from "@/lib/plane/catalog";
import { json, preflight } from "@/lib/plane/http";

export const Route = createFileRoute("/api/v1/")({
  server: {
    handlers: {
      GET: () => json(planeManifest()),
      OPTIONS: () => preflight(),
    },
  },
});
