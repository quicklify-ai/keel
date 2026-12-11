import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageHeader, Sheet } from "@/components/plane/ui";
import { IDP_SOURCE, PROTOCOL_SUMMARIES } from "@/lib/plane/catalog";

export const Route = createFileRoute("/_app/")({
  head: () => ({ meta: [{ title: "Overview — Keel" }] }),
  component: Overview,
});

type Manifest = {
  plane?: string;
  serving?: { id: string; version: string; status: string }[];
  auth?: string;
};

function Overview() {
  const [manifest, setManifest] = useState<Manifest | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancel = false;
    fetch("/api/v1")
      .then(async (response) => {
        if (!response.ok) throw new Error(`The plane answered ${response.status}.`);
        return response.json() as Promise<Manifest>;
      })
      .then((body) => {
        if (!cancel) setManifest(body);
      })
      .catch((reason: unknown) => {
        if (!cancel) setError(reason instanceof Error ? reason.message : "The plane did not answer.");
      });
    return () => {
      cancel = true;
    };
  }, []);

  return (
    <div className="flex flex-col gap-10">
      <PageHeader
        kicker="Control plane"
        title="The plane is serving."
        lede="Your goal, in your words: introducing ICP and creating an MCP KB, in the water before the wave. Keel also publishes the Intentional Design Protocol. It does not generate images, score quality, or claim that draft is proven."
      />

      <Sheet>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="font-display text-2xl font-medium">On the wire</h2>
          <p className="font-mono text-xs text-muted">
            {error ? error : manifest ? `${manifest.serving?.length ?? 0} documents · live` : "Asking the plane…"}
          </p>
        </div>
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {PROTOCOL_SUMMARIES.map((item) => {
            const live = manifest?.serving?.find((served) => served.id === item.id);
            return (
              <li key={item.id}>
                <Link
                  to="/protocols/$id"
                  params={{ id: item.id }}
                  className="flex flex-col gap-1 py-4 md:flex-row md:items-baseline md:gap-6"
                >
                  <span className="w-28 shrink-0 font-mono text-sm text-mark">{item.id}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-xl">{item.name}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-muted">{item.role}</span>
                  </span>
                  <span className="shrink-0 font-mono text-xs text-muted tabular-nums">
                    {live?.version ?? item.version}
                    <span className="mt-1 block md:text-right">{item.planeContract ? "plane contract" : item.id.startsWith("oic") ? "upstream reference" : "upstream draft"}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-sm leading-relaxed text-muted">
          Fetch <span className="font-mono text-ink">/api/v1</span> for the manifest, or{" "}
          <span className="font-mono text-ink">/api/v1/protocols/idp</span> for the draft. Add{" "}
          <span className="font-mono text-ink">?format=md</span> for the prompt text. Post a brief to{" "}
          <span className="font-mono text-ink">/api/v1/apply</span> and the plane returns a directive — still not an image. Models can speak MCP at{" "}
          <Link to="/connect" className="text-ink underline decoration-line underline-offset-4">
            /mcp
          </Link>
          . The shelf on the wire is <span className="font-mono text-ink">/api/v1/kb</span>.
        </p>
      </Sheet>

      <Sheet>
        <h2 className="font-display text-2xl font-medium">For Claude</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          The archive is the source and the receipt. Grok packed it. This link is a file on this page, not a path in the chat.
        </p>
        <a
          href="/keel-for-claude.zip"
          download="keel-for-claude.zip"
          className="mt-5 inline-flex h-11 items-center rounded-lg bg-mark px-4 text-sm font-medium text-paper"
        >
          Download keel-for-claude.zip
        </a>
      </Sheet>

      <div className="grid gap-4 md:grid-cols-2">
        <Sheet>
          <h2 className="font-display text-2xl font-medium">Issue a directive</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            A brief goes in. The eleven IDP instructions come back filled with that brief, plus whatever the brief left open.
          </p>
          <Link
            to="/issue"
            className="mt-5 inline-flex h-11 items-center rounded-lg bg-mark px-4 text-sm font-medium text-paper"
          >
            Open the desk
          </Link>
        </Sheet>
        <Sheet>
          <h2 className="font-display text-2xl font-medium">MCP shelf</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            One server is on the wire: this plane, serving IDP. Add the ones you are holding. They stay in this browser. The wave has not arrived, and the shelf does not pretend it has.
          </p>
          <Link
            to="/shelf"
            className="mt-5 inline-flex h-11 items-center rounded-lg bg-mark px-4 text-sm font-medium text-paper"
          >
            Open the shelf
          </Link>
        </Sheet>
      </div>

      <section className="max-w-3xl border-t border-line pt-6 text-sm leading-relaxed text-muted">
        <p>
          IDP 0.1.0-draft is provisional and unvalidated. The IDP-001 checkpoint on 10 December 2026 was inconclusive:
          no participant responses were reported. A 0–4 score is an exploratory heuristic, not a detector and not a pass
          mark. No open-source license has been selected.
        </p>
        <p className="mt-3">
          Upstream:{" "}
          <a className="text-ink underline decoration-line underline-offset-4" href={IDP_SOURCE}>
            quicklify-ai/intentional-design-protocol
          </a>
          . Keel serves that text. It does not relicense it, and it does not speak for Quicklify.
        </p>
      </section>
    </div>
  );
}
