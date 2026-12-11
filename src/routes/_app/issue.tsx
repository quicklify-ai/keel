import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Button, Field, PageHeader, Sheet, formatWhen } from "@/components/plane/ui";
import { briefFields, exampleBrief, type Brief, type Directive } from "@/lib/plane/catalog";
import { usePlane } from "@/lib/plane/store";

export const Route = createFileRoute("/_app/issue")({
  head: () => ({ meta: [{ title: "Issue — Keel" }] }),
  component: Issue,
});

function Issue() {
  const bindings = usePlane((state) => state.bindings);
  const recordDirective = usePlane((state) => state.recordDirective);
  const [brief, setBrief] = useState<Brief>(exampleBrief);
  const [consumer, setConsumer] = useState("window-desk");
  const [directive, setDirective] = useState<Directive | null>(null);
  const [raw, setRaw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [copied, setCopied] = useState(false);
  const [kept, setKept] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const eligible = bindings.filter((item) => item.receiving && item.protocols.includes("idp"));

  function setField(key: keyof Brief, value: string) {
    setBrief((current) => ({ ...current, [key]: value }));
  }

  async function issue() {
    setPending(true);
    setError(null);
    setKept(false);
    const binding = eligible.find((item) => item.id === consumer);
    try {
      const response = await fetch("/api/v1/apply", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          protocol: "idp",
          consumer: binding ? binding.name : null,
          brief,
        }),
      });
      const body = (await response.json()) as Directive & { error?: string };
      if (!response.ok) {
        setDirective(null);
        setError(body.error ?? `The plane refused the brief (${response.status}).`);
        return;
      }
      setDirective(body);
      recordDirective(body);
      setKept(true);
      requestAnimationFrame(() => {
        const node = resultRef.current;
        if (!node) return;
        if (node.getBoundingClientRect().top > window.innerHeight * 0.35) {
          node.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The plane did not answer.");
    } finally {
      setPending(false);
    }
  }

  async function copy() {
    if (!directive) return;
    await navigator.clipboard.writeText(JSON.stringify(directive, null, 2));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        kicker="Desk"
        title="Issue a directive."
        lede="The example is a bakery window, and the direction is left blank on purpose. IDP will not invent a style. Post the brief — the plane answers with the protocol applied, not with a picture."
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <form
          className="flex flex-col gap-5"
          onSubmit={(event) => {
            event.preventDefault();
            void issue();
          }}
        >
          <label className="block">
            <span className="text-sm font-medium">Binding</span>
            <span className="mt-1 block text-sm text-muted">
              A local label stamped on the directive. The wire does not check it.
            </span>
            <select
              value={consumer}
              onChange={(event) => setConsumer(event.target.value)}
              className="mt-2 h-11 w-full rounded-lg border border-line bg-sheet px-3 text-sm text-ink"
            >
              <option value="">Unbound</option>
              {eligible.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>

          {briefFields().map((field) => (
            <Field
              key={field.key}
              label={field.label}
              hint={field.why}
              value={brief[field.key]}
              onChange={(value) => setField(field.key, value)}
              rows={field.key === "identity" || field.key === "requiredInformation" ? 4 : 2}
            />
          ))}

          <div className="flex flex-wrap gap-3">
            <Button tone="mark" type="submit" disabled={pending}>
              {pending ? "Issuing…" : "Issue directive"}
            </Button>
            <Button tone="sheet" onClick={() => setBrief(exampleBrief)}>
              Restore example
            </Button>
          </div>
          {error ? <p className="text-sm text-mark">{error}</p> : null}
        </form>

        <div id="directive" ref={resultRef} className="lg:sticky lg:top-6">
          {!directive ? (
            <Sheet>
              <h2 className="font-display text-2xl font-medium">Nothing issued yet</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                The response will show each instruction, the assumptions the plane had to state, and what is still unresolved.
              </p>
            </Sheet>
          ) : (
            <Sheet>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-medium">
                    {directive.brief.subject || "Untitled brief"}
                  </h2>
                  <p className="mt-1 font-mono text-xs text-muted tabular-nums">
                    {directive.protocol.version} · {formatWhen(directive.servedAt)}
                    {directive.consumer ? ` · ${directive.consumer}` : " · unbound"}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button tone={raw ? "ink" : "sheet"} onClick={() => setRaw((value) => !value)}>
                    {raw ? "Reading" : "JSON"}
                  </Button>
                  <Button tone="sheet" onClick={() => void copy()}>
                    {copied ? "Copied" : "Copy"}
                  </Button>
                </div>
              </div>
              {kept ? <p className="mt-3 text-sm text-muted">Kept in the ledger on this device.</p> : null}

              {raw ? (
                <pre className="mt-4 max-h-[40rem] overflow-auto rounded-xl bg-ink p-4 font-mono text-sm leading-relaxed break-words whitespace-pre-wrap text-paper">
                  {JSON.stringify(directive, null, 2)}
                </pre>
              ) : (
                <div className="mt-5 flex flex-col gap-5">
                  {directive.unresolved.length > 0 ? (
                    <div>
                      <h3 className="font-mono text-xs tracking-widest text-mark">Unresolved</h3>
                      <ul className="mt-2 flex flex-col gap-2 text-sm leading-relaxed">
                        {directive.unresolved.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {directive.assumptions.length > 0 ? (
                    <div>
                      <h3 className="font-mono text-xs tracking-widest text-muted">Assumptions</h3>
                      <ul className="mt-2 flex flex-col gap-2 text-sm leading-relaxed text-muted">
                        {directive.assumptions.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  <ol className="flex flex-col gap-4 border-t border-line pt-4">
                    {directive.steps.map((step) => (
                      <li key={step.n}>
                        <p className="font-mono text-xs text-mark tabular-nums">Instruction {step.n}</p>
                        <p className="mt-1 text-sm leading-relaxed text-muted">{step.instruction}</p>
                        <p className="mt-2 text-sm leading-relaxed">{step.application}</p>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </Sheet>
          )}
        </div>
      </div>
    </div>
  );
}
