import assert from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";
import { describe, it } from "node:test";
import { readProtocol } from "./references.ts";

describe("live reference reads", () => {
  it("fetches again on every read and identifies the actual returned content", async () => {
    let calls = 0;
    const fetcher: typeof fetch = async (url, options) => {
      assert.equal(
        url,
        "https://raw.githubusercontent.com/open-inquiry/open-inquiry-constitution/main/CONSTITUTION.md",
      );
      assert.equal(options?.cache, "no-store");
      assert.equal(options?.redirect, "error");
      return new Response(`# Open Inquiry Constitution\nRead ${++calls}\n`);
    };

    const before = Date.now();
    const first = await readProtocol("oic", { fetcher });
    const second = await readProtocol("oic", { fetcher });

    assert.equal(calls, 2);
    assert.equal(first.markdown, "# Open Inquiry Constitution\nRead 1\n");
    assert.equal(second.markdown, "# Open Inquiry Constitution\nRead 2\n");
    assert.match(second.source, /\/blob\/main\/CONSTITUTION\.md$/);
    assert.match(second.contentHash, /^sha256:[a-f0-9]{64}$/);
    assert.notEqual(first.contentHash, second.contentHash);
    assert.ok(Date.parse(second.retrievedAt) >= before);
    assert.ok(Date.parse(second.retrievedAt) <= Date.now());
  });

  it("reports an upstream failure instead of reusing a previous successful read", async () => {
    let calls = 0;
    const fetcher: typeof fetch = async () =>
      ++calls === 1
        ? new Response("# Intentional Design Protocol\nPreviously available\n")
        : new Response("Service unavailable", { status: 503 });

    await readProtocol("idp", { fetcher });
    await assert.rejects(readProtocol("idp", { fetcher }), (error: Error) => {
      assert.match(error.message, /HTTP 503/);
      assert.match(error.message, /No stored copy was served/);
      assert.match(error.message, /intentional-design-protocol\/blob\/main\/PROTOCOL\.md/);
      return true;
    });
  });

  it("stops a slow source read at the configured timeout", async () => {
    const fetcher: typeof fetch = async (_url, options) => {
      await delay(1_000, undefined, { signal: options?.signal ?? undefined });
      return new Response("Too late");
    };

    await assert.rejects(
      readProtocol("oic", { fetcher, timeoutMs: 10 }),
      /did not respond within the read timeout/,
    );
  });

  it("reports a network failure as an unavailable current reference", async () => {
    const fetcher: typeof fetch = async () => {
      throw new Error("fetch failed");
    };

    await assert.rejects(
      readProtocol("idp", { fetcher }),
      /Could not read the current Intentional Design Protocol.*No stored copy was served/,
    );
  });

  it("does not present empty responses or HTML error pages as reference text", async () => {
    for (const response of [
      new Response(" \n"),
      new Response("<html>Upstream unavailable</html>", {
        headers: { "content-type": "text/html; charset=utf-8" },
      }),
    ]) {
      await assert.rejects(readProtocol("oic", { fetcher: async () => response }));
    }
  });
});
