import { z } from "zod";
import {
  PLANE_NAME,
  PROTOCOL_SUMMARIES,
  applyIdp,
  isProtocolId,
  planeManifest,
  protocolDocument,
  protocolMarkdown,
  type ProtocolId,
} from "./catalog";
import { offerInput } from "./filter";
import { kbDocument } from "./kb";

/** Streamable HTTP MCP (JSON-RPC 2.0) in front of the same documents the plane serves. */

const PROTOCOL_VERSIONS = ["2024-11-05", "2025-03-26", "2025-06-18"] as const;
const DEFAULT_PROTOCOL = "2025-03-26";

const INSTRUCTIONS = [
  "You are connected to Keel, the control plane for the Intentional Design Protocol (0.1.0-draft).",
  "Keel also serves the Open Inquiry Constitution (v0.1) as a separate upstream reference. It is not IDP, not ICP, not a score, and not a decision. Prefer keel://protocols/oic.",
  "Read the protocol before directing visual work. Prefer the idp resource.",
  "Do not invent credentials, testimonials, products, locations, or customer results.",
  "Do not supply a house style when visual direction is unresolved. Say that it is unresolved.",
  "Review scores are an exploratory heuristic, not a pass mark and not an AI detector.",
  "Never claim empirical effectiveness. The draft has no open-source license. IDP-001 is inconclusive.",
  "apply_idp returns a directive. It does not generate an image.",
  "You are one input among Claude, ChatGPT, Gemini, and Grok. You do not choose the final. The person filters all four against a goal they may not have shared. Call offer_input to record that limit. Do not invent their goal. Do not rename ICP.",
  "list_kb returns the MCP shelf on the wire. Today that is Keel itself. Do not invent other servers.",
].join(" ");

const textField = z.string().max(1200).optional().default("");

const applyArgs = z.object({
  consumer: z.string().max(80).nullable().optional(),
  subject: textField,
  audience: textField,
  objective: textField,
  medium: textField,
  requiredInformation: textField,
  desiredAction: textField,
  identity: textField,
  exactCopy: textField,
  prohibitions: textField,
  directionNotes: textField,
});

const readArgs = z.object({
  id: z.string(),
  format: z.enum(["json", "markdown"]).optional().default("json"),
});

type RpcId = string | number | null;

type RpcResponse = {
  jsonrpc: "2.0";
  id: RpcId;
  result?: unknown;
  error?: { code: number; message: string };
};

const RESOURCES: { uri: string; name: string; description: string; mimeType: string }[] = [
  {
    uri: "keel://plane",
    name: "Keel manifest",
    description: "What this control plane serves, including the IDP record and its limits.",
    mimeType: "application/json",
  },
  {
    uri: "keel://kb",
    name: "MCP shelf",
    description: "Servers this plane will stand behind. One entry until the goal says otherwise.",
    mimeType: "application/json",
  },
  ...PROTOCOL_SUMMARIES.flatMap((item) => [
    {
      uri: `keel://protocols/${item.id}`,
      name: item.name,
      description: item.role,
      mimeType: "application/json",
    },
    {
      uri: `keel://protocols/${item.id}.md`,
      name: `${item.name} (markdown)`,
      description: `${item.role} Prompt text.`,
      mimeType: "text/markdown",
    },
  ]),
];

