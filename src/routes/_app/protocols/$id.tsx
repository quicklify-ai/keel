import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button, PageHeader, Sheet } from "@/components/plane/ui";
import {
  IDP_INSTRUCTIONS,
  IDP_LIMITS,
  IDP_PURPOSE,
  IDP_RECORD,
  IDP_SOURCE,
  REVIEW_DIMENSIONS,
  REVIEW_SCORE_NOTE,
  briefFields,
  isProtocolId,
  protocolDocument,
  summary,
  type ProtocolId,
} from "@/lib/plane/catalog";
import { OIC_COMMIT, OIC_LICENSE, OIC_SOURCE } from "@/lib/plane/oic";

export const Route = createFileRoute("/_app/protocols/$id")({
  head: ({ params }) => ({
    meta: [{ title: `${params.id} — Keel` }],
  }),
  component: ProtocolPage,
});

function ProtocolPage() {
  const { id } = Route.useParams();
  if (!isProtocolId(id)) {
    return (
      <div>
        <h1 className="font-display text-4xl font-medium">Not served</h1>
        <p className="mt-3 text-muted">The plane has no document called {id}.</p>
        <Link to="/protocols" className="mt-6 inline-flex h-11 items-center text-sm text-mark">
          Back to the catalog
        </Link>
      </div>
    );
  }
  return <ProtocolBody id={id} />;
}

function ProtocolBody({ id }: { id: ProtocolId }) {
  const meta = summary(id);
  const [format, setFormat] = useState<"json" | "md">("json");
  const [served, setServed] = useState<{ status: number; type: string; text: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancel = false;
    setServed(null);
    setError(null);
    const query = format === "md" ? "?format=md" : "";
    fetch(`/api/v1/protocols/${id}${query}`)
      .then(async (response) => {
        const text = await response.text();
        if (!cancel) {
          setServed({
            status: response.status,
            type: response.headers.get("content-type") ?? "",
            text,
          });
        }
      })
      .catch((reason: unknown) => {
        if (!cancel) setError(reason instanceof Error ? reason.message : "Fetch failed.");
      });
    return () => {
      cancel = true;
    };
  }, [id, format]);

  async function copy() {
    const text = served?.text ?? JSON.stringify(protocolDocument(id), null, 2);
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader kicker={meta.planeContract ? "Plane contract" : "Upstream draft"} title={meta.name} lede={meta.role} />

      <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-muted">
        <span>{meta.version}</span>
        <span>{meta.status}</span>
        <span className="tabular-nums">{meta.updated}</span>
        {id === "idp" ? (
          <a className="text-ink underline decoration-line underline-offset-4" href={IDP_SOURCE}>
            source
          </a>
        ) : null}
        {id === "oic" || id === "oic-howto" ? (
          <a className="text-ink underline decoration-line underline-offset-4" href={OIC_SOURCE}>
            source
          </a>
        ) : null}
        {id === "oic" || id === "oic-howto" ? <span>{OIC_LICENSE}</span> : null}
        {id === "oic" || id === "oic-howto" ? <span>{OIC_COMMIT.slice(0, 12)}</span> : null}
      </div>

      <Document id={id} />

      <Sheet>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-medium">Served document</h2>
          <div className="flex gap-2">
            <Button tone={format === "json" ? "ink" : "sheet"} onClick={() => setFormat("json")}>
              JSON
            </Button>
            <Button tone={format === "md" ? "ink" : "sheet"} onClick={() => setFormat("md")}>
              Markdown
            </Button>
            <Button tone="sheet" onClick={() => void copy()}>
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
        </div>
        <p className="mt-2 font-mono text-xs text-muted">
          {error
            ? error
            : served
              ? `${served.status} · ${served.type.split(";")[0]} · ${served.text.length.toLocaleString()} bytes`
              : "Fetching from the plane…"}
        </p>
        <pre className="mt-4 max-h-[32rem] overflow-auto rounded-xl bg-ink p-4 font-mono text-sm leading-relaxed break-words whitespace-pre-wrap text-paper">
          {served?.text ?? " "}
        </pre>
      </Sheet>
    </div>
  );
}

function Document({ id }: { id: ProtocolId }) {
  if (id === "oic" || id === "oic-howto") {
    const doc = protocolDocument(id);
    const body = typeof doc.body === "string" ? doc.body : "";
    return (
      <div className="max-w-2xl">
        <p className="text-sm leading-relaxed text-muted">
          Upstream text, unchanged. Not IDP, not ICP, not a score, and not binding on Keel.
        </p>
        <pre className="mt-4 overflow-auto rounded-xl border border-line bg-paper p-4 font-mono text-sm leading-relaxed whitespace-pre-wrap text-ink">
          {body}
        </pre>
      </div>
    );
  }

  if (id === "idp") {
    return (
      <div className="flex flex-col gap-8">
        <section className="max-w-2xl">
          <h2 className="font-display text-2xl font-medium">Purpose</h2>
          <p className="mt-3 leading-relaxed">{IDP_PURPOSE}</p>
        </section>
        <section>
          <h2 className="font-display text-2xl font-medium">Instructions</h2>
          <ol className="mt-4 flex flex-col gap-4">
            {IDP_INSTRUCTIONS.map((text, index) => (
              <li key={text} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3">
                <span className="font-mono text-sm text-mark tabular-nums">{index + 1}</span>
                <p className="leading-relaxed">{text}</p>
              </li>
            ))}
          </ol>
        </section>
        <section>
          <h2 className="font-display text-2xl font-medium">Review questions</h2>
          <ul className="mt-4 flex flex-col gap-3">
            {REVIEW_DIMENSIONS.map((item) => (
              <li key={item.name}>
                <span className="font-medium">{item.name}. </span>
                <span className="text-muted">{item.question}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">{REVIEW_SCORE_NOTE}</p>
        </section>
        <section className="max-w-2xl border-t border-line pt-6">
          <h2 className="font-display text-2xl font-medium">Limits</h2>
          <p className="mt-3 leading-relaxed text-muted">{IDP_LIMITS}</p>
          <p className="mt-3 leading-relaxed text-muted">{IDP_RECORD}</p>
        </section>
      </div>
    );
  }

  if (id === "brief") {
    return (
      <ul className="flex flex-col gap-4">
        {briefFields().map((field) => (
          <li key={field.key} className="border-b border-line pb-4">
            <span className="font-medium">{field.label}</span>
            <span className="ml-2 font-mono text-xs text-muted">{field.key}</span>
            <p className="mt-1 text-sm leading-relaxed text-muted">{field.why}</p>
          </li>
        ))}
      </ul>
    );
  }

  if (id === "review") {
    return (
      <div className="max-w-2xl">
        <ul className="flex flex-col gap-3">
          {REVIEW_DIMENSIONS.map((item) => (
            <li key={item.name}>
              <span className="font-medium">{item.name}. </span>
              <span className="text-muted">{item.question}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm leading-relaxed text-muted">{REVIEW_SCORE_NOTE}</p>
        <p className="mt-3 text-sm leading-relaxed text-muted">{IDP_LIMITS}</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl text-sm leading-relaxed">
      <p>Present the result with a concise rationale, the material assumptions, the unresolved issues, and AI attribution that names the protocol and version.</p>
      <p className="mt-3 text-muted">Never claim empirical effectiveness without evidence. Never use a review score as proof, or as a way to say whether a model made the work.</p>
    </div>
  );
}
