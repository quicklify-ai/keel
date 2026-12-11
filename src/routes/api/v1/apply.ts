import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { applyIdp, isProtocolId } from "@/lib/plane/catalog";
import { json, preflight } from "@/lib/plane/http";

const textField = z.string().max(1200).optional().default("");

const applySchema = z.object({
  protocol: z.string().max(64),
  consumer: z.string().max(80).nullable().optional(),
  brief: z.object({
    subject: textField,
    audience: textField,
    objective: textField,
    medium: textField,
    requiredInformation: textField,
    desiredAction: textField,
    identity: textField,
    exactCopy: textField,
    prohibitions: textField,
    directionNotes: textField,
  }),
});

export const Route = createFileRoute("/api/v1/apply")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return json({ error: "The body was not JSON." }, 400, "no-store");
        }
        const parsed = applySchema.safeParse(body);
        if (!parsed.success) {
          return json(
            {
              error: "The brief was not acceptable.",
              issues: parsed.error.issues.map((issue) => ({
                path: issue.path.join("."),
                message: issue.message,
              })),
            },
            400,
            "no-store",
          );
        }
        const protocol = parsed.data.protocol;
        if (protocol !== "idp") {
          return json(
            {
              error: "Only the Intentional Design Protocol is applied into a directive.",
              hint: isProtocolId(protocol)
                ? "That document is fetched, not applied."
                : "That document is not served.",
              fetch: isProtocolId(protocol) ? `/api/v1/protocols/${protocol}` : "/api/v1",
            },
            400,
            "no-store",
          );
        }
        const consumer = parsed.data.consumer?.trim() ? parsed.data.consumer.trim() : null;
        return json(applyIdp(parsed.data.brief, new Date().toISOString(), consumer), 200, "no-store");
      },
      OPTIONS: () => preflight(),
    },
  },
});
