import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Directive } from "./catalog";
import {
  emptyRound,
  STATED_GOAL,
  type FilterDecision,
  type FilterRound,
  type SourceId,
  type SourceSlot,
} from "./filter";

export type BindingKind = "person" | "model" | "system";

export type Binding = {
  id: string;
  name: string;
  kind: BindingKind;
  protocols: string[];
  receiving: boolean;
  note: string;
};

export type ReviewScores = Record<string, number | null>;

export type LedgerEntry =
  | {
      id: string;
      at: string;
      kind: "directive";
      title: string;
      payload: Directive;
    }
  | {
      id: string;
      at: string;
      kind: "review";
      title: string;
      subject: string;
      scores: ReviewScores;
      note: string;
      attachedTo: string | null;
    };

type PlaneState = {
  bindings: Binding[];
  ledger: LedgerEntry[];
  round: FilterRound;
  addBinding: (binding: Omit<Binding, "id">) => void;
  updateBinding: (id: string, patch: Partial<Omit<Binding, "id">>) => void;
  removeBinding: (id: string) => void;
  recordDirective: (payload: Directive) => void;
  recordReview: (entry: Omit<Extract<LedgerEntry, { kind: "review" }>, "id" | "at" | "kind">) => void;
  removeEntry: (id: string) => void;
  setGuidance: (guidance: string) => void;
  setSource: (id: SourceId, patch: Partial<SourceSlot>) => void;
  setDecision: (decision: FilterDecision | null) => void;
  holdings: Holding[];
  addHolding: (holding: Omit<Holding, "id" | "addedAt">) => void;
  removeHolding: (id: string) => void;
};

export type HoldingTransport = "streamable-http" | "sse" | "stdio";

export type Holding = {
  id: string;
  name: string;
  endpoint: string;
  transport: HoldingTransport;
  holds: string;
  note: string;
  addedAt: string;
};

const starters: Binding[] = [
  {
    id: "window-desk",
    name: "Window desk",
    kind: "person",
    protocols: ["idp", "brief", "attribution"],
    receiving: true,
    note: "A person laying out posters. Example binding, stored only in this browser.",
  },
  {
    id: "still-model",
    name: "Still model",
    kind: "model",
    protocols: ["idp", "brief", "review", "attribution"],
    receiving: true,
    note: "An image model expected to apply IDP and return attribution. Scores are not a pass.",
  },
  {
    id: "inquiry-log",
    name: "Inquiry log",
    kind: "system",
    protocols: ["review"],
    receiving: false,
    note: "A research record. Holds the heuristic only, and does not treat scores as findings.",
  },
];

const memory = new Map<string, string>();

const storage = createJSONStorage(() => {
  if (typeof window === "undefined") {
    return {
      getItem: (name) => memory.get(name) ?? null,
      setItem: (name, value) => {
        memory.set(name, value);
      },
      removeItem: (name) => {
        memory.delete(name);
      },
    };
  }
  return localStorage;
});

export const usePlane = create<PlaneState>()(
  persist(
    (set) => ({
      bindings: starters,
      ledger: [],
      round: emptyRound(),
      holdings: [],
      addBinding: (binding) =>
        set((state) => ({
          bindings: [{ ...binding, id: crypto.randomUUID() }, ...state.bindings],
        })),
      updateBinding: (id, patch) =>
        set((state) => ({
          bindings: state.bindings.map((item) => (item.id === id ? { ...item, ...patch } : item)),
        })),
      removeBinding: (id) =>
        set((state) => ({ bindings: state.bindings.filter((item) => item.id !== id) })),
      recordDirective: (payload) =>
        set((state) => ({
          ledger: [
            {
              id: crypto.randomUUID(),
              at: payload.servedAt,
              kind: "directive",
              title: payload.brief.subject || "Untitled brief",
              payload,
            },
            ...state.ledger,
          ],
        })),
      recordReview: (entry) =>
        set((state) => ({
          ledger: [
            { ...entry, id: crypto.randomUUID(), at: new Date().toISOString(), kind: "review" },
            ...state.ledger,
          ],
        })),
      removeEntry: (id) =>
        set((state) => ({ ledger: state.ledger.filter((item) => item.id !== id) })),
      setGuidance: (guidance) =>
        set((state) => ({ round: { ...state.round, guidance } })),
      setSource: (id, patch) =>
        set((state) => ({
          round: {
            ...state.round,
            sources: {
              ...state.round.sources,
              [id]: { ...state.round.sources[id], ...patch },
            },
          },
        })),
      setDecision: (decision) =>
        set((state) => ({ round: { ...state.round, decision } })),
      addHolding: (holding) =>
        set((state) => ({
          holdings: [
            { ...holding, id: crypto.randomUUID(), addedAt: new Date().toISOString() },
            ...state.holdings,
          ],
        })),
      removeHolding: (id) =>
        set((state) => ({ holdings: state.holdings.filter((item) => item.id !== id) })),
    }),
    {
      name: "keel-plane",
      storage,
      skipHydration: true,
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<PlaneState>;
        const savedRound = saved.round;
        const guidance = savedRound?.guidance?.trim();
        const round = savedRound
          ? {
              ...current.round,
              ...savedRound,
              sources: { ...current.round.sources, ...(savedRound.sources ?? {}) },
              guidance: guidance ? savedRound.guidance : STATED_GOAL,
            }
          : current.round;
        return {
          ...current,
          ...saved,
          round,
          holdings: saved.holdings ?? current.holdings ?? [],
        };
      },
    },
  ),
);
