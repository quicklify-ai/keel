import { STATED_GOAL } from "./filter";

/** The MCP knowledge base Keel will stand behind.
 * Only servers this plane actually serves are on the wire.
 * A private holding in the browser is not a catalog entry.
 */

export const KB_STATUS = "forming";

export const KB_DIRECTION = STATED_GOAL;

export type ShelfServer = {
  id: string;
  name: string;
  endpoint: string;
  transport: "streamable-http";
  holds: string;
  tools: string[];
  status: "serving";
};

export const SHELF: ShelfServer[] = [
  {
    id: "keel",
    name: "Keel",
    endpoint: "/mcp",
    transport: "streamable-http",
    holds: "Intentional Design Protocol 0.1.0-draft, the brief, review, and attribution contracts, and this shelf.",
    tools: ["list_protocols", "read_protocol", "apply_idp", "offer_input", "list_kb"],
    status: "serving",
  },
];

export function kbDocument() {
  return {
    name: "Keel MCP shelf",
    status: KB_STATUS,
    direction: KB_DIRECTION,
    note: "Personal holdings are not served. The wire lists only servers this plane can answer for. One, today.",
    servers: SHELF,
  };
}
