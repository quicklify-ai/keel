import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button, PageHeader, Sheet } from "@/components/plane/ui";
import { PROTOCOL_SUMMARIES } from "@/lib/plane/catalog";
import { usePlane, type BindingKind } from "@/lib/plane/store";

export const Route = createFileRoute("/_app/bindings")({
  head: () => ({ meta: [{ title: "Bindings — Keel" }] }),
  component: Bindings,
});

const KINDS: { id: BindingKind; label: string }[] = [
  { id: "person", label: "Person" },
  { id: "model", label: "Model" },
  { id: "system", label: "System" },
];

function Bindings() {
  const bindings = usePlane((state) => state.bindings);
  const addBinding = usePlane((state) => state.addBinding);
  const updateBinding = usePlane((state) => state.updateBinding);
  const removeBinding = usePlane((state) => state.removeBinding);
  const [name, setName] = useState("");
  const [kind, setKind] = useState<BindingKind>("model");
  const [protocols, setProtocols] = useState<string[]>(["idp", "brief", "attribution"]);
  const [note, setNote] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [pendingRemove, setPendingRemove] = useState<string | null>(null);

  function toggleProtocol(id: string) {
    setProtocols((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  function add() {
    const trimmed = name.trim();
    if (!trimmed) {
      setFormError("A binding needs a name.");
      return;
    }
    if (protocols.length === 0) {
      setFormError("Choose at least one document.");
      return;
    }
    addBinding({ name: trimmed, kind, protocols, receiving: true, note: note.trim() });
    setName("");
    setNote("");
    setFormError(null);
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        kicker="Bindings"
        title="Who you mean to serve."
        lede="These labels live in this browser. They are not accounts, and the plane does not check them. Any caller can still fetch a protocol."
      />

      <ul className="flex flex-col gap-3">
        {bindings.map((binding) => (
          <li key={binding.id} className="sheet p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-medium">{binding.name}</h2>
                <p className="mt-1 font-mono text-xs text-muted">
                  {binding.kind}
                  {binding.receiving ? " · receiving" : " · quiet"}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  tone={binding.receiving ? "ink" : "sheet"}
                  onClick={() => updateBinding(binding.id, { receiving: !binding.receiving })}
                >
                  {binding.receiving ? "Receiving" : "Quiet"}
                </Button>
                <Button
                  tone="sheet"
                  onClick={() => {
                    if (pendingRemove === binding.id) {
                      removeBinding(binding.id);
                      setPendingRemove(null);
                    } else {
                      setPendingRemove(binding.id);
                    }
                  }}
                >
                  {pendingRemove === binding.id ? "Confirm" : "Remove"}
                </Button>
              </div>
            </div>
            {binding.note ? <p className="mt-3 text-sm leading-relaxed text-muted">{binding.note}</p> : null}
            <div className="mt-4 flex flex-wrap gap-2">
              {PROTOCOL_SUMMARIES.map((item) => {
                const on = binding.protocols.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      const next = on
                        ? binding.protocols.filter((id) => id !== item.id)
                        : [...binding.protocols, item.id];
                      if (next.length === 0) return;
                      updateBinding(binding.id, { protocols: next });
                    }}
                    className={`h-11 rounded-lg px-3 font-mono text-xs ${on ? "bg-ink text-paper" : "border border-line bg-sheet text-muted"}`}
                  >
                    {item.id}
                  </button>
                );
              })}
            </div>
          </li>
        ))}
      </ul>

      <Sheet>
        <h2 className="font-display text-2xl font-medium">Add a binding</h2>
        <div className="mt-4 grid gap-4">
          <label className="block">
            <span className="text-sm font-medium">Name</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mt-2 h-11 w-full rounded-lg border border-line bg-sheet px-3 text-sm text-ink outline-none focus:border-ink"
            />
          </label>
          <div>
            <span className="text-sm font-medium">Kind</span>
            <div className="mt-2 flex flex-wrap gap-2">
              {KINDS.map((item) => (
                <Button key={item.id} tone={kind === item.id ? "ink" : "sheet"} onClick={() => setKind(item.id)}>
                  {item.label}
                </Button>
              ))}
            </div>
          </div>
          <div>
            <span className="text-sm font-medium">Documents</span>
            <div className="mt-2 flex flex-wrap gap-2">
              {PROTOCOL_SUMMARIES.map((item) => {
                const on = protocols.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleProtocol(item.id)}
                    className={`h-11 rounded-lg px-3 font-mono text-xs ${on ? "bg-ink text-paper" : "border border-line bg-sheet text-ink"}`}
                  >
                    {item.id}
                  </button>
                );
              })}
            </div>
          </div>
          <label className="block">
            <span className="text-sm font-medium">Note</span>
            <textarea
              value={note}
              rows={2}
              onChange={(event) => setNote(event.target.value)}
              className="mt-2 w-full resize-y rounded-lg border border-line bg-sheet px-3 py-2 text-sm text-ink outline-none focus:border-ink"
            />
          </label>
          {formError ? <p className="text-sm text-mark">{formError}</p> : null}
          <div>
            <Button tone="mark" onClick={add}>
              Add binding
            </Button>
          </div>
        </div>
      </Sheet>
    </div>
  );
}
