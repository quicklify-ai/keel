import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button, PageHeader, Sheet, formatWhen } from "@/components/plane/ui";
import {
  SOURCES,
  askPrompt,
  fingerprint,
  holdingReasons,
  sourceLabel,
  type SourceId,
  type SourceMark,
} from "@/lib/plane/filter";
import { usePlane } from "@/lib/plane/store";

export const Route = createFileRoute("/_app/filter")({
  head: () => ({ meta: [{ title: "Filter — Keel" }] }),
  component: FilterDesk,
});

const MARKS: { id: SourceMark; label: string }[] = [
  { id: "unset", label: "Open" },
  { id: "keep", label: "Keep" },
  { id: "hold", label: "Hold" },
  { id: "drop", label: "Drop" },
];

function FilterDesk() {
  const round = usePlane((state) => state.round);
  const setGuidance = usePlane((state) => state.setGuidance);
  const setSource = usePlane((state) => state.setSource);
  const setDecision = usePlane((state) => state.setDecision);
  const [copied, setCopied] = useState<SourceId | null>(null);
  const [rationale, setRationale] = useState("");
  const [picked, setPicked] = useState<SourceId | "mix" | "">("");
  const [error, setError] = useState<string | null>(null);

  const reasons = holdingReasons(round);
  const kept = SOURCES.filter((source) => round.sources[source.id].mark === "keep");
  const currentPrint = fingerprint(round);
  const stale = round.decision !== null && round.decision.fingerprint !== currentPrint;

  async function copyPrompt(id: SourceId) {
    await navigator.clipboard.writeText(askPrompt(id));
    setCopied(id);
    window.setTimeout(() => setCopied(null), 1600);
  }

  function decide() {
    if (reasons.length > 0) {
      setError(reasons[0]);
      return;
    }
    if (!rationale.trim()) {
      setError("Write why this is the one you are willing to use. The plane will not invent that reason.");
      return;
    }
    if (picked === "") {
      setError("Choose a proposal you marked keep, or mix if you are keeping more than one.");
      return;
    }
    if (picked !== "mix" && !kept.some((source) => source.id === picked)) {
      setError("Choose a proposal you marked keep, or mix if you are keeping more than one.");
      return;
    }
    if (picked === "mix" && kept.length < 2) {
      setError("A mix needs at least two proposals marked keep.");
      return;
    }
    setDecision({
      picked,
      rationale: rationale.trim(),
      at: new Date().toISOString(),
      fingerprint: currentPrint,
    });
    setError(null);
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        kicker="Filter"
        title="Four inputs. Your goal decides."
        lede="Claude, ChatGPT, Gemini, and Grok each propose. They do not see the goal unless you choose to give it to them. Nothing here is chosen until the goal is written down and every proposal has been kept, held, or dropped."
      />

      <Sheet>
        <h2 className="font-display text-2xl font-medium">Your goal</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Your words, as you said them. Still formulating. ICP stays ICP. The models are not sent this unless you hand it to them.
        </p>
        <textarea
          value={round.guidance}
          rows={4}
          onChange={(event) => setGuidance(event.target.value)}
          placeholder="The goal is still yours to write."
          className="mt-4 w-full resize-y rounded-lg border border-line bg-paper px-3 py-2 text-sm leading-relaxed text-ink outline-none placeholder:text-muted focus:border-ink"
        />
      </Sheet>

      <div className="grid gap-4 lg:grid-cols-2">
        {SOURCES.map((source) => {
          const slot = round.sources[source.id];
          return (
            <section key={source.id} className="sheet flex flex-col gap-3 p-5">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-display text-2xl font-medium">{source.label}</h2>
                <span className="font-mono text-xs text-muted">{slot.mark}</span>
              </div>
              <textarea
                value={slot.text}
                rows={8}
                onChange={(event) => setSource(source.id, { text: event.target.value })}
                placeholder="Paste their proposal. Not a verdict."
                className="w-full resize-y rounded-lg border border-line bg-paper px-3 py-2 text-sm leading-relaxed text-ink outline-none placeholder:text-muted focus:border-ink"
              />
              <textarea
                value={slot.note}
                rows={2}
                onChange={(event) => setSource(source.id, { note: event.target.value })}
                placeholder="What you noticed. Optional."
                className="w-full resize-y rounded-lg border border-line bg-paper px-3 py-2 text-sm leading-relaxed text-ink outline-none placeholder:text-muted focus:border-ink"
              />
              <div className="flex flex-wrap gap-2">
                {MARKS.map((mark) => (
                  <button
                    key={mark.id}
                    type="button"
                    aria-pressed={slot.mark === mark.id}
                    onClick={() => setSource(source.id, { mark: mark.id })}
                    className={`h-11 rounded-lg px-3 text-sm ${slot.mark === mark.id ? "bg-ink text-paper" : "border border-line bg-paper text-ink"}`}
                  >
                    {mark.label}
                  </button>
                ))}
              </div>
              <Button tone="sheet" onClick={() => void copyPrompt(source.id)}>
                {copied === source.id ? "Copied" : `Ask ${source.label}`}
              </Button>
            </section>
          );
        })}
      </div>

      <Sheet>
        <h2 className="font-display text-2xl font-medium">Decision</h2>
        {reasons.length > 0 ? (
          <ul className="mt-3 flex flex-col gap-2 text-sm leading-relaxed text-muted">
            {reasons.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm leading-relaxed text-muted">
            The filter is complete. Choosing is still yours. It is not a finding, and it does not mean the work is proven.
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {kept.map((source) => (
            <button
              key={source.id}
              type="button"
              aria-pressed={picked === source.id}
              onClick={() => setPicked(source.id)}
              className={`h-11 rounded-lg px-3 text-sm ${picked === source.id ? "bg-mark text-paper" : "border border-line bg-paper text-ink"}`}
            >
              {source.label}
            </button>
          ))}
          <button
            type="button"
            aria-pressed={picked === "mix"}
            onClick={() => setPicked("mix")}
            className={`h-11 rounded-lg px-3 text-sm ${picked === "mix" ? "bg-mark text-paper" : "border border-line bg-paper text-ink"}`}
          >
            Mix
          </button>
        </div>

        <label className="mt-4 block">
          <span className="text-sm font-medium">Why this one</span>
          <textarea
            value={rationale}
            rows={3}
            onChange={(event) => setRationale(event.target.value)}
            className="mt-2 w-full resize-y rounded-lg border border-line bg-paper px-3 py-2 text-sm leading-relaxed text-ink outline-none focus:border-ink"
          />
        </label>
        {error ? <p className="mt-3 text-sm text-mark">{error}</p> : null}
        <div className="mt-4 flex flex-wrap gap-2">
          <Button tone="mark" onClick={decide} disabled={reasons.length > 0}>
            Record decision
          </Button>
          {round.decision ? (
            <Button tone="sheet" onClick={() => setDecision(null)}>
              Clear decision
            </Button>
          ) : null}
        </div>

        {round.decision ? (
          <div className="mt-5 border-t border-line pt-4">
            <p className="font-mono text-xs text-mark">{stale ? "Stale — the filter changed after this" : "Recorded"}</p>
            <p className="mt-2 font-display text-2xl font-medium">
              {round.decision.picked === "mix" ? "A mix" : sourceLabel(round.decision.picked)}
            </p>
            <p className="mt-2 text-sm leading-relaxed">{round.decision.rationale}</p>
            <p className="mt-2 font-mono text-xs text-muted tabular-nums">{formatWhen(round.decision.at)}</p>
          </div>
        ) : null}
      </Sheet>
    </div>
  );
}
