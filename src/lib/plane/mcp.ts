import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";
import { protocols } from "./catalog";
import { readProtocol } from "./references";

export async function serveMcp(request: Request) {
  const server = new McpServer(
    { name: "Keel", version: "0.3.0" },
    {
      instructions:
        "Read the current upstream reference documents as MCP resources or with list_protocols and read_protocol. JSON reads include source, retrieval time and content identity. A failed read returns an error, never an older stored copy.",
    },
  );

  for (const protocol of protocols) {
    for (const [uri, mimeType] of [
      [protocol.uri, "application/json"],
      [protocol.markdownUri, "text/markdown"],
    ]) {
      server.registerResource(
        `${protocol.name} (${mimeType === "text/markdown" ? "Markdown" : "JSON"})`,
        uri,
        { mimeType, description: protocol.description },
        async () => {
          const document = await readProtocol(protocol.id);
          const text =
            mimeType === "text/markdown" ? document.markdown : JSON.stringify(document, null, 2);
          return { contents: [{ uri, mimeType, text }] };
        },
      );
    }
  }

  server.registerTool(
    "list_protocols",
    {
      description:
        "List the two available references, their live upstream sources and resource URIs. This does not fetch the documents.",
      annotations: { readOnlyHint: true },
    },
    () => ({ content: [{ type: "text", text: JSON.stringify({ protocols }, null, 2) }] }),
  );

  server.registerTool(
    "read_protocol",
    {
      description:
        "Fetch the current upstream document as Markdown, or as JSON with source, retrieval time and content hash.",
      inputSchema: {
        id: z.enum(["idp", "oic"]),
        format: z.enum(["json", "markdown"]).default("json"),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ id, format }) => {
      try {
        const document = await readProtocol(id);
        const text = format === "markdown" ? document.markdown : JSON.stringify(document, null, 2);
        return { content: [{ type: "text", text }] };
      } catch (error) {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text:
                error instanceof Error ? error.message : "The current reference could not be read.",
            },
          ],
        };
      }
    },
  );

  const transport = new WebStandardStreamableHTTPServerTransport({ enableJsonResponse: true });
  await server.connect(transport);
  try {
    const response = await transport.handleRequest(request);
    response.headers.set("cache-control", "no-store");
    return response;
  } finally {
    await server.close();
  }
}
