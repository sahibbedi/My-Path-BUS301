import { useState, type FormEvent, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Compass, Users, MessagesSquare, UserCog, Search, CheckCircle2, XCircle, Layers } from "lucide-react";
import { useGetStudentProfile } from "@workspace/api-client-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { GiesChat } from "@/components/gies-chat";
import { stageLabel } from "@/lib/meta";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/journey", label: "Journey Navigator", short: "Journey", icon: Compass },
  { href: "/communities", label: "Pathway Communities", short: "Communities", icon: Users },
  { href: "/connections", label: "Connections & Advising", short: "Connections", icon: MessagesSquare },
  { href: "/profile", label: "Profile & Privacy", short: "Profile", icon: UserCog },
];

const UTILITY_SYSTEMS = ["Degree Audit", "Course Explorer", "Handshake", "OneIllinois", "Canvas"];

export function BlockI({ className = "h-8 w-6", framed = false }: { className?: string; framed?: boolean }) {
  const svg = (
    <svg
      viewBox="0 0 100 144"
      className={className}
      role="img"
      aria-label="University of Illinois Urbana-Champaign Block I"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Official UIUC Block I proportions: #FF552E Illini Orange fill with #13294B Illini Blue outline */}
      <path
        d="M8 8 H92 V38 H68 V106 H92 V136 H8 V106 H32 V38 H8 Z"
        fill="#FF552E"
        stroke="#13294B"
        strokeWidth="8"
        strokeLinejoin="miter"
      />
    </svg>
  );
  if (!framed) return svg;
  return (
    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center bg-[#13294B] p-1.5">
      <svg
        viewBox="0 0 100 144"
        className="h-full w-auto"
        role="img"
        aria-label="University of Illinois Urbana-Champaign Block I"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M8 8 H92 V38 H68 V106 H92 V136 H8 V106 H32 V38 H8 Z"
          fill="#FF552E"
          stroke="#FFFFFF"
          strokeWidth="6"
          strokeLinejoin="miter"
        />
      </svg>
    </span>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [loc, setLocation] = useLocation();
  const { data: profile } = useGetStudentProfile();
  const [siteQuery, setSiteQuery] = useState("");
  const [roadmapOpen, setRoadmapOpen] = useState(false);
  const isActive = (h: string) => (h === "/" ? loc === "/" : loc.startsWith(h));

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = siteQuery.trim();
    setLocation(q ? `/communities?q=${encodeURIComponent(q)}` : "/communities");
  };

  return (
    <div className="flex min-h-[100dvh] flex-col bg-white text-[#13294B]">
      {/* Official Illini Orange top hairline */}
      <div className="h-1 w-full bg-[#FF552E]" />

      {/* Tier 1: University of Illinois Urbana-Champaign wordmark bar */}
      <div className="border-b border-[#DDDEDE] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2 md:px-8">
          <Link href="/welcome" className="flex items-center gap-3" data-testid="link-home">
            <BlockI className="h-8 w-auto" />
            <span className="font-display text-xs font-bold uppercase tracking-[0.11em] text-[#13294B] sm:text-[13px]">
              University of Illinois Urbana-Champaign
            </span>
          </Link>
          <div className="hidden items-center gap-2.5 text-xs font-semibold text-[#13294B] lg:flex">
            {UTILITY_SYSTEMS.map((sys, idx) => (
              <span key={sys} className="inline-flex items-center gap-2.5">
                {idx > 0 && <span className="text-[#FF552E]" aria-hidden>|</span>}
                <span className="text-[#13294B]/80">{sys}</span>
              </span>
            ))}
            <span className="text-[#FF552E]" aria-hidden>|</span>
            <button
              onClick={() => setRoadmapOpen(true)}
              data-testid="button-open-roadmap"
              className="font-bold text-[#1E3877] underline-offset-2 hover:text-[#FF552E] hover:underline"
            >
              About My Path
            </button>
          </div>
        </div>
      </div>

      {/* Tier 2: Office of the Provost unit title + site search */}
      <div className="bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:py-4 md:px-8">
          <Link href="/welcome" className="group min-w-0 block">
            <p className="font-display truncate text-lg font-extrabold tracking-tight text-[#13294B] group-hover:text-[#FF552E] transition-colors sm:text-2xl">
              My Path <span className="font-normal text-[#849BC1]">|</span>{" "}
              <span className="text-sm font-semibold text-[#1E3877] sm:text-xl">Office of the Provost</span>
            </p>
          </Link>

          <div className="flex shrink-0 items-center gap-3">
            <form onSubmit={onSearch} className="hidden items-stretch sm:flex" role="search">
              <input
                type="search"
                value={siteQuery}
                onChange={(e) => setSiteQuery(e.target.value)}
                placeholder="Search peers, pathways, topics"
                aria-label="Search peers, pathways, topics"
                data-testid="input-header-search"
                className="h-9 w-52 border border-r-0 border-[#13294B]/55 bg-white px-3 text-sm text-[#13294B] placeholder:text-[#4B6AA2] focus:border-[#13294B] focus:outline-none md:w-64"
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
                className="flex items-center gap-2.5 border border-[#D2D2D2] bg-[#E8E9EB]/50 px-2.5 py-1.5 hover:border-[#13294B] transition-colors"
              >
                <span className="flex h-7 w-7 items-center justify-center bg-[#13294B] text-xs font-bold text-white">
                  {profile.initials}
                </span>
                <span className="hidden text-left leading-tight md:block">
                  <span className="block text-xs font-bold text-[#13294B]">{profile.name}</span>
                  <span className="block text-[11px] text-[#1E3877]">Stage: {stageLabel(profile.currentStage)}</span>
                </span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Tier 3: Official Illinois #E8E9EB secondary navigation bar */}
      <nav aria-label="Primary navigation" className="sticky top-0 z-40 hidden border-y border-[#D2D2D2] bg-[#E8E9EB] md:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 md:px-8">
          <div className="flex items-center gap-1">
            {NAV.map((n) => {
              const active = isActive(n.href);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  data-testid={`link-nav-${n.short.toLowerCase()}`}
                  className={cn(
                    "relative px-4 py-3 text-[15px] font-bold tracking-tight transition-colors",
                    active
                      ? "bg-white/75 text-[#13294B]"
                      : "text-[#13294B]/85 hover:bg-white/50 hover:text-[#13294B]",
                  )}
                >
                  {n.label}
                  {active && <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#FF552E]" />}
                </Link>
              );
            })}
          </div>
          <button
            onClick={() => setRoadmapOpen(true)}
            className="flex items-center gap-1.5 text-xs font-bold text-[#1E3877] hover:text-[#FF552E]"
          >
            <Layers className="h-3.5 w-3.5" />
            Platform Scope &amp; Roadmap
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-6 md:px-8 md:pb-14 md:pt-6">
        {children}
      </main>

      {/* Official Illini Blue Footer */}
      <footer className="hidden border-t-4 border-[#FF552E] bg-[#13294B] text-white md:block">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-8 py-6 text-xs">
          <div className="flex items-center gap-3.5">
            <BlockI framed />
            <div>
              <p className="font-display font-bold uppercase tracking-[0.1em] text-white">
                University of Illinois Urbana-Champaign
              </p>
              <p className="text-[#AFC7DB]">My Path · Office of the Provost · Navigation &amp; Connection Layer</p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-[#AFC7DB]">
            <span>Connects existing UIUC systems — does not replace them</span>
            <button onClick={() => setRoadmapOpen(true)} className="font-bold text-white underline-offset-2 hover:underline">
              Scope &amp; Roadmap
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar */}
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-[#D2D2D2] bg-white md:hidden">
        {NAV.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            className={cn(
              "flex flex-col items-center gap-1 py-2.5 text-[11px] font-bold",
              isActive(n.href) ? "text-[#FF552E]" : "text-[#4B6AA2]",
            )}
            data-testid={`link-mobile-${n.short.toLowerCase()}`}
          >
            <n.icon className="h-5 w-5" />
            {n.short}
          </Link>
        ))}
      </nav>

      <RoadmapDialog open={roadmapOpen} onOpenChange={setRoadmapOpen} />
      <GiesChat />
    </div>
  );
}

function RoadmapDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85dvh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-extrabold text-[#13294B]">
            My Path · Office of the Provost Scope &amp; Phased Roadmap
          </DialogTitle>
          <DialogDescription className="text-sm text-[#1E3877]">
            My Path is a personalized navigation and connection layer above UIUC&apos;s existing systems — it connects resources rather than replacing them.
          </DialogDescription>
        </DialogHeader>

        {/* Slide 28: Would vs Would Not Be */}
        <div className="mt-2 grid gap-4 md:grid-cols-2">
          <div className="border border-[#AFC7DB] bg-[#AFC7DB]/15">
            <div className="bg-[#1E3877] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white">
              My Path Would
            </div>
            <ul className="space-y-2 p-4 text-sm text-[#13294B]">
              {[
                "Help students decide what to explore next",
                "Connect academic planning with careers and experiences",
                "Make existing UIUC resources easier to navigate",
                "Provide relevant people, opportunities, and next steps",
                "Preserve student agency and privacy",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1E3877]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border border-[#FF552E]/35 bg-[#FF552E]/5">
            <div className="bg-[#FF552E] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white">
              My Path Would Not Be
            </div>
            <ul className="space-y-2 p-4 text-sm text-[#13294B]">
              {[
                "Another degree audit",
                "A replacement for Handshake, Canvas, or advising",
                "A comprehensive job board or badge collection",
                "A fully automated AI advisor",
                "A static portfolio updated only before graduation",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF552E]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Slide 32: 3-Tier Phased Rollout */}
        <div className="mt-4 space-y-3">
          <p className="font-display text-xs font-bold uppercase tracking-wider text-[#13294B]">
            Phased Implementation Tiers
          </p>
          {[
            {
              num: "1",
              label: "Launch Priorities (Live in this pilot)",
              bg: "bg-[#FF552E]",
              items: ["Personalized Journey Navigator", "Illini Pathway Communities"],
            },
            {
              num: "2",
              label: "Near-Term Additions",
              bg: "bg-[#1E3877]",
              items: [
                "Persistent profile",
                "Saved pathways & opportunities",
                "Deadline & milestone alerts",
                "Advisor handoff",
                "Guided reflection prompts",
                "Experience & artifact collection",
                "Student-controlled ePortfolio",
                "Skills identification",
                "Resume & interview story builder",
                "Single sign-on to UIUC platforms",
              ],
            },
            {
              num: "3",
              label: "Long-Term Possibilities",
              bg: "bg-[#13294B]",
              items: [
                "Explainable AI recommendations",
                "Opportunity matching",
                "Competency dashboard",
                "Alternative transcript",
                "Digital credentials",
                "Alumni mentoring cohorts",
                "Student pathway stories",
                "Administrative analytics",
                "Verified participation data",
              ],
            },
          ].map((tier) => (
            <div key={tier.num} className="flex flex-col border border-[#D2D2D2] sm:flex-row">
              <div className={cn("flex items-center gap-2.5 px-4 py-3 text-white sm:w-52 sm:shrink-0", tier.bg)}>
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-xs font-extrabold text-[#13294B]">
                  {tier.num}
                </span>
                <span className="text-xs font-bold leading-snug">{tier.label}</span>
              </div>
              <div className="flex flex-wrap gap-1.5 bg-[#E8E9EB]/35 p-3">
                {tier.items.map((it) => (
                  <span key={it} className="rounded border border-[#D2D2D2] bg-white px-2.5 py-1 text-xs font-semibold text-[#13294B]">
                    {it}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
