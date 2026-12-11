import type { ButtonHTMLAttributes, ReactNode } from "react";

export function PageHeader({
  kicker,
  title,
  lede,
}: {
  kicker: string;
  title: string;
  lede: string;
}) {
  return (
    <header className="max-w-2xl">
      <p className="font-mono text-xs tracking-widest text-mark">{kicker}</p>
      <h1 className="mt-2 font-display text-4xl leading-tight font-medium text-ink md:text-5xl">{title}</h1>
      <span className="mt-4 block h-0.5 w-10 bg-mark" aria-hidden />
      <p className="mt-4 text-base leading-relaxed text-muted">{lede}</p>
    </header>
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: "ink" | "sheet" | "mark";
};

const tones: Record<NonNullable<ButtonProps["tone"]>, string> = {
  ink: "bg-ink text-paper",
  sheet: "border border-line bg-sheet text-ink",
  mark: "bg-mark text-paper",
};

export function Button({ tone = "ink", className = "", type = "button", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mark disabled:cursor-not-allowed disabled:opacity-50 ${tones[tone]} ${className}`}
      {...props}
    />
  );
}

export function Field({
  label,
  hint,
  value,
  onChange,
  rows = 3,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-ink">{label}</span>
      {hint ? <span className="mt-1 block text-sm leading-relaxed text-muted">{hint}</span> : null}
      <textarea
        value={value}
        rows={rows}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full resize-y rounded-lg border border-line bg-sheet px-3 py-2 text-sm leading-relaxed text-ink outline-none focus:border-ink"
      />
    </label>
  );
}

export function Sheet({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`sheet p-5 md:p-6 ${className}`}>{children}</section>;
}

export function formatWhen(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}
