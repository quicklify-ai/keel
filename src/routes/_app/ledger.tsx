import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button, PageHeader, formatWhen } from "@/components/plane/ui";
import { REVIEW_DIMENSIONS } from "@/lib/plane/catalog";
import { usePlane } from "@/lib/plane/store";

export const Route = createFileRoute("/_app/ledger")({
  head: () => ({ meta: [{ title: "Ledger — Keel" }] }),
  component: Ledger,
});

function Ledger() {
  const ledger = usePlane((state) => state.ledger);
  const removeEntry = usePlane((state) => state.removeEntry);
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        kicker="Ledger"
        title="What this browser issued."
        lede="Directives and reviews stay here, on this device. Clearing the browser clears them. The plane does not keep a copy, and a review here is not a research finding."
      />

      {ledger.length === 0 ? (
        <p className="max-w-xl border-y border-line py-8 text-muted">
          Nothing yet. Issue a directive or keep a review, and it will show up in this list.
        </p>
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {ledger.map((entry) => (
            <li key={entry.id} className="py-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-2xl font-medium">{entry.title}</h2>
                <time className="font-mono text-xs text-muted tabular-nums" dateTime={entry.at}>
                  {formatWhen(entry.at)}
                </time>
              </div>
              <p className="mt-1 font-mono text-xs text-mark">
                {entry.kind === "directive" ? "directive" : "review · not a finding"}
              </p>
              {entry.kind === "directive" ? (
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
                  {entry.payload.unresolved.length} unresolved · {entry.payload.assumptions.length} assumptions
                  {entry.payload.consumer ? ` · ${entry.payload.consumer}` : ""}
                </p>
              ) : (
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
                  {REVIEW_DIMENSIONS.map((item) => {
                    const score = entry.scores[item.name];
                    return `${item.name} ${score == null ? "—" : score}`;
                  }).join(" · ")}
                </p>
              )}
              {entry.kind === "review" && entry.note ? (
                <p className="mt-2 max-w-2xl text-sm leading-relaxed">{entry.note}</p>
              ) : null}
              <div className="mt-3 flex gap-2">
                {entry.kind === "directive" ? (
                  <Button tone="sheet" onClick={() => setOpen(open === entry.id ? null : entry.id)}>
                    {open === entry.id ? "Hide" : "Show directive"}
                  </Button>
                ) : null}
                <Button tone="sheet" onClick={() => removeEntry(entry.id)}>
                  Remove
                </Button>
              </div>
              {entry.kind === "directive" && open === entry.id ? (
                <pre className="mt-4 max-h-96 overflow-auto rounded-xl bg-ink p-4 font-mono text-sm leading-relaxed break-words whitespace-pre-wrap text-paper">
                  {JSON.stringify(entry.payload, null, 2)}
                </pre>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
