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
} from "lucide-react";
import { Button } from "@/components/ui/button";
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

export default function JourneyPage() {
  const summary = useGetJourneySummary();
  const steps = useListJourneySteps();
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
        subtitle="Three to five timely next steps across your Illinois experience, linked directly to UIUC systems."
        action={
          <Button
            onClick={() => setAddOpen(true)}
            data-testid="button-add-step"
            className="h-10 rounded bg-[#E84A27] px-5 font-display text-sm font-bold text-white hover:bg-[#cf3f1e]"
          >
            <Plus className="mr-1.5 h-4 w-4" />
            Add a step
          </Button>
        }
      />

      <Breadcrumbs items={[{ label: "My Path", href: "/" }, { label: "Journey Navigator" }]} />

      {/* Official Illinois Blue Metric Tiles */}
      {summary.isLoading ? (
        <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 w-full rounded" />
          ))}
        </div>
      ) : summary.isError || !summary.data ? (
        <ErrorState onRetry={() => summary.refetch()} what="your journey summary" />
      ) : (
        <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-4">
          <Stat label="Active next steps" sublabel="Across all 6 stages" value={summary.data.totalActive} tone="illinois" />
          <Stat label="Milestones completed" sublabel="Verified progress" value={summary.data.totalCompleted} tone="illinois" />
          <Stat label="Upcoming deadlines" sublabel="Synced to academic calendar" value={summary.data.upcomingDeadlinesCount} tone="illinois" />
          <Stat label="Saved opportunities" sublabel="From Pathway Communities" value={summary.data.savedResourcesCount} tone="illinois" />
        </div>
      )}

      {/* Signature 3-Column Gies Layout: Left Stage Navigation | Center Next Steps | Right Context & Alerts */}
      <div className="grid gap-8 lg:grid-cols-[230px_1fr_290px]">
        {/* Left Gies-Style Section Menu */}
        <aside aria-label="Journey stages">
          <div className="border-t-2 border-[#13294B] bg-[#F3F4F6] px-4 py-3">
            <p className="font-display text-xs font-bold uppercase tracking-[0.08em] text-[#13294B]">
              Six-Stage Journey
            </p>
          </div>
          <nav className="divide-y divide-[#E2E8F0] border-b border-[#E2E8F0]">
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
                      ? "bg-[#F8FAFC] font-bold text-[#E84A27]"
                      : "font-semibold text-[#13294B] hover:bg-[#F8FAFC]",
                  )}
                >
                  <span className="flex items-center gap-2">
                    <span className={cn("text-xs", isSel ? "text-[#E84A27]" : "text-transparent")} aria-hidden>
                      ▸
                    </span>
                    <span>
                      {idx + 1}. {st.label}
                    </span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    {isCur && (
                      <span className="rounded bg-[#E84A27] px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                        Now
                      </span>
                    )}
                    {d && (
                      <span className="text-xs font-normal tabular-nums text-[#64748B]">
                        {d.activeSteps}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Secondary utility trigger: Major Comparison */}
          <div className="mt-5 border border-[#D4DBE3] bg-[#F8F9FA] p-4">
            <p className="font-display text-xs font-bold uppercase tracking-[0.08em] text-[#13294B]">
              Degree Audit Tool
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#475569]">
              Compare overlapping requirements across two Illinois majors.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowCompare((v) => !v)}
              data-testid="button-toggle-compare"
              className="mt-3 w-full justify-center rounded border-[#13294B] text-xs font-bold text-[#13294B] hover:bg-[#13294B] hover:text-white"
            >
              <Scale className="mr-1.5 h-3.5 w-3.5" />
              {showCompare ? "Hide comparison" : "Compare two majors"}
            </Button>
          </div>
        </aside>

        {/* Center Primary Content: 3–5 Timely Next Steps */}
        <section>
          <div className="mb-4 border-b border-[#E2E8F0] pb-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#13294B]">
                {stage ? `${stageLabel(stage)}: Next Steps` : "Next Steps"}
              </h2>
              {stageMeta && (
                <span className="text-xs font-medium text-[#64748B]">
                  {stageMeta.connectedSystems.join(" · ")}
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-[#475569]">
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

          {snoozed.length > 0 && (
            <div className="mt-7">
              <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#64748B]">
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
                className="mb-2.5 flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#0D9488]"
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

        {/* Right Sidebar: Early-Alert Signals & Advisor Handoff (Gies Right-Rail Form/Card Pattern) */}
        <aside className="space-y-5">
          <AlertsPanel loading={summary.isLoading} alerts={summary.data?.earlyAlerts ?? []} />

          <div className="border-t-4 border-[#13294B] bg-[#F3F4F6] p-5">
            <p className="font-display text-sm font-bold text-[#13294B]">
              Preparing for an advising check-in?
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
              Your handoff brief bundles your current stage, open uncertainties, and completed steps for{" "}
              <span className="font-semibold text-[#13294B]">{profile?.advisorName ?? "your advisor"}</span>.
            </p>
            <Link
              href="/connections"
              data-testid="link-handoff"
              className="mt-4 inline-flex w-full items-center justify-center rounded bg-[#E84A27] px-4 py-2.5 font-display text-xs font-bold text-white hover:bg-[#cf3f1e] transition-colors"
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
        className="flex items-center gap-3 rounded border border-[#D4DBE3] bg-[#F8F9FA] px-4 py-2.5"
        data-testid={`row-step-${step.id}`}
      >
        <span
          className={cn(
            "flex h-6 w-6 shrink-0 items-center justify-center rounded",
            step.status === "completed" ? "bg-[#0D9488] text-white" : "bg-[#E2E8F0] text-[#475569]",
          )}
        >
          {step.status === "completed" ? <Check className="h-3.5 w-3.5" /> : <AlarmClockOff className="h-3.5 w-3.5" />}
        </span>
        <span
          className={cn(
            "flex-1 text-sm",
            step.status === "completed" ? "text-[#64748B] line-through" : "font-medium text-[#13294B]",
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
        isDone ? "border-[#0D9488]/50 opacity-70" : "border-[#D4DBE3] hover:border-[#13294B]/45",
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
              ? "pop border-[#0D9488] bg-[#0D9488] text-white"
              : "border-[#94A3B8] text-transparent hover:border-[#0D9488] hover:text-[#0D9488]",
          )}
        >
          <Check className="h-3.5 w-3.5" strokeWidth={3} />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-display font-bold text-[#E84A27]">STEP {index}</span>
            <span className="text-[#94A3B8]">·</span>
            <span className="capitalize text-[#475569]">{step.category}</span>
            {step.relatedPathwaySlug && (
              <>
                <span className="text-[#94A3B8]">·</span>
                <Link
                  href={`/communities/${step.relatedPathwaySlug}`}
                  className="font-semibold text-[#1D58A7] underline-offset-2 hover:underline"
                >
                  {PATHWAYS[step.relatedPathwaySlug] ?? step.relatedPathwaySlug}
                </Link>
              </>
            )}
          </div>

          <h3 className={cn("font-display mt-1 text-base font-bold leading-snug text-[#13294B]", isDone && "line-through")}>
            {step.title}
          </h3>

          <p className="mt-2 border-l-2 border-[#E84A27] bg-[#F8F9FA] px-3 py-2 text-sm text-[#13294B]/90">
            {step.whyFits}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#475569]">
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-[#64748B]" />
              {step.timingLabel}
            </span>
            {step.deadline && (
              <span className="flex items-center gap-1 font-semibold text-[#E84A27]">
                <CalendarClock className="h-3.5 w-3.5" />
                Due {formatDate(step.deadline)}
              </span>
            )}
            {step.prerequisites && (
              <span className="flex items-center gap-1">
                <Info className="h-3.5 w-3.5 text-[#64748B]" />
                {step.prerequisites}
              </span>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#EDF0F3] pt-3">
            <SystemBadge system={step.connectedSystem} label={step.systemActionLabel} />
            <div className="flex gap-1">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setStatus("snoozed")}
                disabled={update.isPending}
                data-testid={`button-snooze-${step.id}`}
                className="text-xs text-[#475569] hover:text-[#13294B]"
              >
                <AlarmClockOff className="mr-1 h-3.5 w-3.5" />
                Snooze
              </Button>
              {step.category === "custom" && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-[#64748B] hover:text-destructive"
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
              "{step.title}" will be removed from your Journey. This can't be undone.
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
    s === "action" ? "bg-[#E84A27]" : s === "upcoming" ? "bg-[#D97706]" : "bg-[#1D58A7]";
  return (
    <div className="border border-[#D4DBE3] bg-white">
      <div className="flex items-center gap-2 border-b border-[#E2E8F0] bg-[#F3F4F6] px-4 py-3">
        <Bell className="h-4 w-4 text-[#E84A27]" />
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
          <p className="text-xs text-[#475569]">Nothing flagged across connected systems.</p>
        ) : (
          <ul className="divide-y divide-[#EDF0F3]">
            {alerts.map((a) => (
              <li key={a.id} className="flex gap-2.5 py-2.5 first:pt-0 last:pb-0" data-testid={`alert-${a.id}`}>
                <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", tone(a.severity))} />
                <div>
                  <p className="text-xs font-semibold leading-snug text-[#13294B]">{a.title}</p>
                  <p className="mt-0.5 text-[11px] text-[#64748B]">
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
        <p className="font-display text-xs font-bold uppercase tracking-[0.12em] text-[#E84A27]">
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
            <div key={col.k} className="rounded border border-[#D4DBE3] bg-[#F8F9FA] p-4">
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
      <p className="text-xs font-medium text-[#64748B]">{m.college}</p>
      <div className="mt-2 flex items-end justify-between">
        <p className="font-display text-2xl font-extrabold tabular-nums text-[#13294B]">
          {m.completedOverlapCredits}
          <span className="text-sm font-medium text-[#64748B]"> / {m.totalCredits} cr</span>
        </p>
        <p className="text-xs font-bold text-[#0D9488]">{pct}% overlap</p>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden bg-[#E2E8F0]">
        <div className="h-full bg-[#0D9488] transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
      <dl className="mt-4 space-y-3 text-xs">
        <div>
          <dt className="font-bold uppercase tracking-wider text-[#64748B]">Remaining core</dt>
          <dd className="mt-1 flex flex-wrap gap-1.5">
            {m.remainingCoreCourses.map((c) => (
              <span key={c} className="rounded border border-[#D4DBE3] bg-white px-2 py-0.5 font-mono text-[11px] text-[#13294B]">
                {c}
              </span>
            ))}
          </dd>
        </div>
        <div>
          <dt className="font-bold uppercase tracking-wider text-[#64748B]">Key prerequisites</dt>
          <dd className="mt-0.5 text-[#13294B]">{m.keyPrerequisites.join(" · ")}</dd>
        </div>
      </dl>
      <p className="mt-3 border-l-2 border-[#E84A27] bg-white px-3 py-2 text-xs text-[#13294B]">
        {m.degreeAuditFitNote}
      </p>
      <Link
        href={`/communities/${m.relatedPathwaySlug}`}
        className="mt-2.5 inline-block text-xs font-bold text-[#1D58A7] hover:underline"
      >
        Meet people in {PATHWAYS[m.relatedPathwaySlug] ?? "this pathway"} →
      </Link>
    </div>
  );
}
