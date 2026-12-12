# Keel

A read-only reference MCP server for the Intentional Design Protocol and the Open Inquiry Constitution. The landing page at `/` shows both pinned sources, connection settings and a live read test.

## Run locally

Use Node 22.12+ or Node 24 and run:

```sh
npm ci
npm run dev -- --host 127.0.0.1
```

Open http://127.0.0.1:8080/. Configure a Streamable HTTP MCP client with `http://127.0.0.1:8080/mcp`. The server is stateless and takes no credentials.

## Read the references

Use `resources/list` and `resources/read`, or call `list_protocols` followed by `read_protocol` with an ID of `idp` or `oic`. The default JSON includes the Markdown and its pinned source. Request `format: "markdown"` to read the original text alone. Markdown resources use `keel://protocols/idp.md` and `keel://protocols/oic.md`.

Keel bundles the two documents so reads work offline. IDP 0.1.0-draft is provisional and unvalidated, and its upstream has not selected a license. The Open Inquiry Constitution v0.1 is MIT licensed. Updating a reference requires updating its bundled Markdown and revision together.
