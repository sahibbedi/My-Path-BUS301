import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import {
  useGetJourneySummary,
  useListJourneySteps,
  useUpdateJourneyStep,
  useDeleteJourneyStep,
  useListMajorComparisons,
  useGetStudentProfile,
  useListExperiences,
  useCreateAdvisorNote,
  getListJourneyStepsQueryKey,
  getGetJourneySummaryQueryKey,
  getGetAdvisorHandoffQueryKey,
  type JourneyStep,
  type MajorComparison,
} from "@workspace/api-client-react";
import {
  Check,
  Clock,
  AlarmClockOff,
  RotateCcw,
  Trash2,
  Plus,
  CalendarClock,
  ListChecks,
  Bell,
  ChevronDown,
  Info,
  Scale,
  PenLine,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Breadcrumbs, IllinoisHero, SystemBadge, EmptyState, ErrorState, Stat } from "@/components/common";
import { StepDialog } from "@/components/step-dialog";
import { STAGES, stageLabel, formatDate, PATHWAYS, type StageKey } from "@/lib/meta";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const FOUR_YEAR_ARC: {
  year: string;
  match: string;
  focus: string;
  pill: string;
  pillTone: "orange" | "navy";
  bg: string;
  text: string;
}[] = [
  {
    year: "Freshman",
    match: "freshman",
    focus: "Explores interests, clubs, and communities",
    pill: "Pathway Communities",
    pillTone: "orange",
    bg: "bg-[#AFC7DB]/45 border-[#AFC7DB]",
    text: "text-[#13294B]",
  },
  {
    year: "Sophomore",
    match: "sophomore",
    focus: "Compares majors and talks with students in them",
    pill: "Navigator + Communities",
    pillTone: "navy",
    bg: "bg-[#849BC1]/35 border-[#849BC1]",
    text: "text-[#13294B]",
  },
  {
    year: "Junior",
    match: "junior",
    focus: "Finds experiences and connects them to goals",
    pill: "Journey Navigator",
    pillTone: "navy",
    bg: "bg-[#4B6AA2] border-[#4B6AA2]",
    text: "text-white",
  },
  {
    year: "Senior",
    match: "senior",
    focus: "Reflects, communicates skills, connects with alumni",
    pill: "Communities + portfolio",
    pillTone: "orange",
    bg: "bg-[#13294B] border-[#13294B]",
    text: "text-white",
  },
];

