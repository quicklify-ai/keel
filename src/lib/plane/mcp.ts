import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";
import { protocols } from "./catalog";
import idp from "./upstream/PROTOCOL.md?raw";
import oic from "./upstream/oic/CONSTITUTION.md?raw";

const markdown = { idp, oic };

export async function serveMcp(request: Request) {
  const server = new McpServer(
    { name: "Keel", version: "0.2.0" },
    {
      instructions:
        "Read the two pinned reference documents as MCP resources or with list_protocols and read_protocol.",
    },
  );

  for (const protocol of protocols) {
    const body = markdown[protocol.id];
    const record = JSON.stringify({ ...protocol, markdown: body }, null, 2);
    for (const [uri, mimeType, text] of [
      [protocol.uri, "application/json", record],
      [protocol.markdownUri, "text/markdown", body],
    ]) {
      server.registerResource(
        `${protocol.name} (${mimeType === "text/markdown" ? "Markdown" : "JSON"})`,
        uri,
        { mimeType, description: protocol.description },
        () => ({ contents: [{ uri, mimeType, text }] }),
      );
    }
  }

  server.registerTool(
    "list_protocols",
    {
      description: "List both documents with their versions, pinned sources and resource URIs.",
      annotations: { readOnlyHint: true },
    },
    () => ({ content: [{ type: "text", text: JSON.stringify({ protocols }, null, 2) }] }),
  );

  server.registerTool(
    "read_protocol",
    {
      description: "Read a pinned document as Markdown, or as JSON with provenance.",
      inputSchema: {
        id: z.enum(["idp", "oic"]),
        format: z.enum(["json", "markdown"]).default("json"),
      },
      annotations: { readOnlyHint: true },
    },
    ({ id, format }) => {
      const protocol = protocols.find((item) => item.id === id)!;
      const body = markdown[id];
      const text =
        format === "markdown" ? body : JSON.stringify({ ...protocol, markdown: body }, null, 2);
      return { content: [{ type: "text", text }] };
    },
  );

  const transport = new WebStandardStreamableHTTPServerTransport({ enableJsonResponse: true });
  await server.connect(transport);
  try {
    return await transport.handleRequest(request);
  } finally {
    await server.close();
  }
}
