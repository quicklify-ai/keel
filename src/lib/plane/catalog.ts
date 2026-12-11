import {
  OIC_COMMIT,
  OIC_COMMIT_DATE,
  OIC_CONSTITUTION,
  OIC_FETCHED,
  OIC_HOWTO,
  OIC_LICENSE,
  OIC_LICENSE_TEXT,
  OIC_NOT,
  OIC_SOURCE,
  OIC_VERSION,
} from "./oic";

/** Canonical documents the Keel control plane serves.
 * IDP text matches the upstream working draft. It is not rewritten.
 * Brief, review, and attribution are plane contracts derived from that draft
 * so a caller can fetch them on their own. They add no extra rules.
 */

export const PLANE_NAME = "Keel";
export const IDP_SOURCE = "https://github.com/quicklify-ai/intentional-design-protocol";

export const IDP_INSTRUCTIONS = [
  "Establish the intended audience, communication objective, medium, required information and desired action. Ask only questions that materially affect the result; otherwise state reasonable assumptions.",
  "Identify the subject's actual identity: brand assets, colors, voice, distinguishing facts and available authentic imagery. Do not invent credentials, testimonials, products, locations or customer results.",
  "Set an explicit visual direction before generation. Consider at least two genuinely different approaches when useful, not merely color swaps. Choose according to purpose, not a model's habitual style.",
  "Establish hierarchy: a primary message, supporting information and an appropriate call to action. Design for the intended viewing size.",
  "Use typography deliberately. Start with one or two complementary families where appropriate; vary weight and scale with purpose. Avoid defaulting to condensed italic headlines, outlines, shadows or all-caps without a reason.",
  "Use color, texture, lighting, decorative motifs and negative space intentionally. Complexity is acceptable when it supports the message. Simplicity is not automatically superior.",
  "Prefer subject-specific imagery over interchangeable stock-like motifs. Use authentic product or location imagery when factual representation matters; identify illustrative imagery when it could mislead.",
  "Check readability, contrast, cropping and accessibility. Avoid placing crucial information in tiny type or against noisy backgrounds.",
  "Where useful, separate visual asset generation from typography and layout. Preserve approved logos and exact copy rather than asking a generator to reinvent them.",
  "Review the result against the brief. Remove purposeless elements, verify all claims and text, check visual defects, and reconsider whether the result could belong to any unrelated business. Revise material weaknesses before calling the work complete.",
  "Present the result with concise rationale, material assumptions, unresolved issues and AI attribution where relevant. Never claim empirical effectiveness without evidence.",
] as const;

export const REVIEW_DIMENSIONS = [
  { name: "Distinctiveness", question: "Does it express the subject's own identity?" },
  { name: "Hierarchy", question: "Can the audience find the main message quickly?" },
  { name: "Restraint", question: "Does each prominent element serve a purpose?" },
  { name: "Authenticity", question: "Is the representation accurate and non-misleading?" },
  { name: "Relevance", question: "Does the design suit the intended audience and context?" },
  { name: "Craftsmanship", question: "Are typography, composition and assets coherent?" },
  { name: "Communicative value", question: "Does it achieve the intended communication goal?" },
] as const;

export const REVIEW_SCORE_NOTE =
  "An optional 0–4 score per dimension is an exploratory heuristic, not a validated metric. Do not use the score to identify AI provenance. No pass threshold is established.";

export const IDP_LIMITS =
  "These are provisional heuristics. Audience, culture, medium and brand may justify exceptions. Document the rationale rather than enforce uniformity. Evidence of better outcomes from alternative approaches should lead to revision. See research/IDP-001 for the initial inquiry.";

export const IDP_PURPOSE =
  "Help non-designers direct AI-assisted visual creation toward purposeful, distinctive, accurate communication. This is not an AI detector, a mandate for minimalism, or a method for hiding AI involvement.";

