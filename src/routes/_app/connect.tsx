import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button, PageHeader, Sheet } from "@/components/plane/ui";

export const Route = createFileRoute("/_app/connect")({
  head: () => ({ meta: [{ title: "MCP — Keel" }] }),
  component: Connect,
});

const TOOLS = [
  { name: "list_protocols", detail: "What the plane is serving." },
  { name: "read_protocol", detail: "One document, JSON or markdown. Start with idp." },
  { name: "apply_idp", detail: "A brief in, a directive out. Not an image." },
  { name: "offer_input", detail: "One model's proposal. It does not decide, and it is not stored." },
  { name: "list_kb", detail: "The MCP shelf on the wire. Keel only, until that changes." },
];

function Connect() {
  const [origin, setOrigin] = useState("");
  const [copied, setCopied] = useState(false);
  const [probe, setProbe] = useState<string | null>(null);
  const [probing, setProbing] = useState(false);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const url = origin ? `${origin}/mcp` : "/mcp";
  const config = `{
  "mcpServers": {
    "keel": {
      "url": "${url}"
    }
  }
}`;

  async function copy() {
    await navigator.clipboard.writeText(config);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  async function probeServer() {
    setProbing(true);
    setProbe(null);
    try {
      const response = await fetch("/mcp", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          accept: "application/json, text/event-stream",
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "initialize",
          params: {
            protocolVersion: "2025-03-26",
            capabilities: {},
            clientInfo: { name: "keel-console", version: "0.1.0" },
          },
        }),
      });
      const body = (await response.json()) as {
        result?: { protocolVersion?: string; serverInfo?: { name?: string; version?: string } };
        error?: { message?: string };
      };
      if (!response.ok || body.error) {
        setProbe(body.error?.message ?? `The server answered ${response.status}.`);
        return;
      }
      const info = body.result?.serverInfo;
      setProbe(
        `${info?.name ?? "Keel"} ${info?.version ?? ""} · protocol ${body.result?.protocolVersion ?? "unknown"} · stateless`,
      );
    } catch (reason) {
      setProbe(reason instanceof Error ? reason.message : "The server did not answer.");
    } finally {
      setProbing(false);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        kicker="MCP"
        title="A protocol server in front."
        lede="Clients that speak the Model Context Protocol post JSON-RPC here. They get the same documents as the HTTP API: the Intentional Design Protocol, the three contracts beside it, and a directive when they send a brief."
      />

      <Sheet>
        <h2 className="font-display text-2xl font-medium">Endpoint</h2>
        <p className="mt-2 font-mono text-sm break-all text-ink">{url}</p>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
          Streamable HTTP, one path, no session. There is no login. A binding name passed to <span className="font-mono text-ink">apply_idp</span> is a label, not a credential. The server does not keep the call.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button tone="mark" onClick={() => void probeServer()} disabled={probing}>
            {probing ? "Asking…" : "Initialize"}
          </Button>
          <Button tone="sheet" onClick={() => void copy()}>
            {copied ? "Copied" : "Copy config"}
          </Button>
        </div>
        {probe ? <p className="mt-3 text-sm text-muted">{probe}</p> : null}
        <pre className="mt-4 overflow-auto rounded-xl bg-ink p-4 font-mono text-sm leading-relaxed break-words whitespace-pre-wrap text-paper">
          {config}
        </pre>
      </Sheet>

      <section>
        <h2 className="font-display text-2xl font-medium">Tools</h2>
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {TOOLS.map((tool) => (
            <li key={tool.name} className="flex flex-col gap-1 py-4 md:flex-row md:items-baseline md:gap-6">
              <span className="w-40 shrink-0 font-mono text-sm text-mark">{tool.name}</span>
              <span className="text-sm leading-relaxed text-muted">{tool.detail}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="max-w-2xl text-sm leading-relaxed text-muted">
        <p>
          Resources use the <span className="font-mono text-ink">keel://</span> scheme. <span className="font-mono text-ink">keel://protocols/idp</span> is the draft as JSON. Add <span className="font-mono text-ink">.md</span> for the prompt text. <span className="font-mono text-ink">keel://plane</span> is the manifest, including the inconclusive IDP-001 record.
        </p>
      </section>
    </div>
  );
}
