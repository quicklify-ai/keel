import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowUpRight,
  BookOpen,
  Cable,
  Check,
  Copy,
  FileText,
  PlugZap,
} from "lucide-react";
import { useEffect, useState } from "react";
import { protocols } from "@/lib/plane/catalog";
import { previewPathPrefix } from "@/lib/preview-path-prefix";

export const Route = createFileRoute("/")({ component: Home });

async function checkConnection(endpoint: string) {
  // Load the client only when someone runs the live check.
  const [{ Client }, { StreamableHTTPClientTransport }] = await Promise.all([
    import("@modelcontextprotocol/sdk/client/index.js"),
    import("@modelcontextprotocol/sdk/client/streamableHttp.js"),
  ]);
  const client = new Client({ name: "keel-landing-page", version: "1" });
  try {
    await client.connect(new StreamableHTTPClientTransport(new URL(endpoint)));
    const { resources } = await client.listResources();
    for (const protocol of protocols) {
      if (!resources.some((resource) => resource.uri === protocol.markdownUri)) {
        throw new Error(`${protocol.name} was missing from the resource list.`);
      }
      const { contents } = await client.readResource({ uri: protocol.markdownUri });
      if (!contents.some((item) => "text" in item && item.text.includes(protocol.name))) {
        throw new Error(`${protocol.name} could not be read.`);
      }
    }
  } finally {
    await client.close();
  }
}

function Home() {
  const [endpoint, setEndpoint] = useState("");
  const [copyState, setCopyState] = useState("");
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState("");
  useEffect(() => {
    const { origin, hostname, pathname } = window.location;
    setEndpoint(`${origin}${previewPathPrefix(hostname, pathname) ?? ""}/mcp`);
  }, []);
  const config = JSON.stringify(
    { mcpServers: { keel: { type: "http", url: endpoint || "/mcp" } } },
    null,
    2,
  );
  async function copy() {
    try {
      await navigator.clipboard.writeText(config);
      setCopyState("Copied");
    } catch {
      setCopyState("Select the configuration to copy it manually.");
    }
  }
  async function test() {
    setChecking(true);
    setResult("");
    try {
      await checkConnection(endpoint);
      setResult("Connected. Read both IDP and Open Inquiry.");
    } catch (error) {
      setResult(error instanceof Error ? error.message : "The server could not be reached.");
    } finally {
      setChecking(false);
    }
  }
  return (
    <div className="page-wrap">
      <header className="mast">
        <a className="brand" href="#top">
          <img src="/favicon.svg" alt="" width="34" height="34" />
          Keel
        </a>
        <nav aria-label="On this page">
          <a href="#references">References</a>
          <a href="#connect">
            Connect <ArrowDown size={13} />
          </a>
        </nav>
      </header>
      <main id="top">
        <section className="intro">
          <p className="eyebrow">
            <span className="rule" />
            Reference MCP server
          </p>
          <h1>
            Design and inquiry
            <br />
            <em>over MCP.</em>
          </h1>
          <p>
            Read the Intentional Design Protocol and the Open Inquiry Constitution from a single
            Model Context Protocol endpoint.
          </p>
        </section>
        <section id="references" aria-labelledby="references-title">
          <div className="section-heading">
            <h2 id="references-title">Served references</h2>
            <span>Markdown &amp; JSON</span>
          </div>
          <div className="references">
            {protocols.map((doc) => {
              const Icon = doc.id === "idp" ? FileText : BookOpen;
              return (
                <article key={doc.id}>
                  <div className="doc-meta">
                    <Icon size={21} strokeWidth={1.6} />
                    <span>
                      {doc.id.toUpperCase()} / {doc.version}
                    </span>
                  </div>
                  <h3>{doc.name}</h3>
                  <p>{doc.description}</p>
                  <div className="source-row">
                    <a href={doc.source}>
                      Read source <ArrowUpRight size={14} />
                    </a>
                    <code title={doc.revision}>{doc.revision.slice(0, 7)}</code>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
        <section id="connect" className="connect" aria-labelledby="connect-title">
          <div className="connection-help">
            <p className="eyebrow">
              <Cable size={16} />
              Streamable HTTP
            </p>
            <h2 id="connect-title">Connect a client</h2>
            <p>
              Add the endpoint to an MCP client that supports remote HTTP servers. No API key is
              required.
            </p>
            <code className="endpoint">{endpoint || "/mcp"}</code>
            <button className="test" disabled={!endpoint || checking} onClick={() => void test()}>
              <PlugZap size={16} />
              {checking ? "Testing…" : "Test connection"}
            </button>
            <p className="result" role="status">
              {result}
            </p>
          </div>
          <div className="config">
            <div className="config-head">
              <span>Client configuration</span>
              <button disabled={!endpoint} onClick={() => void copy()}>
                {copyState === "Copied" ? <Check size={14} /> : <Copy size={14} />}{" "}
                {copyState === "Copied" ? "Copied" : "Copy"}
              </button>
            </div>
            <pre>
              <code>{config}</code>
            </pre>
            <span className="sr-only" role="status">
              {copyState === "Copied" ? "Configuration copied." : ""}
            </span>
            {copyState && copyState !== "Copied" && <p role="status">{copyState}</p>}
          </div>
        </section>
        <footer>
          Try asking your connected client{" "}
          <q>Read the Open Inquiry Constitution and tell me which revision you used.</q>
        </footer>
      </main>
    </div>
  );
}
