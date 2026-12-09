import { useState, type FormEvent, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Compass, Users, MessagesSquare, UserCog, Search } from "lucide-react";
import { useGetStudentProfile } from "@workspace/api-client-react";
import { stageLabel } from "@/lib/meta";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Journey Navigator", short: "Journey", icon: Compass },
  { href: "/communities", label: "Pathway Communities", short: "Communities", icon: Users },
  { href: "/connections", label: "Connections & Advising", short: "Connections", icon: MessagesSquare },
  { href: "/profile", label: "Profile & Privacy", short: "Profile", icon: UserCog },
];

const UTILITY_SYSTEMS = ["Degree Audit", "Course Explorer", "Handshake", "OneIllinois"];

function BlockI({ size = "md" }: { size?: "sm" | "md" }) {
  const dim = size === "sm" ? "h-7 w-7 text-base" : "h-9 w-9 text-xl";
  return (
    <span
      aria-label="University of Illinois Block I"
      className={cn(
        "inline-flex shrink-0 items-center justify-center bg-[#13294B] font-serif font-extrabold leading-none text-[#FF5F05] select-none",
        dim,
      )}
      style={{ boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.12)" }}
    >
      I
    </span>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [loc, setLocation] = useLocation();
  const { data: profile } = useGetStudentProfile();
  const [siteQuery, setSiteQuery] = useState("");
  const isActive = (h: string) => (h === "/" ? loc === "/" : loc.startsWith(h));

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = siteQuery.trim();
    setLocation(q ? `/communities?q=${encodeURIComponent(q)}` : "/communities");
  };

  return (
    <div className="flex min-h-[100dvh] flex-col bg-white text-[#13294B]">
      {/* Official Illinois Orange top hairline */}
      <div className="h-1 w-full bg-[#E84A27]" />

      {/* Tier 1: University of Illinois Urbana-Champaign wordmark bar */}
      <div className="border-b border-[#E5E7EB] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2 md:px-8">
          <Link href="/" className="flex items-center gap-3" data-testid="link-home">
            <BlockI />
            <span className="font-display text-[11px] font-bold uppercase tracking-[0.12em] text-[#13294B] sm:text-xs">
              University of Illinois Urbana-Champaign
            </span>
          </Link>
          <div className="hidden items-center gap-2.5 text-xs font-semibold text-[#13294B] lg:flex">
            {UTILITY_SYSTEMS.map((sys, idx) => (
              <span key={sys} className="inline-flex items-center gap-2.5">
                {idx > 0 && <span className="text-[#E84A27]" aria-hidden>|</span>}
                <span className="text-[#13294B]/80">{sys}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Tier 2: Unit / Product title + Gies-style site search */}
      <div className="bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:py-4 md:px-8">
          <Link href="/" className="group min-w-0 block">
            <p className="font-display truncate text-lg font-bold tracking-tight text-[#13294B] group-hover:text-[#E84A27] transition-colors sm:text-2xl">
              My Path <span className="font-normal text-[#94A3B8]">|</span>{" "}
              <span className="text-sm font-semibold text-[#13294B]/85 sm:text-xl">Gies &amp; Office of the Provost</span>
            </p>
          </Link>

          <div className="flex items-center gap-3">
            <form onSubmit={onSearch} className="hidden items-stretch sm:flex" role="search">
              <input
                type="search"
                value={siteQuery}
                onChange={(e) => setSiteQuery(e.target.value)}
                placeholder="Search peers, pathways, topics"
                aria-label="Search peers, pathways, topics"
                data-testid="input-header-search"
                className="h-9 w-56 border border-r-0 border-[#13294B]/55 bg-white px-3 text-xs text-[#13294B] placeholder:text-[#64748B] focus:border-[#13294B] focus:outline-none md:w-64"
              />
              <button
                type="submit"
                aria-label="Search directory"
                data-testid="button-header-search"
                className="flex h-9 w-9 items-center justify-center border border-[#13294B]/55 bg-white text-[#13294B] hover:bg-[#13294B] hover:text-white transition-colors"
              >
                <Search className="h-4 w-4" />
              </button>
            </form>

            {profile && (
              <Link
                href="/profile"
                data-testid="link-avatar"
                className="flex items-center gap-2.5 border border-[#D4DBE3] bg-[#F8F9FA] px-2.5 py-1.5 hover:border-[#13294B] transition-colors"
              >
                <span className="flex h-7 w-7 items-center justify-center bg-[#13294B] text-xs font-bold text-white">
                  {profile.initials}
                </span>
                <span className="hidden text-left leading-tight md:block">
                  <span className="block text-xs font-bold text-[#13294B]">{profile.name}</span>
                  <span className="block text-[11px] text-[#475569]">Stage: {stageLabel(profile.currentStage)}</span>
                </span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Tier 3: Signature light-gray secondary navigation bar */}
      <nav aria-label="Primary navigation" className="sticky top-0 z-40 hidden border-y border-[#D8DEE6] bg-[#EAECEF] md:block">
        <div className="mx-auto flex max-w-6xl items-center gap-1 px-4 md:px-8">
          {NAV.map((n) => {
            const active = isActive(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                data-testid={`link-nav-${n.short.toLowerCase()}`}
                className={cn(
                  "relative px-4 py-3 text-sm font-bold tracking-tight transition-colors",
                  active
                    ? "text-[#13294B] bg-white/70"
                    : "text-[#13294B]/80 hover:bg-white/50 hover:text-[#13294B]",
                )}
              >
                {n.label}
                {active && <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#E84A27]" />}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-6 md:px-8 md:pb-14 md:pt-6">
        {children}
      </main>

      {/* Official Illinois Navy Footer */}
      <footer className="hidden border-t-4 border-[#E84A27] bg-[#13294B] text-white md:block">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-8 py-6 text-xs">
          <div className="flex items-center gap-3">
            <BlockI size="sm" />
            <div>
              <p className="font-display font-bold uppercase tracking-[0.1em] text-white">
                University of Illinois Urbana-Champaign
              </p>
              <p className="text-white/70">My Path · Office of the Provost &amp; Gies College of Business</p>
            </div>
          </div>
          <p className="text-white/70">
            Connects with Degree Audit · Course Explorer · Handshake · OneIllinois · Canvas
          </p>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar */}
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-[#D4DBE3] bg-white md:hidden">
        {NAV.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            className={cn(
              "flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold",
              isActive(n.href) ? "text-[#E84A27]" : "text-[#475569]",
            )}
            data-testid={`link-mobile-${n.short.toLowerCase()}`}
          >
            <n.icon className="h-5 w-5" />
            {n.short}
          </Link>
        ))}
      </nav>
    </div>
  );
}