const TOOLS = [
  {
    name: "list_protocols",
    description: "List the documents Keel is serving. IDP is the upstream draft. OIC is a separate upstream reference. Brief, review, and attribution are plane contracts.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "read_protocol",
    description: "Read one served document. Use format markdown when the text will be placed beside a brief.",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", enum: ["idp", "oic", "oic-howto", "brief", "review", "attribution"] },
        format: { type: "string", enum: ["json", "markdown"] },
      },
      required: ["id"],
      additionalProperties: false,
    },
  },
  {
    name: "apply_idp",
    description:
      "Apply the Intentional Design Protocol to a brief and return a directive. Empty fields become assumptions or unresolved issues. Does not generate an image and does not score the work.",
    inputSchema: {
      type: "object",
      properties: {
        consumer: { type: "string", description: "Optional label. The plane does not authenticate it." },
        subject: { type: "string" },
        audience: { type: "string" },
        objective: { type: "string" },
        medium: { type: "string" },
        requiredInformation: { type: "string" },
        desiredAction: { type: "string" },
        identity: { type: "string" },
        exactCopy: { type: "string" },
        prohibitions: { type: "string" },
        directionNotes: { type: "string" },
      },
      additionalProperties: false,
    },
  },
  {
    name: "offer_input",
    description:
      "Offer a proposal from Claude, ChatGPT, Gemini, or Grok. This does not store it and does not decide. The person filters all four against their own goal.",
    inputSchema: {
      type: "object",
      properties: {
        source: { type: "string", enum: ["claude", "chatgpt", "gemini", "grok"] },
        proposal: { type: "string", description: "The proposal only. Not a verdict." },
        guidance: {
          type: "string",
          description: "The person's goal, only if they actually gave it to you. Otherwise leave empty.",
        },
      },
      required: ["source", "proposal"],
      additionalProperties: false,
    },
  },
  {
    name: "list_kb",
    description:
      "List the MCP knowledge base on the wire. Returns only servers this plane serves. Personal holdings are not included. Do not invent others.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
] as const;

function ok(id: RpcId, result: unknown): RpcResponse {
  return { jsonrpc: "2.0", id, result };
}

function fail(id: RpcId, code: number, message: string): RpcResponse {
  return { jsonrpc: "2.0", id, error: { code, message } };
}

function toolResult(text: string, isError = false) {
  return { content: [{ type: "text", text }], isError };
}

function readResource(uri: string): { text: string; mimeType: string } | null {
  if (uri === "keel://plane") {
    return { mimeType: "application/json", text: JSON.stringify(planeManifest(), null, 2) };
  }
  if (uri === "keel://kb") {
    return { mimeType: "application/json", text: JSON.stringify(kbDocument(), null, 2) };
  }
  const match = /^keel:\/\/protocols\/([a-z][a-z-]*)(\.md)?$/.exec(uri);
  if (!match || !isProtocolId(match[1])) return null;
  const id: ProtocolId = match[1];
  if (match[2]) return { mimeType: "text/markdown", text: protocolMarkdown(id) };
  return { mimeType: "application/json", text: JSON.stringify(protocolDocument(id), null, 2) };
}

function callTool(name: string, args: unknown): { text: string; isError: boolean } {
  if (name === "list_protocols") {
    return {
      isError: false,
      text: JSON.stringify(
        {
          plane: PLANE_NAME,
          protocols: PROTOCOL_SUMMARIES.map((item) => ({
            id: item.id,
            name: item.name,
            version: item.version,
            status: item.status,
            planeContract: item.planeContract,
            uri: `keel://protocols/${item.id}`,
          })),
        },
        null,
        2,
      ),
    };
  }
  if (name === "read_protocol") {
    const parsed = readArgs.safeParse(args ?? {});
    if (!parsed.success) return { isError: true, text: "id must be idp, oic, oic-howto, brief, review, or attribution." };
    if (!isProtocolId(parsed.data.id)) {
      return { isError: true, text: "That document is not served." };
    }
    const body =
      parsed.data.format === "markdown"
        ? protocolMarkdown(parsed.data.id)
        : JSON.stringify(protocolDocument(parsed.data.id), null, 2);
    return { isError: false, text: body };
  }
  if (name === "apply_idp") {
    const parsed = applyArgs.safeParse(args ?? {});
    if (!parsed.success) {
      return {
        isError: true,
        text: parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("\n"),
      };
    }
    const { consumer, ...brief } = parsed.data;
    const directive = applyIdp(brief, new Date().toISOString(), consumer?.trim() ? consumer.trim() : null);
    return { isError: false, text: JSON.stringify(directive, null, 2) };
  }
  if (name === "offer_input") {
    const parsed = z
      .object({
        source: z.string().max(32),
        proposal: z.string().max(8000).optional().default(""),
        guidance: z.string().max(4000).optional().default(""),
      })
      .safeParse(args ?? {});
    if (!parsed.success) return { isError: true, text: "offer_input needs a source and a proposal." };
    return { isError: false, text: JSON.stringify(offerInput(parsed.data.source, parsed.data.proposal, parsed.data.guidance), null, 2) };
  }
  if (name === "list_kb") {
    return { isError: false, text: JSON.stringify(kbDocument(), null, 2) };
  }
  return { isError: true, text: `Unknown tool: ${name}` };
}