export const IDP_RECORD =
  "IDP-001, checkpoint 2026-12-10: inconclusive. Four candidate images were posted for audience feedback; no participant responses were reported. The result does not establish whether people can distinguish intentional AI-assisted design from perceived AI slop, and it does not establish why people did not engage. Independent model research is not participant evidence. The community proposition (designers and engineers collaborating, with possible support and contributor rewards) is a new hypothesis, not a finding. No open-source license has been selected.";

export type ProtocolId = "idp" | "oic" | "oic-howto" | "brief" | "review" | "attribution";

export type ProtocolSummary = {
  id: ProtocolId;
  name: string;
  version: string;
  status: string;
  updated: string;
  role: string;
  planeContract: boolean;
};

export const PROTOCOL_SUMMARIES: ProtocolSummary[] = [
  {
    id: "idp",
    name: "Intentional Design Protocol",
    version: "0.1.0-draft",
    status: "provisional, unvalidated",
    updated: "2026-12-09",
    role: "The protocol an AI applies beside a creative brief. Served as the upstream working draft.",
    planeContract: false,
  },
  {
    id: "oic",
    name: "Open Inquiry Constitution",
    version: "v0.1",
    status: "upstream reference, not a Keel finding",
    updated: "2026-09-18",
    role: "A short set of principles for open, evidence-based inquiry. Not IDP, not ICP, and not a decision.",
    planeContract: false,
  },
  {
    id: "oic-howto",
    name: "Open Inquiry Constitution — how to use it",
    version: "v0.1",
    status: "upstream reference, not a Keel finding",
    updated: "2026-09-18",
    role: "The upstream note on how to point a model at the constitution. Not merged into the constitution.",
    planeContract: false,
  },
  {
    id: "brief",
    name: "Brief contract",
    version: "0.1.0",
    status: "plane contract",
    updated: "2026-12-10",
    role: "The intake IDP instruction 1 and 2 already require, fetched as its own document.",
    planeContract: true,
  },
  {
    id: "review",
    name: "Review heuristic",
    version: "0.1.0",
    status: "plane contract",
    updated: "2026-12-10",
    role: "The seven review questions, fetched on their own. Scores are not a pass and not a detector.",
    planeContract: true,
  },
  {
    id: "attribution",
    name: "Attribution record",
    version: "0.1.0",
    status: "plane contract",
    updated: "2026-12-10",
    role: "What instruction 11 requires a result to carry: rationale, assumptions, open issues, AI attribution.",
    planeContract: true,
  },
];

export function isProtocolId(value: string): value is ProtocolId {
  return PROTOCOL_SUMMARIES.some((item) => item.id === value);
}

export function summary(id: ProtocolId): ProtocolSummary {
  const found = PROTOCOL_SUMMARIES.find((item) => item.id === id);
  if (!found) throw new Error(`Unknown protocol ${id}`);
  return found;
}

export type Brief = {
  subject: string;
  audience: string;
  objective: string;
  medium: string;
  requiredInformation: string;
  desiredAction: string;
  identity: string;
  exactCopy: string;
  prohibitions: string;
  directionNotes: string;
};

export const exampleBrief: Brief = {
  subject: "Hearth & Rye",
  audience: "Neighbors walking past the Pine Street window, mostly on Saturday morning.",
  objective: "Say that seeded rye is baked on Saturday and usually gone by ten.",
  medium: "A single window poster, read from the sidewalk in daylight.",
  requiredInformation: "Saturday only. Seeded rye. Baked at 5am. Typically gone by 10. No other claim.",
  desiredAction: "Come before ten if they want a loaf.",
  identity:
    "Kraft paper and black ink already in the shop. One red used only for the time. No logo lockup beyond the hand-painted window name. A real photo of the counter exists; wheat-field stock does not belong here.",
  exactCopy: "Saturday seeded rye. Baked at 5. Gone by 10.",
  prohibitions: "No awards, no “best in the city”, no invented customer quotes, no rustic wheat illustrations.",
  directionNotes: "",
};

export const emptyBrief: Brief = {
  subject: "",
  audience: "",
  objective: "",
  medium: "",
  requiredInformation: "",
  desiredAction: "",
  identity: "",
  exactCopy: "",
  prohibitions: "",
  directionNotes: "",
};

