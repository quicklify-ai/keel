import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  LoaderCircle,
  PlugZap,
  TriangleAlert,
} from "lucide-react";
import { useEffect, useState } from "react";
import { protocols } from "@/lib/plane/catalog";
import { previewPathPrefix } from "@/lib/preview-path-prefix";

export const Route = createFileRoute("/")({ component: Home });

type ReadResult = {
  id: string;
  name: string;
  markdown?: string;
  source?: string;
  retrievedAt?: string;
  contentHash?: string;
  error?: string;
};

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "The server could not complete this read.";
}

async function checkConnection(endpoint: string): Promise<ReadResult[]> {
  // Load the MCP client only when someone requests a live read.
  const [{ Client }, { StreamableHTTPClientTransport }] = await Promise.all([
    import("@modelcontextprotocol/sdk/client/index.js"),
    import("@modelcontextprotocol/sdk/client/streamableHttp.js"),
  ]);
  const client = new Client({ name: "keel-reference-check", version: "1" });
  const results: ReadResult[] = [];

  try {
    await client.connect(new StreamableHTTPClientTransport(new URL(endpoint)));
    const { resources } = await client.listResources();

    for (const protocol of protocols) {
      try {
        if (!resources.some((resource) => resource.uri === protocol.uri)) {
          throw new Error("This document was missing from the server's resource list.");
        }

        const { contents } = await client.readResource({ uri: protocol.uri });
        const text = contents.find((item) => item.uri === protocol.uri && "text" in item);
        if (!text || !("text" in text)) {
          throw new Error("The server did not return a document response.");
        }

        const document: unknown = JSON.parse(text.text);
        if (
          !document ||
          typeof document !== "object" ||
          !("markdown" in document) ||
          typeof document.markdown !== "string" ||
          !document.markdown.trim() ||
          !("source" in document) ||
          typeof document.source !== "string" ||
          !("retrievedAt" in document) ||
          typeof document.retrievedAt !== "string" ||
          Number.isNaN(Date.parse(document.retrievedAt))
        ) {
          throw new Error("The response was missing document text, a source, or a retrieval time.");
        }
        if (new URL(document.source).protocol !== "https:") {
          throw new Error("The document response included an unexpected source URL.");
        }

        results.push({
          id: protocol.id,
          name: protocol.name,
          markdown: document.markdown,
          source: document.source,
          retrievedAt: document.retrievedAt,
          contentHash:
            "contentHash" in document && typeof document.contentHash === "string"
              ? document.contentHash
              : undefined,
        });
      } catch (error) {
        results.push({ id: protocol.id, name: protocol.name, error: errorMessage(error) });
      }
    }
    return results;
  } finally {
    // A cleanup failure should not replace a completed read or its original error.
    await client.close().catch(() => undefined);
  }
}

