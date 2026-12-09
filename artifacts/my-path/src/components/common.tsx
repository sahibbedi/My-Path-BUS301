import type { ReactNode } from "react";
import { Link } from "wouter";
import { AlertTriangle, ExternalLink, BadgeCheck, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-[#4B6AA2]">
      <Link href="/" className="font-semibold text-[#1E3877] underline-offset-2 hover:underline">
        Home
      </Link>
      {items.map((item) => (
        <span key={item.label} className="inline-flex items-center gap-1.5">
          <ChevronRight className="h-3 w-3 text-[#849BC1]" />
          {item.href ? (
            <Link href={item.href} className="font-semibold text-[#1E3877] underline-offset-2 hover:underline">
              {item.label}
            </Link>
          ) : (
            <span className="font-semibold text-[#13294B]">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function IllinoisHero({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  const heroSrc = `${import.meta.env.BASE_URL}images/gies-atrium.png`;
  return (
    <section className="relative mb-5 overflow-hidden border border-[#D2D2D2] bg-[#13294B]">
      <img
        src={heroSrc}
        alt="University of Illinois Urbana-Champaign campus building interior"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#13294B]/80 via-[#13294B]/25 to-transparent" />
      <div className="relative z-10 flex min-h-[175px] flex-wrap items-end justify-between gap-3 p-4 sm:min-h-[205px] sm:p-6">
        <div className="max-w-2xl bg-[#13294B]/92 px-4 py-3 text-white shadow-sm sm:px-5 sm:py-3.5">
          <h1
            className="font-display text-xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl"
            data-testid="text-page-title"
          >
            {title}
          </h1>
          {subtitle && <p className="mt-1 text-xs text-[#E8E9EB] sm:text-sm">{subtitle}</p>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </section>
  );
}

export function PageHeader({
  eyebrow,
  title,
  sub,
  action,
  breadcrumb,
}: {
  eyebrow: string;
  title: string;
  sub?: ReactNode;
  action?: ReactNode;
  breadcrumb?: string;
}) {
  return (
    <header className="rise mb-6">
      <Breadcrumbs items={[{ label: "My Path", href: "/" }, { label: breadcrumb ?? eyebrow }]} />
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-display text-xs font-bold uppercase tracking-[0.14em] text-[#FF552E]">{eyebrow}</p>
          <h1 className="font-display mt-1 text-2xl font-extrabold tracking-tight text-[#13294B] sm:text-3xl" data-testid="text-page-title">
            {title}
          </h1>
          {sub && <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#4B6AA2]">{sub}</p>}
        </div>
        {action}
      </div>
      <div className="illini-rule mt-5" />
    </header>
  );
}

export function SystemBadge({ system, label }: { system: string; label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded border border-[#D2D2D2] bg-[#E8E9EB]/55 px-2.5 py-1 text-xs font-semibold text-[#13294B]">
      <span className="h-1.5 w-1.5 rounded-full bg-[#FF552E]" />
      {label ? `${label}` : system}
      {label && <span className="font-normal text-[#4B6AA2]">· {system}</span>}
      <ExternalLink className="h-3 w-3 text-[#4B6AA2]" />
    </span>
  );
}

export function Verified() {
  return <BadgeCheck className="h-4 w-4 text-[#1E3877]" aria-label="Verified Illini" />;
}

export function Initials({ text, className }: { text: string; className?: string }) {
  return (
    <div
      className={cn(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded bg-[#13294B] text-sm font-bold text-white",
        className,
      )}
    >
      {text}
    </div>
  );
}

export function EmptyState({ icon, title, body, action }: { icon: ReactNode; title: string; body: string; action?: ReactNode }) {
  return (
    <div
      className="flex flex-col items-center rounded border border-dashed border-[#D2D2D2] bg-[#E8E9EB]/35 px-6 py-10 text-center"
      data-testid="empty-state"
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded border border-[#D2D2D2] bg-white text-[#13294B]">
        {icon}
      </div>
      <p className="font-display font-bold text-[#13294B]">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-[#4B6AA2]">{body}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ onRetry, what = "this view" }: { onRetry: () => void; what?: string }) {
  return (
    <div className="flex flex-col items-center rounded border border-destructive/30 bg-destructive/5 px-6 py-8 text-center">
      <AlertTriangle className="mb-2.5 h-6 w-6 text-destructive" />
      <p className="font-display font-bold text-[#13294B]">We couldn&apos;t load {what}.</p>
      <p className="mt-1 text-sm text-[#4B6AA2]">The connection to My Path services was interrupted.</p>
      <Button variant="outline" className="mt-4" onClick={onRetry} data-testid="button-retry">
        Try again
      </Button>
    </div>
  );
}

export function Stat({
  label,
  value,
  sublabel,
  tone = "navy",
}: {
  label: string;
  value: ReactNode;
  sublabel?: string;
  tone?: "navy" | "orange" | "teal" | "illinois";
}) {
  if (tone === "illinois") {
    return (
      <div className="illini-stat-card flex flex-col justify-between px-5 py-4 text-white">
        <p className="font-display text-3xl font-extrabold tabular-nums tracking-tight text-white">{value}</p>
        <div className="mt-2">
          <p className="text-xs font-bold text-white">{label}</p>
          {sublabel && <p className="mt-0.5 text-[11px] italic text-[#AFC7DB]">{sublabel}</p>}
        </div>
      </div>
    );
  }
  const c = tone === "orange" ? "text-[#FF552E]" : tone === "teal" ? "text-[#1E3877]" : "text-[#13294B]";
  return (
    <div className="rounded border border-[#D2D2D2] bg-white px-4 py-3">
      <p className={cn("font-display text-2xl font-extrabold tabular-nums", c)}>{value}</p>
      <p className="text-xs font-semibold text-[#4B6AA2]">{label}</p>
    </div>
  );
}