const BRIEF_FIELDS: { key: keyof Brief; label: string; why: string }[] = [
  { key: "subject", label: "Subject", why: "Whose work this is. Use the real name." },
  { key: "audience", label: "Audience", why: "Who actually sees it, in what conditions." },
  { key: "objective", label: "Communication objective", why: "The one job of the piece." },
  { key: "medium", label: "Medium", why: "Format and viewing size. Design for that, not for a slide deck." },
  { key: "requiredInformation", label: "Required information", why: "Facts the piece must carry. Nothing beyond them." },
  { key: "desiredAction", label: "Desired action", why: "What the audience should do, if anything." },
  {
    key: "identity",
    label: "Actual identity",
    why: "Brand assets, colors, voice, distinguishing facts, authentic imagery that exists.",
  },
  { key: "exactCopy", label: "Exact copy", why: "Words that must survive unchanged. Generators do not rewrite these." },
  {
    key: "prohibitions",
    label: "Prohibitions",
    why: "Claims, motifs, and credentials that must not be invented.",
  },
  {
    key: "directionNotes",
    label: "Direction notes",
    why: "Optional. The plane does not choose a style. Leave blank if direction is still open.",
  },
];

export function briefFields() {
  return BRIEF_FIELDS;
}

export type DirectiveStep = { n: number; instruction: string; application: string };

export type Directive = {
  plane: typeof PLANE_NAME;
  kind: "directive";
  servedAt: string;
  protocol: {
    id: "idp";
    name: string;
    version: string;
    status: string;
    source: string;
    license: null;
  };
  consumer: string | null;
  brief: Brief;
  assumptions: string[];
  unresolved: string[];
  steps: DirectiveStep[];
  review: {
    note: string;
    dimensions: { name: string; question: string }[];
  };
  attribution: { required: string[]; prohibited: string[] };
  limits: string;
};

function line(value: string): string {
  return value.trim();
}

function quote(value: string): string | null {
  const text = line(value);
  return text ? text : null;
}

