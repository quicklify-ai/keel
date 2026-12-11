import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/plane/ui";
import { PROTOCOL_SUMMARIES } from "@/lib/plane/catalog";

export const Route = createFileRoute("/_app/protocols/")({
  head: () => ({ meta: [{ title: "Protocols — Keel" }] }),
  component: Protocols,
});

function Protocols() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        kicker="Catalog"
        title="What the plane serves."
        lede="IDP, an upstream draft. The Open Inquiry Constitution, a separate upstream reference. And three contracts pulled out of IDP so a caller can fetch the brief, the review, or the attribution record without taking the whole protocol."
      />
      <ul className="divide-y divide-line border-y border-line">
        {PROTOCOL_SUMMARIES.map((item) => (
          <li key={item.id}>
            <Link to="/protocols/$id" params={{ id: item.id }} className="block py-5">
              <span className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-display text-2xl">{item.name}</span>
                <span className="font-mono text-xs text-muted">{item.version}</span>
              </span>
              <span className="mt-2 block max-w-2xl text-sm leading-relaxed text-muted">{item.role}</span>
              <span className="mt-3 block font-mono text-xs text-mark">/api/v1/protocols/{item.id}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