export default function JourneyPage() {
  const summary = useGetJourneySummary();
  const steps = useListJourneySteps();
  const experiences = useListExperiences();
  const { data: profile } = useGetStudentProfile();
  const [stage, setStage] = useState<StageKey | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [showDone, setShowDone] = useState(false);
  const [showCompare, setShowCompare] = useState(false);

  useEffect(() => {
    if (!stage && summary.data) setStage(summary.data.currentStage);
  }, [summary.data, stage]);

  const all = useMemo(() => steps.data ?? [], [steps.data]);
  const inStage = all.filter((s) => s.stage === stage).sort((a, b) => a.priorityOrder - b.priorityOrder);
  const active = inStage.filter((s) => s.status === "active").slice(0, 5);
  const snoozed = inStage.filter((s) => s.status === "snoozed");
  const done = inStage.filter((s) => s.status === "completed");
  const stageMeta = summary.data?.stages.find((s) => s.stage === stage);

  return (
    <div>
      <IllinoisHero
        title={profile ? `Personalized Journey Navigator — ${profile.name.split(" ")[0]}` : "Personalized Journey Navigator"}
        subtitle="A campus-wide navigation and connection layer above UIUC's existing systems — clear next steps without replacing advising."
        action={
          <Button
            onClick={() => setAddOpen(true)}
            data-testid="button-add-step"
            className="h-10 rounded bg-[#FF552E] px-5 font-display text-sm font-bold text-white hover:bg-[#e04722]"
          >
            <Plus className="mr-1.5 h-4 w-4" />
            Add a step
          </Button>
        }
      />

      <Breadcrumbs items={[{ label: "My Path", href: "/welcome" }, { label: "Journey Navigator" }]} />

      {/* Official Illinois Blue Metric Tiles */}
      {summary.isLoading ? (
        <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 w-full rounded" />
          ))}
        </div>
      ) : summary.isError || !summary.data ? (
        <ErrorState onRetry={() => summary.refetch()} what="your journey summary" />
      ) : (
        <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          <Stat label="Active next steps" sublabel="Across all 6 stages" value={summary.data.totalActive} tone="illinois" />
          <Stat label="Milestones completed" sublabel="Verified progress" value={summary.data.totalCompleted} tone="illinois" />
          <Stat label="Upcoming deadlines" sublabel="Synced to academic calendar" value={summary.data.upcomingDeadlinesCount} tone="illinois" />
          <Stat label="Saved opportunities" sublabel="From Pathway Communities" value={summary.data.savedResourcesCount} tone="illinois" />
        </div>
      )}

      {/* Slide 29: Four-Year Continuity Strip showing Navigator + Communities together */}
      <FourYearStrip classYear={profile?.classYear ?? ""} />

      {/* 3-Column Institutional Layout: Left Stage Navigation | Center Next Steps | Right Context & Alerts */}
      <div className="mt-7 grid gap-8 lg:grid-cols-[230px_1fr_290px]">
        {/* Left Section Menu */}
        <aside aria-label="Journey stages">
          <div className="border-t-2 border-[#13294B] bg-[#E8E9EB] px-4 py-3">
            <p className="font-display text-xs font-bold uppercase tracking-[0.08em] text-[#13294B]">
              Six-Stage Journey
            </p>
          </div>
          <nav className="divide-y divide-[#DDDEDE] border-b border-[#DDDEDE]">
            {STAGES.map((st, idx) => {
              const d = summary.data?.stages.find((s) => s.stage === st.key);
              const isSel = stage === st.key;
              const isCur = summary.data?.currentStage === st.key;
              return (
                <button
                  key={st.key}
                  onClick={() => setStage(st.key)}
                  data-testid={`button-stage-${st.key}`}
                  className={cn(
                    "flex w-full items-center justify-between px-3 py-3 text-left text-sm transition-colors",
                    isSel
                      ? "bg-[#E8E9EB]/50 font-bold text-[#FF552E]"
                      : "font-semibold text-[#13294B] hover:bg-[#E8E9EB]/35",
                  )}
                >
                  <span className="flex items-center gap-2">
                    <span className={cn("text-xs", isSel ? "text-[#FF552E]" : "text-transparent")} aria-hidden>
                      ▸
                    </span>
                    <span>
                      {idx + 1}. {st.label}
                    </span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    {isCur && (
                      <span className="rounded bg-[#FF552E] px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                        Now
                      </span>
                    )}
                    {d && (
                      <span className="text-xs font-normal tabular-nums text-[#4B6AA2]">
                        {d.activeSteps}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Secondary utility trigger: Major Comparison */}
          <div className="mt-5 border border-[#D2D2D2] bg-[#E8E9EB]/35 p-4">
            <p className="font-display text-xs font-bold uppercase tracking-[0.08em] text-[#13294B]">
              Major Comparison
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#4B6AA2]">
              Compare overlapping requirements across two Illinois majors using Degree Audit data.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowCompare((v) => !v)}
              data-testid="button-toggle-compare"
              className="mt-3 w-full justify-center rounded border-[#13294B] bg-white text-xs font-bold text-[#13294B] hover:bg-[#13294B] hover:text-white"
            >
              <Scale className="mr-1.5 h-3.5 w-3.5" />
              {showCompare ? "Hide comparison" : "Compare two majors"}
            </Button>
          </div>
        </aside>

        {/* Center Primary Content: 3–5 Timely Next Steps */}
        <section>
          <div className="mb-4 border-b border-[#DDDEDE] pb-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#13294B]">
                {stage ? `${stageLabel(stage)}: Next Steps` : "Next Steps"}
              </h2>
              {stageMeta && (
                <span className="text-xs font-semibold text-[#4B6AA2]">
                  {stageMeta.connectedSystems.join(" · ")}
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-[#4B6AA2]">
              {stageMeta?.question ?? STAGES.find((s) => s.key === stage)?.question}
            </p>
          </div>

          {steps.isLoading ? (
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-36 w-full rounded" />
              ))}
            </div>
          ) : steps.isError ? (
            <ErrorState onRetry={() => steps.refetch()} what="your next steps" />
          ) : active.length === 0 ? (
            <EmptyState
              icon={<ListChecks className="h-5 w-5" />}
              title={done.length ? "Stage complete" : "No active steps here"}
              body={
                done.length
                  ? "Every step in this stage is done. Move to the next stage or add a custom step."
                  : "Add a custom step or promote an opportunity from Pathway Communities."
              }
              action={
                <Button variant="outline" onClick={() => setAddOpen(true)}>
                  Add a step
                </Button>
              }
            />
          ) : (
            <ol className="space-y-4">
              {active.map((s, i) => (
                <StepCard key={s.id} step={s} index={i + 1} />
              ))}
            </ol>
          )}

          {/* Tier 2 Guided Reflection Prompt when viewing Reflect or Communicate */}
          {(stage === "reflect" || stage === "communicate") && <GuidedReflectionPrompt stage={stage} />}

          {snoozed.length > 0 && (
            <div className="mt-7">
              <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#4B6AA2]">
                Snoozed ({snoozed.length})
              </h3>
              <ol className="space-y-2">
                {snoozed.map((s) => (
                  <StepCard key={s.id} step={s} compact />
                ))}
              </ol>
            </div>
          )}

          {done.length > 0 && (
            <div className="mt-7">
              <button
                onClick={() => setShowDone((v) => !v)}
                className="mb-2.5 flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#1E3877]"
                data-testid="button-toggle-completed"
              >
                Completed ({done.length})
                <ChevronDown className={cn("h-4 w-4 transition-transform", showDone && "rotate-180")} />
              </button>
              {showDone && (
                <ol className="space-y-2">
                  {done.map((s) => (
                    <StepCard key={s.id} step={s} compact />
                  ))}
                </ol>
              )}
            </div>
          )}

          {showCompare && <MajorCompare />}
        </section>

        {/* Right Sidebar: Early-Alert Signals & Advisor Handoff */}
        <aside className="space-y-5">
          <AlertsPanel loading={summary.isLoading} alerts={summary.data?.earlyAlerts ?? []} />

          <div className="border-t-4 border-[#FF552E] bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="font-display text-sm font-bold text-[#13294B]">Experience portfolio</p>
              <span className="rounded bg-[#E8E9EB] px-2 py-0.5 text-xs font-bold tabular-nums text-[#13294B]">
                {experiences.data?.length ?? 0}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#13294B]/80">
              Keep campus experiences, skills, dates, and reflections together. You decide what belongs in your shareable story.
            </p>
            <Link
              href="/profile#experiences"
              data-testid="link-experience-portfolio"
              className="mt-4 inline-flex w-full items-center justify-center rounded border border-[#13294B] px-4 py-2.5 font-display text-xs font-bold text-[#13294B] transition-colors hover:bg-[#13294B] hover:text-white"
            >
              {experiences.data?.length ? "View your experiences" : "Start your experience record"}
            </Link>
          </div>

          <div className="border-t-4 border-[#13294B] bg-[#E8E9EB]/55 p-5">
            <p className="font-display text-sm font-bold text-[#13294B]">
              Preparing for an advising check-in?
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#13294B]/80">
              Your handoff brief bundles your current stage, open uncertainties, and completed steps for{" "}
              <span className="font-bold text-[#13294B]">{profile?.advisorName ?? "your advisor"}</span>.
            </p>
            <Link
              href="/connections"
              data-testid="link-handoff"
              className="mt-4 inline-flex w-full items-center justify-center rounded bg-[#FF552E] px-4 py-2.5 font-display text-xs font-bold text-white hover:bg-[#e04722] transition-colors"
            >
              Open Advisor Handoff
            </Link>
          </div>
        </aside>
      </div>

      <StepDialog open={addOpen} onOpenChange={setAddOpen} prefill={stage ? { stage } : undefined} />
    </div>
  );
}

function FourYearStrip({ classYear }: { classYear: string }) {
  const lower = classYear.toLowerCase();
  return (
    <section aria-label="Four-year Illinois continuity" className="border border-[#D2D2D2] bg-white p-4">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-display text-xs font-bold uppercase tracking-[0.1em] text-[#13294B]">
          Four-Year Continuity · How Navigator &amp; Communities Work Together
        </p>
        <span className="text-xs text-[#4B6AA2]">A simple view of how support can grow over four years</span>
      </div>
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {FOUR_YEAR_ARC.map((item) => {
          const isCurrent = lower.includes(item.match);
          return (
            <div
              key={item.year}
              className={cn(
                "flex min-h-28 flex-col justify-between border p-3 text-left",
                item.bg,
                item.text,
                isCurrent && "ring-2 ring-[#FF552E] ring-offset-1",
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-extrabold">{item.year}</span>
                  {isCurrent && (
                    <span className="rounded bg-[#FF552E] px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                      You
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs leading-snug opacity-90">{item.focus}</p>
              </div>
              <span
                className={cn(
                  "mt-3 inline-block w-fit rounded px-2 py-0.5 text-[11px] font-bold text-white",
                  item.pillTone === "orange" ? "bg-[#FF552E]" : "bg-[#13294B]",
                )}
              >
                {item.pill}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function GuidedReflectionPrompt({ stage }: { stage: StageKey }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const create = useCreateAdvisorNote();
  const [text, setText] = useState("");
  const prompt =
    stage === "reflect"
      ? "What did a recent course, club, or conversation teach you about what you want to keep exploring?"
      : "Which project or campus experience best demonstrates your strengths to an employer or grad program?";

  const saveReflection = () => {
    if (!text.trim()) return;
    create.mutate(
      {
        data: {
          topic: stage === "reflect" ? "Guided reflection note" : "Skills & story draft",
          details: text.trim(),
          linkedStage: stage,
        },
      },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getGetAdvisorHandoffQueryKey() });
          setText("");
          toast({ title: "Saved to your advising & reflection log" });
        },
        onError: () => toast({ title: "Could not save reflection", variant: "destructive" }),
      },
    );
  };

  return (
    <div className="mt-6 border border-[#AFC7DB] bg-[#AFC7DB]/15 p-4">
      <div className="flex items-center gap-2">
        <PenLine className="h-4 w-4 text-[#1E3877]" />
        <p className="font-display text-xs font-bold uppercase tracking-wider text-[#13294B]">
          Guided Reflection Prompt
        </p>
      </div>
      <p className="mt-1 text-sm font-semibold text-[#13294B]">{prompt}</p>
      <Textarea
        rows={2}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Jot a short takeaway — saved to your Advisor Handoff log so you can revisit it anytime."
        className="mt-2.5 bg-white text-sm"
        data-testid="input-guided-reflection"
      />
      <div className="mt-2.5 flex justify-end">
        <Button
          size="sm"
          onClick={saveReflection}
          disabled={!text.trim() || create.isPending}
          data-testid="button-save-reflection"
          className="bg-[#1E3877] text-white hover:bg-[#13294B]"
        >
          {create.isPending ? "Saving..." : "Save to Reflection Log"}
        </Button>
      </div>
    </div>
  );
}

function useStepMutations() {
  const qc = useQueryClient();
  const update = useUpdateJourneyStep();
  const del = useDeleteJourneyStep();
  const refresh = () => {
    qc.invalidateQueries({ queryKey: getListJourneyStepsQueryKey() });
    qc.invalidateQueries({ queryKey: getGetJourneySummaryQueryKey() });
    qc.invalidateQueries({ queryKey: getGetAdvisorHandoffQueryKey() });
  };
  return { update, del, refresh };
}

function StepCard({ step, index, compact }: { step: JourneyStep; index?: number; compact?: boolean }) {
  const { update, del, refresh } = useStepMutations();
  const { toast } = useToast();
  const [confirm, setConfirm] = useState(false);
  const [justDone, setJustDone] = useState(false);

  const setStatus = (status: "active" | "completed" | "snoozed") => {
    if (status === "completed") setJustDone(true);
    update.mutate(
      { id: step.id, data: { status } },
      {
        onSuccess: () => {
          refresh();
          toast({
            title:
              status === "completed"
                ? "Step complete"
                : status === "snoozed"
                  ? "Snoozed for now"
                  : "Back on your list",
            description: step.title,
          });
        },
        onError: () => {
          setJustDone(false);
          toast({ title: "Update failed", variant: "destructive" });
        },
      },
    );
  };

  const isDone = step.status === "completed" || justDone;

  if (compact) {
    return (
      <li
        className="flex items-center gap-3 rounded border border-[#D2D2D2] bg-[#E8E9EB]/35 px-4 py-2.5"
        data-testid={`row-step-${step.id}`}
      >
        <span
          className={cn(
            "flex h-6 w-6 shrink-0 items-center justify-center rounded",
            step.status === "completed" ? "bg-[#1E3877] text-white" : "bg-[#DDDEDE] text-[#4B6AA2]",
          )}
        >
          {step.status === "completed" ? <Check className="h-3.5 w-3.5" /> : <AlarmClockOff className="h-3.5 w-3.5" />}
        </span>
        <span
          className={cn(
            "flex-1 text-sm",
            step.status === "completed" ? "text-[#4B6AA2] line-through" : "font-semibold text-[#13294B]",
          )}
        >
          {step.title}
        </span>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setStatus("active")}
          disabled={update.isPending}
          data-testid={`button-reactivate-${step.id}`}
        >
          <RotateCcw className="mr-1 h-3.5 w-3.5" />
          Reactivate
        </Button>
      </li>
    );
  }

  return (
    <li
      className={cn(
        "rise rounded border bg-white p-5 transition-all",
        isDone ? "border-[#1E3877]/50 opacity-70" : "border-[#D2D2D2] hover:border-[#13294B]/55",
      )}
      style={{ animationDelay: `${(index ?? 0) * 50}ms` }}
      data-testid={`card-step-${step.id}`}
    >
      <div className="flex gap-3.5">
        <button
          onClick={() => setStatus("completed")}
          disabled={update.isPending || isDone}
          aria-label="Mark complete"
          data-testid={`button-complete-${step.id}`}
          className={cn(
            "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded border-2 transition-all",
            isDone
              ? "pop border-[#1E3877] bg-[#1E3877] text-white"
              : "border-[#849BC1] text-transparent hover:border-[#1E3877] hover:text-[#1E3877]",
          )}
        >
          <Check className="h-3.5 w-3.5" strokeWidth={3} />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-display font-extrabold text-[#FF552E]">STEP {index}</span>
            <span className="text-[#849BC1]">·</span>
            <span className="capitalize text-[#4B6AA2]">{step.category}</span>
            {step.relatedPathwaySlug && (
              <>
                <span className="text-[#849BC1]">·</span>
                <Link
                  href={`/communities/${step.relatedPathwaySlug}`}
                  className="font-bold text-[#1E3877] underline-offset-2 hover:underline"
                >
                  {PATHWAYS[step.relatedPathwaySlug] ?? step.relatedPathwaySlug}
                </Link>
              </>
            )}
          </div>

          <h3 className={cn("font-display mt-1 text-base font-extrabold leading-snug text-[#13294B]", isDone && "line-through")}>
            {step.title}
          </h3>

          <p className="mt-2 border-l-2 border-[#FF552E] bg-[#E8E9EB]/45 px-3 py-2 text-sm text-[#13294B]">
            {step.whyFits}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#4B6AA2]">
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {step.timingLabel}
            </span>
            {step.deadline && (
              <span className="flex items-center gap-1 font-bold text-[#FF552E]">
                <CalendarClock className="h-3.5 w-3.5" />
                Due {formatDate(step.deadline)}
              </span>
            )}
            {step.prerequisites && (
              <span className="flex items-center gap-1">
                <Info className="h-3.5 w-3.5" />
                {step.prerequisites}
              </span>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E8E9EB] pt-3">
            <SystemBadge system={step.connectedSystem} label={step.systemActionLabel} />
            <div className="flex gap-1">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setStatus("snoozed")}
                disabled={update.isPending}
                data-testid={`button-snooze-${step.id}`}
                className="text-xs text-[#4B6AA2] hover:text-[#13294B]"
              >
                <AlarmClockOff className="mr-1 h-3.5 w-3.5" />
                Snooze
              </Button>
              {step.category === "custom" && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-[#4B6AA2] hover:text-destructive"
                  onClick={() => setConfirm(true)}
                  data-testid={`button-delete-${step.id}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this step?</AlertDialogTitle>
            <AlertDialogDescription>
              &ldquo;{step.title}&rdquo; will be removed from your Journey. This can&apos;t be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction
              data-testid="button-confirm-delete"
              onClick={() =>
                del.mutate(
                  { id: step.id },
                  {
                    onSuccess: () => {
                      refresh();
                      toast({ title: "Step removed" });
                    },
                  },
                )
              }
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </li>
  );
}

function AlertsPanel({
  alerts,
  loading,
}: {
  alerts: { id: string; title: string; source: string; timing: string; severity: string }[];
  loading: boolean;
}) {
  const tone = (s: string) =>
    s === "action" ? "bg-[#FF552E]" : s === "upcoming" ? "bg-[#4B6AA2]" : "bg-[#1E3877]";
  return (
    <div className="border border-[#D2D2D2] bg-white">
      <div className="flex items-center gap-2 border-b border-[#DDDEDE] bg-[#E8E9EB] px-4 py-3">
        <Bell className="h-4 w-4 text-[#FF552E]" />
        <p className="font-display text-xs font-bold uppercase tracking-[0.08em] text-[#13294B]">
          Early-Alert Signals
        </p>
      </div>
      <div className="p-4">
        {loading ? (
          <div className="space-y-2">
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
          </div>
        ) : alerts.length === 0 ? (
          <p className="text-xs text-[#4B6AA2]">Nothing flagged across connected systems.</p>
        ) : (
          <ul className="divide-y divide-[#E8E9EB]">
            {alerts.map((a) => (
              <li key={a.id} className="flex gap-2.5 py-2.5 first:pt-0 last:pb-0" data-testid={`alert-${a.id}`}>
                <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", tone(a.severity))} />
                <div>
                  <p className="text-xs font-bold leading-snug text-[#13294B]">{a.title}</p>
                  <p className="mt-0.5 text-[11px] text-[#4B6AA2]">
                    {a.source} · {a.timing}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function MajorCompare() {
  const { data, isLoading, isError, refetch } = useListMajorComparisons();
  const [a, setA] = useState<string>("");
  const [b, setB] = useState<string>("");
  useEffect(() => {
    if (data && data.length && !a) {
      setA(data[0].id);
      setB(data[1]?.id ?? data[0].id);
    }
  }, [data, a]);
  const ma = data?.find((m) => m.id === a);
  const mb = data?.find((m) => m.id === b);
  return (
    <section className="mt-10 border-t-2 border-[#13294B] pt-6">
      <div className="mb-4">
        <p className="font-display text-xs font-bold uppercase tracking-[0.12em] text-[#FF552E]">
          Degree Audit Comparison
        </p>
        <h2 className="font-display mt-1 text-xl font-extrabold text-[#13294B]">
          Compare two majors side by side
        </h2>
      </div>
      {isLoading ? (
        <Skeleton className="h-64 w-full rounded" />
      ) : isError ? (
        <ErrorState onRetry={() => refetch()} what="major comparisons" />
      ) : !data?.length ? (
        <EmptyState
          icon={<ListChecks className="h-5 w-5" />}
          title="No majors to compare yet"
          body="Comparisons appear once your Degree Audit is connected."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {[
            { v: a, set: setA, m: ma, k: "a" },
            { v: b, set: setB, m: mb, k: "b" },
          ].map((col) => (
            <div key={col.k} className="rounded border border-[#D2D2D2] bg-[#E8E9EB]/35 p-4">
              <Select value={col.v} onValueChange={col.set}>
                <SelectTrigger data-testid={`select-major-${col.k}`} className="bg-white">
                  <SelectValue placeholder="Choose a major" />
                </SelectTrigger>
                <SelectContent>
                  {data.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.majorName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {col.m && <MajorColumn m={col.m} />}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function MajorColumn({ m }: { m: MajorComparison }) {
  const pct = Math.round((m.completedOverlapCredits / m.totalCredits) * 100);
  return (
    <div className="mt-4" data-testid={`major-${m.id}`}>
      <p className="text-xs font-semibold text-[#4B6AA2]">{m.college}</p>
      <div className="mt-2 flex items-end justify-between">
        <p className="font-display text-2xl font-extrabold tabular-nums text-[#13294B]">
          {m.completedOverlapCredits}
          <span className="text-sm font-semibold text-[#4B6AA2]"> / {m.totalCredits} cr</span>
        </p>
        <p className="text-xs font-bold text-[#1E3877]">{pct}% overlap</p>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden bg-[#DDDEDE]">
        <div className="h-full bg-[#1E3877] transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
      <dl className="mt-4 space-y-3 text-xs">
        <div>
          <dt className="font-bold uppercase tracking-wider text-[#4B6AA2]">Remaining core</dt>
          <dd className="mt-1 flex flex-wrap gap-1.5">
            {m.remainingCoreCourses.map((c) => (
              <span key={c} className="rounded border border-[#D2D2D2] bg-white px-2 py-0.5 font-mono text-[11px] text-[#13294B]">
                {c}
              </span>
            ))}
          </dd>
        </div>
        <div>
          <dt className="font-bold uppercase tracking-wider text-[#4B6AA2]">Key prerequisites</dt>
          <dd className="mt-0.5 text-[#13294B]">{m.keyPrerequisites.join(" · ")}</dd>
        </div>
      </dl>
      <p className="mt-3 border-l-2 border-[#FF552E] bg-white px-3 py-2 text-xs text-[#13294B]">
        {m.degreeAuditFitNote}
      </p>
      <Link
        href={`/communities/${m.relatedPathwaySlug}`}
        className="mt-2.5 inline-block text-xs font-bold text-[#1E3877] hover:underline"
      >
        Meet people in {PATHWAYS[m.relatedPathwaySlug] ?? "this pathway"} →
      </Link>
    </div>
  );
}