export function applyIdp(brief: Brief, servedAt: string, consumer: string | null): Directive {
  const assumptions: string[] = [];
  const unresolved: string[] = [];

  const audience = quote(brief.audience);
  const objective = quote(brief.objective);
  const medium = quote(brief.medium);
  const required = quote(brief.requiredInformation);
  const action = quote(brief.desiredAction);
  const identity = quote(brief.identity);
  const exact = quote(brief.exactCopy);
  const bans = quote(brief.prohibitions);
  const direction = quote(brief.directionNotes);
  const subject = quote(brief.subject);

  if (!audience) assumptions.push("Audience was not stated. Treat the viewer as a general reader of the stated medium, and say so beside the result.");
  if (!objective) assumptions.push("No communication objective was stated. Do not invent a campaign goal; ask, or stop.");
  if (!medium) assumptions.push("Medium was not stated. Do not assume a square social post.");
  if (!required) assumptions.push("Required information was not stated. Do not fill the piece with plausible facts.");
  if (!action) assumptions.push("No desired action was stated. Do not add a call to action for its own sake.");
  if (!identity) unresolved.push("The subject's actual identity was not given. Do not invent a brand, palette, voice, or photograph.");
  if (!direction) unresolved.push("No visual direction was set. Set one before generation, and consider two genuinely different approaches when useful — not a color swap.");
  if (!exact) assumptions.push("No exact copy was supplied. Do not invent slogans, prices, names, or testimonials.");
  if (!subject) unresolved.push("The subject has no name on the brief. Do not guess one.");

  const standingBan =
    "Do not invent credentials, testimonials, products, locations or customer results.";

  const steps: DirectiveStep[] = [
    {
      n: 1,
      instruction: IDP_INSTRUCTIONS[0],
      application: [
        subject ? `Subject: ${subject}.` : "Subject: unresolved.",
        audience ? `Audience: ${audience}` : "Audience: see assumptions.",
        objective ? `Objective: ${objective}` : "Objective: see assumptions.",
        medium ? `Medium: ${medium}` : "Medium: see assumptions.",
        required ? `Required information: ${required}` : "Required information: see assumptions.",
        action ? `Desired action: ${action}` : "Desired action: see assumptions.",
      ].join(" "),
    },
    {
      n: 2,
      instruction: IDP_INSTRUCTIONS[1],
      application: identity
        ? `Use only this identity: ${identity} ${standingBan}`
        : `Identity is unresolved. ${standingBan}`,
    },
    {
      n: 3,
      instruction: IDP_INSTRUCTIONS[2],
      application: direction
        ? `Direction notes from the brief, which are not a completed direction: ${direction} Still record two genuinely different approaches when useful, and choose by purpose rather than habit.`
        : "Direction is open. The plane will not supply a house style. Record an explicit direction, with a second approach that is not a recolor, before any generation.",
    },
    {
      n: 4,
      instruction: IDP_INSTRUCTIONS[3],
      application: [
        objective ? `Primary message: ${objective}` : "Primary message is unresolved.",
        required ? `Supporting information: ${required}` : "Supporting information is unresolved.",
        action ? `Call to action, only if it belongs: ${action}` : "No call to action was requested.",
        medium ? `Viewing size: ${medium}` : "Viewing size is unresolved, so do not design for a default frame.",
      ].join(" "),
    },
    {
      n: 5,
      instruction: IDP_INSTRUCTIONS[4],
      application:
        "Start from one or two complementary families. Vary weight and scale only to serve the hierarchy. Do not default to condensed italic, outline, shadow, or all-caps.",
    },
    {
      n: 6,
      instruction: IDP_INSTRUCTIONS[5],
      application: identity
        ? `Take color and material from the identity, not from a model default: ${identity} Complexity is allowed when it carries the message.`
        : "Color, texture, and motif are unresolved with the identity. Do not borrow a fashionable palette to fill the gap.",
    },
    {
      n: 7,
      instruction: IDP_INSTRUCTIONS[6],
      application: [
        "Prefer imagery that could only belong to this subject.",
        bans ? `Prohibited: ${bans}` : null,
        standingBan,
      ]
        .filter(Boolean)
        .join(" "),
    },
    {
      n: 8,
      instruction: IDP_INSTRUCTIONS[7],
      application: medium
        ? `Check contrast, crop, and type size for this medium: ${medium} Crucial facts must not sit in tiny type or on a noisy ground.`
        : "Check contrast, crop, and type size once the medium is known. Do not hide the required information.",
    },
    {
      n: 9,
      instruction: IDP_INSTRUCTIONS[8],
      application: exact
        ? `Protected copy, character for character: “${exact}” Keep logos and this copy out of the image generator when you can set type afterwards.`
        : "No protected copy was given. Do not ask a generator to invent the words.",
    },
    {
      n: 10,
      instruction: IDP_INSTRUCTIONS[9],
      application: `Check the result against this brief. Remove anything purposeless. Verify every claim. Ask whether the piece could belong to an unrelated business${subject ? ` other than ${subject}` : ""}. Revise material weaknesses before calling it done.`,
    },
    {
      n: 11,
      instruction: IDP_INSTRUCTIONS[10],
      application:
        "Return a short rationale, the assumptions and unresolved items in this directive, and an honest note that the work was AI-assisted under IDP 0.1.0-draft. Do not claim the result is effective, preferred, or proven.",
    },
  ];

  const idp = summary("idp");

  return {
    plane: PLANE_NAME,
    kind: "directive",
    servedAt,
    protocol: {
      id: "idp",
      name: idp.name,
      version: idp.version,
      status: idp.status,
      source: IDP_SOURCE,
      license: null,
    },
    consumer,
    brief: {
      subject: line(brief.subject),
      audience: line(brief.audience),
      objective: line(brief.objective),
      medium: line(brief.medium),
      requiredInformation: line(brief.requiredInformation),
      desiredAction: line(brief.desiredAction),
      identity: line(brief.identity),
      exactCopy: line(brief.exactCopy),
      prohibitions: line(brief.prohibitions),
      directionNotes: line(brief.directionNotes),
    },
    assumptions,
    unresolved,
    steps,
    review: {
      note: REVIEW_SCORE_NOTE,
      dimensions: REVIEW_DIMENSIONS.map((item) => ({ name: item.name, question: item.question })),
    },
    attribution: {
      required: [
        "Concise rationale for the direction that was chosen.",
        "Material assumptions, including any listed here.",
        "Unresolved issues, including any listed here.",
        `AI attribution naming the protocol: ${idp.name} ${idp.version}.`,
      ],
      prohibited: [
        "Claiming empirical effectiveness without evidence.",
        "Using a review score to prove quality or to detect AI.",
        "Implying a license the upstream draft does not grant.",
      ],
    },
    limits: IDP_LIMITS,
  };
}

