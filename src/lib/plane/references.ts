import { protocols, type ProtocolId } from "./catalog.ts";

const READ_TIMEOUT_MS = 10_000;

type ReadOptions = {
  fetcher?: typeof fetch;
  timeoutMs?: number;
};

/** Read only the two catalogued upstream URLs, with no bundled or last-good fallback. */
export async function readProtocol(id: ProtocolId, options: ReadOptions = {}) {
  const protocol = protocols.find((item) => item.id === id);
  if (!protocol) throw new Error("That reference is not served by Keel.");

  const timeout = AbortSignal.timeout(options.timeoutMs ?? READ_TIMEOUT_MS);
  let markdown: string;
  try {
    const response = await (options.fetcher ?? fetch)(protocol.rawUrl, {
      signal: timeout,
      cache: "no-store",
      redirect: "error",
      headers: {
        accept: "text/plain, text/markdown;q=0.9",
        "cache-control": "no-cache",
      },
    });
    if (!response.ok) throw new Error(`The source returned HTTP ${response.status}.`);
    if (response.headers.get("content-type")?.includes("text/html")) {
      throw new Error("The source returned a web page instead of the reference text.");
    }
    markdown = await response.text();
    if (!markdown.trim()) throw new Error("The source returned an empty document.");
  } catch (error) {
    const reason = timeout.aborted
      ? "The source did not respond within the read timeout."
      : error instanceof Error
        ? error.message
        : "The source could not be reached.";
    throw new Error(
      `Could not read the current ${protocol.name}. ${reason} No stored copy was served. Source: ${protocol.source}`,
    );
  }

  const retrievedAt = new Date().toISOString();
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(markdown));
  const contentHash = `sha256:${Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("")}`;

  return { ...protocol, markdown, retrievedAt, contentHash };
}
