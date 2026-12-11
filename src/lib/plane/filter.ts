import { REVIEW_DIMENSIONS } from "./catalog";

export const SOURCES = [
  { id: "claude", label: "Claude" },
  { id: "chatgpt", label: "ChatGPT" },
  { id: "gemini", label: "Gemini" },
  { id: "grok", label: "Grok" },
] as const;

export type SourceId = (typeof SOURCES)[number]["id"];
export type SourceMark = "unset" | "keep" | "hold" | "drop";

export type SourceSlot = {
  text: string;
  note: string;
  mark: SourceMark;
};

export type FilterDecision = {
  picked: SourceId | "mix";
  rationale: string;
  at: string;
  fingerprint: string;
};

export type FilterRound = {
  guidance: string;
  sources: Record<SourceId, SourceSlot>;
  decision: FilterDecision | null;
};

export function emptySlot(): SourceSlot {
  return { text: "", note: "", mark: "unset" };
}

export const STATED_GOAL =
  "We're still formulating the goal, but in a nutshell, we're doing 2 things: introducing ICP and creating an MCP KB. In the water before the wave comes, because I think MCP servers are going to be collected more than pokemon cards.";

export function emptyRound(): FilterRound {
  return {
    guidance: STATED_GOAL,
    sources: {
      claude: emptySlot(),
      chatgpt: emptySlot(),
      gemini: emptySlot(),
      grok: emptySlot(),
    },
    decision: null,
  };
}

export function sourceLabel(id: SourceId): string {
  return SOURCES.find((item) => item.id === id)?.label ?? id;
}

/** What still blocks a decision. Empty means the person may choose. */
export function holdingReasons(round: FilterRound): string[] {
  const reasons: string[] = [];
  if (!round.guidance.trim()) {
    reasons.push("Your goal is not set. Nothing is decided until you put it here.");
  }
  for (const source of SOURCES) {
    const slot = round.sources[source.id];
    if (slot.mark === "unset") {
      reasons.push(`${source.label} has not been filtered.`);
    } else if (slot.mark === "keep" && !slot.text.trim()) {
      reasons.push(`${source.label} is marked keep, but there is no proposal to keep.`);
    }
  }
  const kept = SOURCES.filter((source) => round.sources[source.id].mark === "keep");
  if (reasons.length === 0 && kept.length === 0) {
    reasons.push("Nothing is marked keep. A decision needs at least one proposal you are willing to use.");
  }
  return reasons;
}

export function fingerprint(round: FilterRound): string {
  return JSON.stringify({
    guidance: round.guidance.trim(),
    sources: SOURCES.map((source) => {
      const slot = round.sources[source.id];
      return { id: source.id, text: slot.text.trim(), note: slot.note.trim(), mark: slot.mark };
    }),
  });
}

export function askPrompt(source: SourceId): string {
  const label = sourceLabel(source);
  const others = SOURCES.filter((item) => item.id !== source)
    .map((item) => item.label)
    .join(" and ");
  return [
    `You are ${label}, one of four separate inputs, alongside ${others}.`,
    "Read the Intentional Design Protocol before you propose. If you can reach Keel, call read_protocol with id idp (markdown).",
    "Then propose. Return the work, the assumptions you made, what is still unresolved, and an attribution that names IDP 0.1.0-draft.",
    "Do not invent credentials, testimonials, products, locations, or customer results.",
    "Do not invent the person's goal, and do not rename ICP. They may not have given the goal to you. Do not pick a winner. Do not claim the work is effective or proven.",
    "The person will filter your proposal against the other three and against their own goal.",
  ].join(" ");
}

export function offerInput(source: string, proposal: string, guidance: string) {
  const known = SOURCES.some((item) => item.id === source);
  return {
    role: "input",
    source: known ? source : null,
    acceptedAs: known ? source : "unknown",
    mayDecide: false,
    stored: false,
    reason:
      "Keel does not choose. Claude, ChatGPT, Gemini, and Grok are inputs. The person filters all four against their own goal, which may not have been shared with you.",
    guidanceSeen: guidance.trim().length > 0,
    guidanceWarning: guidance.trim()
      ? "You were shown a goal. Treat it as context, not as permission to declare the final."
      : "No goal was given. Do not invent one.",
    proposalReceived: proposal.trim().length > 0,
    questions: REVIEW_DIMENSIONS.map((item) => ({ name: item.name, question: item.question, score: null })),
    score: "Leave scores unset. A number here would not be a pass, a detector, or a finding.",
  };
}