export function protocolDocument(id: ProtocolId): Record<string, unknown> {
  const meta = summary(id);
  const base = {
    plane: PLANE_NAME,
    id: meta.id,
    name: meta.name,
    version: meta.version,
    status: meta.status,
    updated: meta.updated,
    role: meta.role,
    planeContract: meta.planeContract,
    href: `/api/v1/protocols/${meta.id}`,
    markdown: `/api/v1/protocols/${meta.id}?format=md`,
  };

  if (id === "idp") {
    return {
      ...base,
      source: IDP_SOURCE,
      license: null,
      licenseNote:
        "No open-source license has been selected. Public visibility does not grant one. Keel serves the draft; it does not relicense it.",
      purpose: IDP_PURPOSE,
      not: ["an AI detector", "a mandate for minimalism", "a method for hiding AI involvement"],
      instructions: IDP_INSTRUCTIONS.map((text, index) => ({ n: index + 1, text })),
      review: {
        dimensions: REVIEW_DIMENSIONS.map((item) => ({ ...item })),
        score: REVIEW_SCORE_NOTE,
      },
      limits: IDP_LIMITS,
      record: IDP_RECORD,
    };
  }

  if (id === "oic" || id === "oic-howto") {
    const body = id === "oic" ? OIC_CONSTITUTION : OIC_HOWTO;
    return {
      ...base,
      source: OIC_SOURCE,
      commit: OIC_COMMIT,
      commitDate: OIC_COMMIT_DATE,
      fetched: OIC_FETCHED,
      license: OIC_LICENSE,
      licenseNotice: OIC_LICENSE_TEXT,
      not: [...OIC_NOT],
      body,
    };
  }

  if (id === "brief") {
    return {
      ...base,
      derivedFrom: "idp instructions 1 and 2",
      fields: BRIEF_FIELDS.map((field) => ({ key: field.key, label: field.label, why: field.why })),
      rules: [
        "Ask only questions that materially affect the result; otherwise state reasonable assumptions.",
        "Do not invent credentials, testimonials, products, locations or customer results.",
        "An empty identity is an unresolved issue, not permission to design a fictional brand.",
        "The plane does not choose a visual direction. Direction notes are optional input, not a style preset.",
      ],
    };
  }

  if (id === "review") {
    return {
      ...base,
      derivedFrom: "idp review questions",
      dimensions: REVIEW_DIMENSIONS.map((item) => ({ ...item, score: "0–4 or unset" })),
      score: REVIEW_SCORE_NOTE,
      limits: IDP_LIMITS,
      record: IDP_RECORD,
    };
  }

  return {
    ...base,
    derivedFrom: "idp instruction 11",
    presentWith: [
      "Concise rationale.",
      "Material assumptions.",
      "Unresolved issues.",
      "AI attribution where relevant, including protocol name and version.",
    ],
    never: [
      "Claim empirical effectiveness without evidence.",
      "Claim the work was unassisted when a model was used.",
      "Treat a review score as proof or as an AI detector.",
    ],
  };
}

