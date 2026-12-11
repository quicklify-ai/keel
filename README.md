# Keel

A control plane that serves documents. It does not decide.

## What it serves

- **Intentional Design Protocol** (`idp`), 0.1.0-draft. Provisional, unvalidated. IDP-001 on 10 December 2026 was inconclusive. No license has been selected.
- **Brief, review, attribution.** Plane contracts derived from that draft.
- **Open Inquiry Constitution** (`oic`), v0.1. An upstream reference, not IDP, not ICP, not a score, and not binding. Pinned at commit `a9f90137d0059f9c23240a1f0d3fbce2902b1b37`. MIT.

ICP is not defined here and must not be inferred.

## Wire

- `GET /api/v1` — plane manifest
- `GET /api/v1/protocols/:id` — a document. `?format=md` for markdown
- `POST /api/v1/apply` — a brief in, an IDP directive out. Not an image
- `POST /mcp` — the same documents over MCP
- `GET /api/v1/kb` — the shelf. One server until the goal says otherwise

The person filters four inputs (Claude, ChatGPT, Gemini, Grok) against their own goal. The plane does not score that.

## Run

```bash
npm install
npm run dev
```
