import { Link } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { usePlane } from "@/lib/plane/store";

const NAV = [
  { to: "/", label: "Overview" },
  { to: "/protocols", label: "Protocols" },
  { to: "/shelf", label: "Shelf" },
  { to: "/issue", label: "Issue" },
  { to: "/filter", label: "Filter" },
  { to: "/bindings", label: "Bindings" },
  { to: "/reviews", label: "Reviews" },
  { to: "/ledger", label: "Ledger" },
  { to: "/connect", label: "MCP" },
] as const;

function Wordmark() {
  return (
    <Link to="/" className="group flex items-baseline gap-2">
      <span className="font-display text-3xl leading-none font-medium tracking-tight text-ink">Keel</span>
      <span className="font-mono text-xs tracking-widest text-muted">plane</span>
    </Link>
  );
}

function NavLink({ to, label }: { to: (typeof NAV)[number]["to"]; label: string }) {
  return (
    <Link
      to={to}
      activeOptions={{ exact: to === "/" }}
      className="flex h-11 shrink-0 items-center rounded-lg px-3 text-sm text-ink hover:bg-sheet data-[status=active]:bg-ink data-[status=active]:text-paper"
    >
      {label}
    </Link>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  useEffect(() => {
    void usePlane.persist?.rehydrate();
  }, []);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur md:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <Wordmark />
          <span className="font-mono text-xs text-mark">serving</span>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3" aria-label="Plane">
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} label={item.label} />
          ))}
        </nav>
      </header>
      <div className="md:grid md:grid-cols-[15rem_minmax(0,1fr)]">
        <aside className="sticky top-0 hidden h-screen flex-col border-r border-line px-4 py-6 md:flex">
          <Wordmark />
          <p className="mt-3 text-sm leading-relaxed text-muted">Serves design protocols to anything that asks.</p>
          <nav className="mt-8 flex flex-col gap-1" aria-label="Plane">
            {NAV.map((item) => (
              <NavLink key={item.to} to={item.to} label={item.label} />
            ))}
          </nav>
          <p className="mt-auto pt-6 font-mono text-xs leading-relaxed text-muted">
            IDP 0.1.0-draft
            <br />
            provisional
          </p>
        </aside>
        <main className="mx-auto w-full max-w-5xl px-4 py-8 md:px-10 md:py-12">{children}</main>
      </div>
    </div>
  );
}

export function PlaneNotFound() {
  return (
    <Shell>
      <p className="font-mono text-xs tracking-widest text-mark">404</p>
      <h1 className="mt-2 font-display text-4xl font-medium text-ink">Not on this plane</h1>
      <p className="mt-3 max-w-md text-muted">That path is not served.</p>
      <Link
        to="/"
        className="mt-6 inline-flex h-11 items-center rounded-lg bg-ink px-4 text-sm font-medium text-paper"
      >
        Back to overview
      </Link>
    </Shell>
  );
}
