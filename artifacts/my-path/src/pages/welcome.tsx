import { ArrowRight, Compass, ShieldCheck, Users } from "lucide-react";
import { Link } from "wouter";
import { BlockI } from "@/components/app-shell";

const HOW_IT_WORKS = [
  {
    number: "1",
    title: "Start with a question",
    description: "Choosing a major? Looking for experience? Not sure yet? Start wherever you are.",
    icon: Compass,
  },
  {
    number: "2",
    title: "See a useful next step",
    description: "My Path connects your goals to helpful steps and the UIUC tools that already exist.",
    icon: ArrowRight,
  },
  {
    number: "3",
    title: "Find people who can help",
    description: "Meet verified students, alumni, and advisors who know the paths you are exploring.",
    icon: Users,
  },
];

export default function WelcomePage() {
  return (
    <div className="mx-auto max-w-5xl">
      <section className="relative overflow-hidden border border-[#D2D2D2] bg-[#13294B]">
        <div className="absolute -right-10 -top-10 h-56 w-56 rounded-full border-[30px] border-[#1E3877]/70 sm:-right-4 sm:top-2 sm:h-72 sm:w-72" />
        <div className="relative grid gap-8 px-5 py-9 sm:px-10 sm:py-12 md:grid-cols-[1fr_auto] md:items-center md:gap-12">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[#AFC7DB]">
              <BlockI className="h-4 w-auto" />
              Office of the Provost
            </div>
            <h1 className="font-display max-w-3xl text-3xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl">
              You don’t need your whole plan.
              <span className="mt-1 block text-[#FF8A6B]">Just a good next step.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">
              College is full of choices. My Path helps you see what to try next, why it could help, and who you can ask.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/journey"
                data-testid="button-start-my-path"
                className="inline-flex min-h-12 items-center justify-center gap-2 bg-[#FF552E] px-6 font-display text-base font-extrabold text-white transition-colors hover:bg-[#e04722]"
              >
                Show me my next step
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="/communities"
                data-testid="link-explore-communities-welcome"
                className="inline-flex min-h-12 items-center justify-center border border-white/50 bg-white/5 px-5 font-display text-sm font-bold text-white transition-colors hover:bg-white/15"
              >
                Meet the Illini communities
              </Link>
            </div>
            <p className="mt-3 text-xs text-white/65">You can change direction any time. This is your path.</p>
          </div>
          <div className="hidden h-44 w-44 items-center justify-center border border-white/20 bg-white/5 p-6 md:flex">
            <BlockI className="h-32 w-auto drop-shadow-lg" />
          </div>
        </div>
        <div className="h-1.5 bg-[#FF552E]" />
      </section>

      <section className="py-9 sm:py-11">
        <div className="mb-5 max-w-2xl">
          <p className="font-display text-xs font-extrabold uppercase tracking-[0.14em] text-[#FF552E]">
            Simple by design
          </p>
          <h2 className="font-display mt-1 text-2xl font-extrabold tracking-tight text-[#13294B] sm:text-3xl">
            Here’s all you have to do.
          </h2>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {HOW_IT_WORKS.map(({ number, title, description, icon: Icon }) => (
            <article key={number} className="border border-[#D2D2D2] bg-white p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center bg-[#1E3877] text-sm font-extrabold text-white">
                  {number}
                </span>
                <Icon className="h-5 w-5 text-[#FF552E]" />
              </div>
              <h3 className="font-display mt-4 text-lg font-extrabold text-[#13294B]">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-[#4B6AA2]">{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="grid gap-4 border-y border-[#D2D2D2] bg-[#E8E9EB]/45 py-7 sm:grid-cols-[1fr_auto] sm:items-center sm:px-6">
        <div className="flex items-start gap-3 px-4 sm:px-0">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#1E3877]" />
          <div>
            <h2 className="font-display font-extrabold text-[#13294B]">You stay in control.</h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#4B6AA2]">
              My Path brings existing UIUC resources together. It does not replace your advisor, Degree Audit, Canvas, or Handshake. You choose what to share and what to do next.
            </p>
          </div>
        </div>
        <Link
          href="/journey"
          data-testid="link-go-to-journey"
          className="mx-4 inline-flex items-center gap-1.5 font-display text-sm font-extrabold text-[#1E3877] hover:text-[#FF552E] sm:mx-0"
        >
          Go to my Journey Navigator <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    </div>
  );
}
