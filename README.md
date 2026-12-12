# Keel by Quicklify

A Quicklify reference site and read-only MCP server for the Intentional Design Protocol and the Open Inquiry Constitution. The landing page at `/` links to both live sources, provides connection settings and offers a live read test.

## Run locally

Use Node 22.12+ or Node 24 and run:

```sh
npm ci
npm run dev -- --host 127.0.0.1
```

Open http://127.0.0.1:8080/. Configure a Streamable HTTP MCP client with `http://127.0.0.1:8080/mcp`. The server is stateless and takes no credentials.

## Read the references

Use `resources/list` and `resources/read`, or call `list_protocols` followed by `read_protocol` with an ID of `idp` or `oic`. The default JSON includes the Markdown, its upstream source, the UTC retrieval time (`retrievedAt`) and a SHA-256 identity for the returned text (`contentHash`). Request `format: "markdown"` to read the original text alone. Markdown resources use `keel://protocols/idp.md` and `keel://protocols/oic.md`.

## Live upstream sources

| Reference                   | Source                                                                                                                   |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Intentional Design Protocol | [Quicklify's public main branch](https://github.com/quicklify-ai/intentional-design-protocol/blob/main/PROTOCOL.md)      |
| Open Inquiry Constitution   | [Open Inquiry's public main branch](https://github.com/open-inquiry/open-inquiry-constitution/blob/main/CONSTITUTION.md) |

Each read fetches the document from its fixed public main-branch URL. Keel does not pin a release, bundle copies, or reuse a last successful response. The content hash records what was returned; it does not freeze later reads. Upstream delivery and any source changes remain controlled by the source repository.

Reads require access to GitHub and have a 10-second upstream timeout. An unavailable, empty or invalid response produces an error; it is never silently replaced with an older document. Listing references only returns the catalog and does not establish that an upstream source is reachable.

The documents retain their upstream ownership, maturity and reuse terms. Keel serves reference material; it does not validate the protocols or enforce their guidance.

## License and contributions

Keel's original source code and technical documentation are licensed under the [MIT License](LICENSE). Quicklify branding and separately identified third-party material are excluded from that grant; see [LICENSING.md](LICENSING.md) for the exact scope and upstream reference terms.

Contributors retain their rights and submit contributions under the applicable project license. See [CONTRIBUTING.md](CONTRIBUTING.md).