export function protocolMarkdown(id: ProtocolId): string {
  const meta = summary(id);
  const header = [
    `# ${meta.name}`,
    "",
    `Served by ${PLANE_NAME}. Version ${meta.version}. Status: ${meta.status}. Updated ${meta.updated}.`,
    "",
  ];

  if (id === "idp") {
    return [
      ...header,
      `Source: ${IDP_SOURCE}`,
      "License: none selected. This plane does not relicense the draft.",
      "",
      "## Purpose",
      IDP_PURPOSE,
      "",
      "## Instructions to an AI applying this protocol",
      ...IDP_INSTRUCTIONS.map((text, index) => `${index + 1}. ${text}`),
      "",
      "## Review questions",
      ...REVIEW_DIMENSIONS.map((item) => `- ${item.name}: ${item.question}`),
      "",
      REVIEW_SCORE_NOTE,
      "",
      "## Limits and revision",
      IDP_LIMITS,
      "",
      "## Record",
      IDP_RECORD,
      "",
    ].join("\n");
  }

  if (id === "oic" || id === "oic-howto") {
    const body = id === "oic" ? OIC_CONSTITUTION : OIC_HOWTO;
    return [
      `# ${meta.name}`,
      "",
      `Served by ${PLANE_NAME}. Name: ${meta.name}. Version ${OIC_VERSION}. License: ${OIC_LICENSE}.`,
      `Source: ${OIC_SOURCE}`,
      `Commit: ${OIC_COMMIT} (${OIC_COMMIT_DATE}). Fetched ${OIC_FETCHED}.`,
      "This is an upstream reference. It is not IDP, not ICP, not a score, and not binding on Keel.",
      "",
      OIC_LICENSE_TEXT,
      "",
      "---",
      "",
      body.endsWith("\n") ? body : body + "\n",
    ].join("\n");
  }

  if (id === "brief") {
    return [
      ...header,
      "Plane contract, derived from IDP instructions 1 and 2. It adds no rule the draft does not already state.",
      "",
      ...BRIEF_FIELDS.map((field) => `- **${field.label}** (\`${field.key}\`): ${field.why}`),
      "",
      "State an assumption when a field is empty. Do not invent the subject's identity to fill a gap.",
      "",
    ].join("\n");
  }

  if (id === "review") {
    return [
      ...header,
      "Plane contract, derived from the IDP review questions.",
      "",
      ...REVIEW_DIMENSIONS.map((item) => `- **${item.name}:** ${item.question}`),
      "",
      REVIEW_SCORE_NOTE,
      "",
      IDP_LIMITS,
      "",
    ].join("\n");
  }

  return [
    ...header,
    "Plane contract, derived from IDP instruction 11.",
    "",
    "Present the result with:",
    "- concise rationale",
    "- material assumptions",
    "- unresolved issues",
    "- AI attribution where relevant, including this protocol's name and version",
    "",
    "Never claim empirical effectiveness without evidence.",
    "",
  ].join("\n");
}

export function planeManifest() {
  return {
    plane: PLANE_NAME,
    role: "control-plane",
    description:
      "Serves the Intentional Design Protocol, the Open Inquiry Constitution as a separate upstream reference, and the brief, review, and attribution contracts beside IDP.",
    source: IDP_SOURCE,
    license: null,
    serving: PROTOCOL_SUMMARIES.map((item) => ({
      id: item.id,
      name: item.name,
      version: item.version,
      status: item.status,
      planeContract: item.planeContract,
      href: `/api/v1/protocols/${item.id}`,
    })),
    apply: {
      method: "POST",
      href: "/api/v1/apply",
      accepts: ["idp"],
      note: "Returns a directive. It does not generate an image and it does not score the work.",
    },
    mcp: {
      transport: "streamable-http",
      method: "POST",
      href: "/mcp",
      note: "Stateless JSON-RPC in front of these same documents. No session and no credentials.",
    },
    kb: {
      href: "/api/v1/kb",
      status: "forming",
      note: "The MCP shelf. One server is on the wire: this plane. Personal holdings are not served.",
    },
    auth: "none — any caller may fetch a protocol or post a brief. Bindings in the console are local labels, not credentials.",
    record: IDP_RECORD,
  };
}
