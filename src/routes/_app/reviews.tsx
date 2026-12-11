import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button, PageHeader, Sheet } from "@/components/plane/ui";
import { REVIEW_DIMENSIONS, REVIEW_SCORE_NOTE } from "@/lib/plane/catalog";
import { usePlane, type ReviewScores } from "@/lib/plane/store";

export const Route = createFileRoute("/_app/reviews")({
  head: () => ({ meta: [{ title: "Reviews — Keel" }] }),
  component: Reviews,
});

const SCORES = [0, 1, 2, 3, 4] as const;

function blankScores(): ReviewScores {
  return Object.fromEntries(REVIEW_DIMENSIONS.map((item) => [item.name, null]));
}

function Reviews() {
  const ledger = usePlane((state) => state.ledger);
  const recordReview = usePlane((state) => state.recordReview);
  const directives = ledger.filter((entry) => entry.kind === "directive");
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [attachedTo, setAttachedTo] = useState("");
  const [note, setNote] = useState("");
  const [scores, setScores] = useState<ReviewScores>(blankScores);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function save() {
    if (!title.trim()) {
      setError("Name the piece you are looking at.");
      setSaved(false);
      return;
    }
    recordReview({
      title: title.trim(),
      subject: subject.trim(),
      scores,
      note: note.trim(),
      attachedTo: attachedTo || null,
    });
    setSaved(true);
    setError(null);
    setTitle("");
    setSubject("");
    setNote("");
    setScores(blankScores());
    setAttachedTo("");
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        kicker="Review"
        title="Score nothing into a verdict."
        lede="Seven questions from the draft. A number from 0 to 4 is optional, exploratory, and not a pass. It does not say whether a model made the work, and it is not evidence that the piece works."
      />

      <Sheet>
        <div className="grid gap-4">
          <label className="block">
            <span className="text-sm font-medium">Piece</span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="mt-2 h-11 w-full rounded-lg border border-line bg-paper px-3 text-sm text-ink outline-none focus:border-ink"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium">Subject it claims to be</span>
            <input
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              className="mt-2 h-11 w-full rounded-lg border border-line bg-paper px-3 text-sm text-ink outline-none focus:border-ink"
            />
          </label>
          {directives.length > 0 ? (
            <label className="block">
              <span className="text-sm font-medium">Attach to a directive</span>
              <select
                value={attachedTo}
                onChange={(event) => setAttachedTo(event.target.value)}
                className="mt-2 h-11 w-full rounded-lg border border-line bg-paper px-3 text-sm text-ink"
              >
                <option value="">None</option>
                {directives.map((entry) => (
                  <option key={entry.id} value={entry.id}>
                    {entry.title}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
        </div>

        <ul className="mt-6 flex flex-col gap-5">
          {REVIEW_DIMENSIONS.map((item) => (
            <li key={item.name} className="border-t border-line pt-4">
              <p className="font-medium">{item.name}</p>
              <p className="mt-1 text-sm text-muted">{item.question}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <ScoreButton
                  label="—"
                  pressed={scores[item.name] == null}
                  onClick={() => setScores((current) => ({ ...current, [item.name]: null }))}
                />
                {SCORES.map((score) => (
                  <ScoreButton
                    key={score}
                    label={String(score)}
                    pressed={scores[item.name] === score}
                    onClick={() => setScores((current) => ({ ...current, [item.name]: score }))}
                  />
                ))}
              </div>
            </li>
          ))}
        </ul>

        <label className="mt-6 block">
          <span className="text-sm font-medium">Note</span>
          <span className="mt-1 block text-sm text-muted">
            Exceptions are allowed. Write the reason rather than forcing the piece to match.
          </span>
          <textarea
            value={note}
            rows={4}
            onChange={(event) => setNote(event.target.value)}
            className="mt-2 w-full resize-y rounded-lg border border-line bg-paper px-3 py-2 text-sm leading-relaxed text-ink outline-none focus:border-ink"
          />
        </label>

        <p className="mt-4 text-sm leading-relaxed text-muted">{REVIEW_SCORE_NOTE}</p>
        {error ? <p className="mt-3 text-sm text-mark">{error}</p> : null}
        {saved ? <p className="mt-3 text-sm text-muted">Kept in the ledger. It is not a finding.</p> : null}
        <div className="mt-4">
          <Button tone="mark" onClick={save}>
            Keep review
          </Button>
        </div>
      </Sheet>
    </div>
  );
}

function ScoreButton({
  label,
  pressed,
  onClick,
}: {
  label: string;
  pressed: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`size-11 rounded-lg font-mono text-sm tabular-nums ${pressed ? "bg-ink text-paper" : "border border-line bg-paper text-ink"}`}
    >
      {label}
    </button>
  );
}
