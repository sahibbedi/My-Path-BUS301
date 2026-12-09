import type { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Compass, Users, MessagesSquare, UserCog } from "lucide-react";
import { useGetStudentProfile } from "@workspace/api-client-react";
import { stageLabel } from "@/lib/meta";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Journey", icon: Compass },
  { href: "/communities", label: "Communities", icon: Users },
  { href: "/connections", label: "Connections", icon: MessagesSquare },
  { href: "/profile", label: "Profile", icon: UserCog },
];

export function AppShell({ children }: { children: ReactNode }) {
  const [loc] = useLocation();
  const { data: profile } = useGetStudentProfile();
  const isActive = (h: string) => (h === "/" ? loc === "/" : loc.startsWith(h));
  return (
    <div className="min-h-[100dvh] bg-background">
      <header className="sticky top-0 z-40 bg-secondary text-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 md:px-8">
          <Link href="/" className="flex items-center gap-3" data-testid="link-home">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-sm font-black">I</div>
            <div className="leading-tight">
              <p className="text-[15px] font-bold tracking-tight">My Path</p>
              <p className="text-[10px] uppercase tracking-[0.2em] text-white/60">Illinois</p>
            </div>
          </Link>
          <nav className="hidden flex-1 items-center gap-1 md:flex">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} data-testid={`link-nav-${n.label.toLowerCase()}`}
                className={cn("relative rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  isActive(n.href) ? "text-white" : "text-white/65 hover:bg-white/5 hover:text-white")}>
                {n.label}
                {isActive(n.href) && <span className="absolute inset-x-3 -bottom-[13px] h-[3px] rounded-t bg-primary" />}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            {profile && (
              <>
                <span className="hidden rounded-full border border-white/20 px-2.5 py-1 text-xs text-white/80 sm:inline">
                  Stage: <span className="font-semibold text-white">{stageLabel(profile.currentStage)}</span>
                </span>
                <Link href="/profile" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-sm font-semibold ring-1 ring-white/20 hover:bg-white/20" data-testid="link-avatar">
                  {profile.initials}
                </Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 pb-28 pt-8 md:px-8 md:pb-16 md:pt-10">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-border bg-card md:hidden">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className={cn("flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium", isActive(n.href) ? "text-primary" : "text-muted-foreground")} data-testid={`link-mobile-${n.label.toLowerCase()}`}>
            <n.icon className="h-5 w-5" />
            {n.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
