import type { ReactNode } from "react";
import { AlertTriangle, ExternalLink, BadgeCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PageHeader({ eyebrow, title, sub, action }: { eyebrow: string; title: string; sub?: ReactNode; action?: ReactNode }) {
  return (
    <header className="rise mb-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">{eyebrow}</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-secondary md:text-4xl" data-testid="text-page-title">{title}</h1>
          {sub && <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">{sub}</p>}
        </div>
        {action}
      </div>
      <div className="illini-rule mt-6" />
    </header>
  );
}

export function SystemBadge({ system, label }: { system: string; label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-muted/60 px-2 py-1 text-xs font-medium text-secondary">
      <span className="h-1.5 w-1.5 rounded-full bg-secondary/70" />
      {label ? `${label}` : system}
      {label && <span className="text-muted-foreground">· {system}</span>}
      <ExternalLink className="h-3 w-3 text-muted-foreground" />
    </span>
  );
}

export function Verified() {
  return <BadgeCheck className="h-4 w-4 text-accent" aria-label="Verified" />;
}

export function Initials({ text, className }: { text: string; className?: string }) {
  return (
    <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-semibold text-white", className)}>
      {text}
    </div>
  );
}

export function EmptyState({ icon, title, body, action }: { icon: ReactNode; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center" data-testid="empty-state">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-secondary">{icon}</div>
      <p className="font-semibold text-secondary">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ onRetry, what = "this view" }: { onRetry: () => void; what?: string }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-destructive/30 bg-destructive/5 px-6 py-10 text-center">
      <AlertTriangle className="mb-3 h-6 w-6 text-destructive" />
      <p className="font-semibold text-secondary">We couldn't load {what}.</p>
      <p className="mt-1 text-sm text-muted-foreground">The connection to My Path services was interrupted.</p>
      <Button variant="outline" className="mt-4" onClick={onRetry} data-testid="button-retry">Try again</Button>
    </div>
  );
}

export function Stat({ label, value, tone = "navy" }: { label: string; value: ReactNode; tone?: "navy" | "orange" | "teal" }) {
  const c = tone === "orange" ? "text-primary" : tone === "teal" ? "text-accent" : "text-secondary";
  return (
    <div className="rounded-xl border border-border bg-card px-4 py-3">
      <p className={cn("text-2xl font-bold tabular-nums", c)}>{value}</p>
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
    </div>
  );
}
