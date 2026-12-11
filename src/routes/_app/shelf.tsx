import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button, PageHeader, Sheet, formatWhen } from "@/components/plane/ui";
import { SHELF } from "@/lib/plane/kb";
import { usePlane, type HoldingTransport } from "@/lib/plane/store";

export const Route = createFileRoute("/_app/shelf")({
  head: () => ({ meta: [{ title: "Shelf — Keel" }] }),
  component: ShelfPage,
});

const TRANSPORTS: { id: HoldingTransport; label: string }[] = [
  { id: "streamable-http", label: "HTTP" },
  { id: "sse", label: "SSE" },
  { id: "stdio", label: "stdio" },
];

function ShelfPage() {
  const holdings = usePlane((state) => state.holdings);
  const addHolding = usePlane((state) => state.addHolding);
  const removeHolding = usePlane((state) => state.removeHolding);
  const [origin, setOrigin] = useState("");
  const [name, setName] = useState("");
  const [endpoint, setEndpoint] = useState("");
  const [transport, setTransport] = useState<HoldingTransport>("streamable-http");
  const [holds, setHolds] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [wireCount, setWireCount] = useState<number | null>(null);

  useEffect(() => {
    setOrigin(window.location.origin);
    let cancel = false;
    fetch("/api/v1/kb")
      .then(async (response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.json() as Promise<{ servers?: unknown[] }>;
      })
      .then((body) => {
        if (!cancel) setWireCount(body.servers?.length ?? 0);
      })
      .catch(() => {
        if (!cancel) setWireCount(null);
      });
    return () => {
      cancel = true;
    };
  }, []);

  const keelUrl = origin ? `${origin}/mcp` : "/mcp";

  async function copyKeel() {
    await navigator.clipboard.writeText(keelUrl);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  function add() {
    if (!name.trim() || !endpoint.trim()) {
      setError("A holding needs a name and an endpoint.");
      return;
    }
    addHolding({
      name: name.trim(),
      endpoint: endpoint.trim(),
      transport,
      holds: holds.trim(),
      note: note.trim(),
    });
    setName("");
    setEndpoint("");
    setHolds("");
    setNote("");
    setTransport("streamable-http");
    setError(null);
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        kicker="MCP shelf"
        title="In the water before the wave."
        lede="Introducing ICP and creating an MCP KB. Your words, still being formulated. The wire has one server, because that is how many this plane can answer for."
      />

      <Sheet>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="font-display text-2xl font-medium">On the wire</h2>
          <p className="font-mono text-xs text-muted">
            {wireCount === null ? "Asking the plane…" : `${wireCount} ${wireCount === 1 ? "server" : "servers"} · live`}
          </p>
        </div>
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {SHELF.map((server) => (
            <li key={server.id} className="py-4">
              <div className="flex flex-col gap-1 md:flex-row md:items-baseline md:gap-6">
                <span className="w-28 shrink-0 font-mono text-sm text-mark">{server.id}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-xl">{server.name}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-muted">{server.holds}</span>
                </span>
                <span className="shrink-0 font-mono text-xs text-muted">{server.transport}</span>
              </div>
              <p className="mt-3 font-mono text-xs break-all text-ink">{keelUrl}</p>
              <p className="mt-2 text-sm text-muted">{server.tools.join(" · ")}</p>
              <Button tone="sheet" className="mt-3" onClick={() => void copyKeel()}>
                {copied ? "Copied" : "Copy endpoint"}
              </Button>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm leading-relaxed text-muted">
          Fetch <span className="font-mono text-ink">/api/v1/kb</span>, or call{" "}
          <span className="font-mono text-ink">list_kb</span>. Neither one includes what you add below.
        </p>
      </Sheet>

      <Sheet>
        <h2 className="font-display text-2xl font-medium">Holding</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Servers you want to keep. They stay in this browser. They are not part of the knowledge base until the goal says a server belongs on the wire.
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium">Name</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mt-2 h-11 w-full rounded-lg border border-line bg-paper px-3 text-sm text-ink outline-none focus:border-ink"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium">Endpoint</span>
            <input
              value={endpoint}
              onChange={(event) => setEndpoint(event.target.value)}
              className="mt-2 h-11 w-full rounded-lg border border-line bg-paper px-3 text-sm text-ink outline-none focus:border-ink"
            />
          </label>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {TRANSPORTS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={transport === item.id}
              onClick={() => setTransport(item.id)}
              className={`h-11 rounded-lg px-3 text-sm ${transport === item.id ? "bg-ink text-paper" : "border border-line bg-paper text-ink"}`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <label className="mt-3 block">
          <span className="text-sm font-medium">What it holds</span>
          <textarea
            value={holds}
            rows={2}
            onChange={(event) => setHolds(event.target.value)}
            className="mt-2 w-full resize-y rounded-lg border border-line bg-paper px-3 py-2 text-sm leading-relaxed text-ink outline-none focus:border-ink"
          />
        </label>
        <label className="mt-3 block">
          <span className="text-sm font-medium">Note</span>
          <textarea
            value={note}
            rows={2}
            onChange={(event) => setNote(event.target.value)}
            className="mt-2 w-full resize-y rounded-lg border border-line bg-paper px-3 py-2 text-sm leading-relaxed text-ink outline-none focus:border-ink"
          />
        </label>
        {error ? <p className="mt-3 text-sm text-mark">{error}</p> : null}
        <Button tone="mark" className="mt-4" onClick={add}>
          Hold this server
        </Button>

        {holdings.length === 0 ? (
          <p className="mt-6 border-t border-line pt-4 text-sm text-muted">Nothing else is held yet.</p>
        ) : (
          <ul className="mt-6 divide-y divide-line border-t border-line">
            {holdings.map((item) => (
              <li key={item.id} className="py-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-xl">{item.name}</h3>
                  <span className="font-mono text-xs text-muted">{item.transport}</span>
                </div>
                <p className="mt-1 font-mono text-xs break-all text-ink">{item.endpoint}</p>
                {item.holds ? <p className="mt-2 text-sm leading-relaxed text-muted">{item.holds}</p> : null}
                {item.note ? <p className="mt-1 text-sm leading-relaxed">{item.note}</p> : null}
                <p className="mt-2 font-mono text-xs text-muted tabular-nums">{formatWhen(item.addedAt)}</p>
                <Button tone="sheet" className="mt-3" onClick={() => removeHolding(item.id)}>
                  Release
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Sheet>
    </div>
  );
}