/** One JSON-RPC message. Returns null for notifications (no id). */
export function dispatchMcp(message: unknown): RpcResponse | null {
  if (!message || typeof message !== "object" || Array.isArray(message)) {
    return fail(null, -32600, "Invalid request.");
  }
  const record = message as { jsonrpc?: unknown; id?: RpcId; method?: unknown; params?: unknown };
  const hasId = Object.prototype.hasOwnProperty.call(record, "id");
  const id = hasId ? (record.id ?? null) : undefined;
  if (record.jsonrpc !== "2.0" || typeof record.method !== "string") {
    return fail(id ?? null, -32600, "Invalid request.");
  }
  if (id === undefined) {
    return null;
  }

  const method = record.method;
  const params = record.params;

  if (method === "initialize") {
    const requested =
      params && typeof params === "object" && "protocolVersion" in params
        ? String((params as { protocolVersion?: unknown }).protocolVersion ?? "")
        : "";
    const protocolVersion = PROTOCOL_VERSIONS.includes(requested as (typeof PROTOCOL_VERSIONS)[number])
      ? requested
      : DEFAULT_PROTOCOL;
    return ok(id, {
      protocolVersion,
      capabilities: {
        tools: { listChanged: false },
        resources: { listChanged: false, subscribe: false },
      },
      serverInfo: { name: PLANE_NAME, version: "0.1.0" },
      instructions: INSTRUCTIONS,
    });
  }

  if (method === "ping") return ok(id, {});

  if (method === "tools/list") return ok(id, { tools: TOOLS });

  if (method === "tools/call") {
    const call = z
      .object({ name: z.string(), arguments: z.unknown().optional() })
      .safeParse(params);
    if (!call.success) return fail(id, -32602, "tools/call needs a tool name.");
    const result = callTool(call.data.name, call.data.arguments ?? {});
    return ok(id, toolResult(result.text, result.isError));
  }

  if (method === "resources/list") return ok(id, { resources: RESOURCES });

  if (method === "resources/templates/list") {
    return ok(id, {
      resourceTemplates: [
        {
          uriTemplate: "keel://protocols/{id}",
          name: "Served protocol",
          description: "id is idp, oic, oic-howto, brief, review, or attribution. Append .md for markdown.",
          mimeType: "application/json",
        },
      ],
    });
  }

  if (method === "resources/read") {
    const read = z.object({ uri: z.string() }).safeParse(params);
    if (!read.success) return fail(id, -32602, "resources/read needs a uri.");
    const found = readResource(read.data.uri);
    if (!found) return fail(id, -32002, "Resource not found.");
    return ok(id, { contents: [{ uri: read.data.uri, mimeType: found.mimeType, text: found.text }] });
  }

  return fail(id, -32601, `Method not found: ${method}`);
}

export function mcpResponses(body: unknown): RpcResponse[] | null {
  if (Array.isArray(body)) {
    if (body.length === 0) return [];
    return body.map((item) => dispatchMcp(item)).filter((item): item is RpcResponse => item !== null);
  }
  const one = dispatchMcp(body);
  return one ? [one] : null;
}