function Home() {
  const [endpoint, setEndpoint] = useState("");
  const [copyState, setCopyState] = useState("");
  const [checking, setChecking] = useState(false);
  const [results, setResults] = useState<ReadResult[] | null>(null);
  const [connectionError, setConnectionError] = useState("");

  useEffect(() => {
    const { origin, hostname, pathname } = window.location;
    setEndpoint(`${origin}${previewPathPrefix(hostname, pathname) ?? ""}/mcp`);
  }, []);

  useEffect(() => {
    if (copyState !== "Copied") return;
    const timeout = window.setTimeout(() => setCopyState(""), 3000);
    return () => window.clearTimeout(timeout);
  }, [copyState]);

  async function copyEndpoint() {
    try {
      await navigator.clipboard.writeText(endpoint);
      setCopyState("Copied");
    } catch {
      setCopyState("Copy was unavailable. Select the server URL below to copy it.");
    }
  }

  async function test() {
    setChecking(true);
    setResults(null);
    setConnectionError("");
    try {
      setResults(await checkConnection(endpoint));
    } catch (error) {
      setConnectionError(errorMessage(error));
    } finally {
      setChecking(false);
    }
  }

  const successfulReads = results?.filter((result) => !result.error).length ?? 0;

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <div className="shell header-inner">
          <div className="brand-group">
            <a className="brand" href="https://quicklify.ai/" target="_blank" rel="noopener" aria-label="Quicklify home">
              <span className="brand-icon">
                <img src="/q-mark.svg" alt="" width="38" height="38" />
              </span>
              <span>
                Quicklify<span className="brand-period">.</span>
              </span>
            </a>
            <a className="product-name" href="#main" aria-label="Keel home">
              Keel
            </a>
          </div>
          <nav className="primary-nav" aria-label="On this page">
            <a href="#references">References</a>
            <a className="nav-connect" href="#connect">
              Connect <ArrowDown size={15} aria-hidden="true" />
            </a>
          </nav>
        </div>
      </header>

      <main id="main">
        <section className="hero shell" aria-labelledby="page-title">
          <p className="eyebrow">
            <span className="eyebrow-line" />
            KEEL BY QUICKLIFY
          </p>
          <h1 id="page-title">
            Design and inquiry.
            <br />
            <span className="headline-highlight">One MCP endpoint.</span>
          </h1>
          <p className="hero-lead">
            Read the Intentional Design Protocol and the Open Inquiry Constitution through Keel, a
            reference server for the Model Context Protocol.
          </p>
          <div className="hero-actions">
            <a className="button button-yellow" href="#connect">
              Connect a client <ArrowDown size={17} aria-hidden="true" />
            </a>
            <a className="text-link" href="#references">
              Explore the references <ArrowDown size={15} aria-hidden="true" />
            </a>
          </div>
          <p className="hero-note">
            Public documents. Read-only access. Retrieved from source when you ask.
          </p>
        </section>

        <section
          id="references"
          className="references-section shell"
          aria-labelledby="references-title"
        >
          <div className="section-heading">
            <div>
              <p className="eyebrow">
                <span className="eyebrow-line" />
                THE REFERENCES
              </p>
              <h2 id="references-title">Start with the source.</h2>
            </div>
            <p>
              Each read fetches the current document from its public repository. JSON responses
              include the source URL and retrieval time.
            </p>
          </div>
          <div className="references">
            {protocols.map((doc) => {
              const Icon = doc.id === "idp" ? FileText : BookOpen;
              return (
                <article className="reference-card" key={doc.id}>
                  <div className="reference-top">
                    <span className="reference-icon">
                      <Icon size={26} strokeWidth={1.6} aria-hidden="true" />
                    </span>
                    <span className="reference-label">
                      {doc.id.toUpperCase()} / PUBLIC REFERENCE
                    </span>
                  </div>
                  <h3>{doc.name}</h3>
                  <p>{doc.description}</p>
                  <div className="source-row">
                    <a className="text-link" href={doc.source} target="_blank" rel="noopener">
                      Read on GitHub <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                    <span>Markdown &amp; JSON</span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section id="connect" className="connect-section" aria-labelledby="connect-title">
          <div className="shell connect-grid">
            <div className="connection-help">
              <p className="eyebrow">
                <span className="eyebrow-line" />
                MAKE THE CONNECTION
              </p>
              <h2 id="connect-title">
                Bring the references
                <br />
                into your client.
              </h2>
              <p>
                Add the server URL in an MCP client that supports Streamable HTTP. Keel serves these
                public references without an API key.
              </p>
              <p className="connection-note">
                The setup steps depend on your client. Use its remote MCP server settings.
              </p>
            </div>
            <div className="connection-panel">
              <div className="endpoint-header">
                <span>SERVER URL</span>
                <button
                  className="copy-button"
                  disabled={!endpoint}
                  onClick={() => void copyEndpoint()}
                >
                  {copyState === "Copied" ? (
                    <Check size={15} aria-hidden="true" />
                  ) : (
                    <Copy size={15} aria-hidden="true" />
                  )}
                  {copyState === "Copied" ? "Copied" : "Copy URL"}
                </button>
              </div>
              <code className="endpoint">{endpoint || "Loading server URL…"}</code>
              <p className="copy-status" role="status">
                {copyState === "Copied" ? "Server URL copied." : copyState}
              </p>
              <dl className="connection-facts">
                <div>
                  <dt>Transport</dt>
                  <dd>Streamable HTTP</dd>
                </div>
                <div>
                  <dt>Access</dt>
                  <dd>Public · read-only</dd>
                </div>
              </dl>
              <div className="sample-prompt">
                <p>ONCE CONNECTED, TRY ASKING</p>
                <blockquote>
                  Read the Open Inquiry Constitution. Include its source URL and the time it was
                  retrieved.
                </blockquote>
              </div>
            </div>
          </div>
        </section>

        <section className="read-section shell" aria-labelledby="read-title">
          <div className="read-heading">
            <div>
              <p className="eyebrow">
                <span className="eyebrow-line" />
                CHECK IT HERE
              </p>
              <h2 id="read-title">Run a live read.</h2>
              <p>
                Connect to Keel and read both documents through MCP. The returned text and retrieval
                details appear below.
              </p>
            </div>
            <button
              className="button button-yellow"
              disabled={!endpoint || checking}
              onClick={() => void test()}
            >
              {checking ? (
                <LoaderCircle className="spin" size={18} aria-hidden="true" />
              ) : (
                <PlugZap size={18} aria-hidden="true" />
              )}
              {checking
                ? "Reading documents…"
                : results || connectionError
                  ? "Run read test again"
                  : "Run read test"}
            </button>
          </div>

          <div className="read-status" role="status" aria-live="polite">
            {checking && <p>Connecting and fetching the current source documents…</p>}
            {connectionError && (
              <p className="error-message">
                <TriangleAlert size={18} aria-hidden="true" />
                <span>Connection failed: {connectionError}</span>
              </p>
            )}
            {results && (
              <p>
                {successfulReads} of {results.length} documents read successfully.{" "}
                {successfulReads !== results.length && "See the reported errors below."}
              </p>
            )}
          </div>

          {results && (
            <div className="read-results">
              {results.map((result) => (
                <article
                  className={`read-result${result.error ? " read-result-error" : ""}`}
                  key={result.id}
                >
                  <div className="read-result-heading">
                    {result.error ? (
                      <TriangleAlert size={20} aria-hidden="true" />
                    ) : (
                      <CheckCircle2 size={20} aria-hidden="true" />
                    )}
                    <h3>{result.name}</h3>
                    <span>{result.error ? "Read failed" : "Read complete"}</span>
                  </div>
                  {result.error ? (
                    <p className="document-error">{result.error}</p>
                  ) : (
                    <>
                      <dl className="read-metadata">
                        <div>
                          <dt>Source</dt>
                          <dd>
                            <a href={result.source} target="_blank" rel="noopener">{result.source}</a>
                          </dd>
                        </div>
                        <div>
                          <dt>Retrieved</dt>
                          <dd>
                            <time dateTime={result.retrievedAt}>
                              {new Date(result.retrievedAt!).toUTCString()}
                            </time>
                          </dd>
                        </div>
                      </dl>
                      <details className="returned-document">
                        <summary>
                          View returned Markdown <ArrowDown size={15} aria-hidden="true" />
                        </summary>
                        <pre tabIndex={0} aria-label={`${result.name} returned Markdown`}>
                          <code>{result.markdown}</code>
                        </pre>
                        {result.contentHash && (
                          <p className="content-hash">
                            <span>Content fingerprint</span>
                            <code>{result.contentHash}</code>
                          </p>
                        )}
                      </details>
                    </>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="site-footer">
        <div className="shell">
          <div className="footer-ruler">
            <span>Q / QUICKLIFY</span>
            <span>KEEL · REFERENCE MCP SERVER</span>
          </div>
          <div className="footer-main">
            <div>
              <a className="footer-wordmark" href="https://quicklify.ai/" target="_blank" rel="noopener">
                Quicklify<span>.</span>
              </a>
              <p>Useful AI. Thoughtfully managed.</p>
            </div>
            <nav className="footer-nav" aria-label="Footer navigation">
              <a href="https://quicklify.ai/research/" target="_blank" rel="noopener">Research</a>
              <a href="https://quicklify.ai/about/" target="_blank" rel="noopener">About</a>
              <a href="https://quicklify.ai/contact/" target="_blank" rel="noopener">Contact</a>
              <a href="https://quicklify.ai/privacy/" target="_blank" rel="noopener">Privacy</a>
            </nav>
          </div>
          <div className="footer-bottom">
            <span>© 2026 Quicklify.</span>
            <span>Keel reads documents from their original publishers.</span>
          </div>
        </div>
      </footer>
    </>
  );
}
