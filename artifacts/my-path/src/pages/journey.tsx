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
import { Check, Clock, AlarmClockOff, RotateCcw, Trash2, Plus, CalendarClock, ListChecks, Bell, ChevronDown, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { PageHeader, SystemBadge, EmptyState, ErrorState, Stat } from "@/components/common";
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
      <PageHeader
        eyebrow="Personalized Journey Navigator"
        title={profile ? `What's next, ${profile.name.split(" ")[0]}?` : "What should I do next?"}
        sub="Three to five timely steps, each with the reason it matters and the UIUC system where you'll act on it."
        action={<Button onClick={() => setAddOpen(true)} data-testid="button-add-step"><Plus className="mr-1.5 h-4 w-4" />Add a step</Button>}
      />

      {summary.isLoading ? (
        <Skeleton className="h-28 w-full rounded-xl" />
      ) : summary.isError || !summary.data ? (
        <ErrorState onRetry={() => summary.refetch()} what="your journey summary" />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat label="Active steps" value={summary.data.totalActive} tone="orange" />
            <Stat label="Completed" value={summary.data.totalCompleted} tone="teal" />
            <Stat label="Upcoming deadlines" value={summary.data.upcomingDeadlinesCount} />
            <Stat label="Saved resources" value={summary.data.savedResourcesCount} />
          </div>
          <StageRail summary={summary.data.stages} current={summary.data.currentStage} selected={stage} onSelect={setStage} />
        </>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
        <section>
          <div className="mb-4 flex items-baseline justify-between">
            <div>
              <h2 className="text-xl font-bold text-secondary">{stage ? stageLabel(stage) : "Next steps"}</h2>
              <p className="text-sm text-muted-foreground">{stageMeta?.question ?? STAGES.find((s) => s.key === stage)?.question}</p>
            </div>
            {stageMeta && <div className="hidden gap-1.5 sm:flex">{stageMeta.connectedSystems.map((s) => <span key={s} className="text-xs text-muted-foreground">{s}</span>).reduce<React.ReactNode[]>((acc, el, i) => (i ? [...acc, <span key={`d${i}`} className="text-xs text-border">/</span>, el] : [el]), [])}</div>}
          </div>

          {steps.isLoading ? (
            <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-40 w-full rounded-xl" />)}</div>
          ) : steps.isError ? (
            <ErrorState onRetry={() => steps.refetch()} what="your next steps" />
          ) : active.length === 0 ? (
            <EmptyState icon={<ListChecks className="h-5 w-5" />} title={done.length ? "This stage is clear" : "No active steps here yet"}
              body={done.length ? "Every step in this stage is complete. Look ahead to the next stage or add something of your own." : "Add a custom step, or promote a club, course, or opportunity from a Pathway Community."}
              action={<Button variant="outline" onClick={() => setAddOpen(true)}>Add a step</Button>} />
          ) : (
            <ol className="space-y-3">{active.map((s, i) => <StepCard key={s.id} step={s} index={i + 1} />)}</ol>
          )}

          {snoozed.length > 0 && (
            <div className="mt-8">
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">Snoozed · {snoozed.length}</h3>
              <ol className="space-y-2">{snoozed.map((s) => <StepCard key={s.id} step={s} compact />)}</ol>
            </div>
          )}
          {done.length > 0 && (
            <div className="mt-8">
              <button onClick={() => setShowDone((v) => !v)} className="mb-3 flex items-center gap-1 text-sm font-semibold uppercase tracking-wider text-accent" data-testid="button-toggle-completed">
                Completed · {done.length}<ChevronDown className={cn("h-4 w-4 transition-transform", showDone && "rotate-180")} />
              </button>
              {showDone && <ol className="space-y-2">{done.map((s) => <StepCard key={s.id} step={s} compact />)}</ol>}
            </div>
          )}
        </section>

        <aside className="space-y-6">
          <AlertsPanel loading={summary.isLoading} alerts={summary.data?.earlyAlerts ?? []} />
          <div className="rounded-xl border border-border bg-card p-5">
            <p className="text-sm font-semibold text-secondary">Talking to your advisor soon?</p>
            <p className="mt-1 text-sm text-muted-foreground">Your handoff brief bundles stage, uncertainties, and progress.</p>
            <Link href="/connections" className="mt-3 inline-block text-sm font-semibold text-primary hover:underline" data-testid="link-handoff">Open advisor handoff</Link>
          </div>
        </aside>
      </div>

      <MajorCompare />
      <StepDialog open={addOpen} onOpenChange={setAddOpen} prefill={stage ? { stage } : undefined} />
    </div>
  );
}

function StageRail({ summary, current, selected, onSelect }: { summary: { stage: string; label: string; totalSteps: number; completedSteps: number; activeSteps: number }[]; current: string; selected: string | null; onSelect: (s: StageKey) => void }) {
  return (
    <div className="mt-6 overflow-x-auto">
      <div className="grid min-w-[640px] grid-cols-6 gap-2">
        {STAGES.map((st, i) => {
          const d = summary.find((s) => s.stage === st.key);
          const pct = d && d.totalSteps ? Math.round((d.completedSteps / d.totalSteps) * 100) : 0;
          const isSel = selected === st.key;
          const isCur = current === st.key;
          return (
            <button key={st.key} onClick={() => onSelect(st.key)} data-testid={`button-stage-${st.key}`}
              className={cn("group relative rounded-xl border p-3 text-left transition-all",
                isSel ? "border-secondary bg-secondary text-white shadow-md" : "border-border bg-card hover:border-secondary/40")}>
              <div className="flex items-center justify-between">
                <span className={cn("text-[11px] font-semibold tabular-nums", isSel ? "text-white/60" : "text-muted-foreground")}>0{i + 1}</span>
                {isCur && <span className="rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">Now</span>}
              </div>
              <p className="mt-1 font-semibold">{st.label}</p>
              <div className={cn("mt-2 h-1 overflow-hidden rounded-full", isSel ? "bg-white/20" : "bg-muted")}>
                <div className="h-full rounded-full bg-accent transition-all duration-700" style={{ width: `${pct}%` }} />
              </div>
              <p className={cn("mt-1.5 text-[11px]", isSel ? "text-white/70" : "text-muted-foreground")}>{d ? `${d.activeSteps} active · ${d.completedSteps}/${d.totalSteps} done` : "No steps"}</p>
            </button>
          );
        })}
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
    update.mutate({ id: step.id, data: { status } }, {
      onSuccess: () => {
        refresh();
        toast({ title: status === "completed" ? "Step complete" : status === "snoozed" ? "Snoozed for now" : "Back on your list", description: step.title });
      },
      onError: () => { setJustDone(false); toast({ title: "Update failed", variant: "destructive" }); },
    });
  };
  const isDone = step.status === "completed" || justDone;

  if (compact) {
    return (
      <li className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-3" data-testid={`row-step-${step.id}`}>
        <span className={cn("flex h-6 w-6 items-center justify-center rounded-full", step.status === "completed" ? "bg-accent text-white" : "bg-muted text-muted-foreground")}>
          {step.status === "completed" ? <Check className="h-3.5 w-3.5" /> : <AlarmClockOff className="h-3.5 w-3.5" />}
        </span>
        <span className={cn("flex-1 text-sm", step.status === "completed" ? "text-muted-foreground line-through" : "text-secondary")}>{step.title}</span>
        <Button size="sm" variant="ghost" onClick={() => setStatus("active")} disabled={update.isPending} data-testid={`button-reactivate-${step.id}`}><RotateCcw className="mr-1 h-3.5 w-3.5" />Reactivate</Button>
      </li>
    );
  }

  return (
    <li className={cn("rise rounded-xl border bg-card p-5 transition-all", isDone ? "border-accent/50 opacity-70" : "border-border hover:border-secondary/30 hover:shadow-sm")} style={{ animationDelay: `${(index ?? 0) * 60}ms` }} data-testid={`card-step-${step.id}`}>
      <div className="flex gap-4">
        <button onClick={() => setStatus("completed")} disabled={update.isPending || isDone} aria-label="Mark complete" data-testid={`button-complete-${step.id}`}
          className={cn("mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition-all",
            isDone ? "pop border-accent bg-accent text-white" : "border-input text-transparent hover:border-accent hover:text-accent")}>
          <Check className="h-4 w-4" strokeWidth={3} />
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold tabular-nums text-primary">Step {index}</span>
            <span className="text-xs text-muted-foreground capitalize">{step.category}</span>
            {step.relatedPathwaySlug && (
              <Link href={`/communities/${step.relatedPathwaySlug}`} className="text-xs font-medium text-secondary underline-offset-2 hover:underline">{PATHWAYS[step.relatedPathwaySlug] ?? step.relatedPathwaySlug}</Link>
            )}
          </div>
          <h3 className={cn("mt-1 text-[17px] font-semibold leading-snug text-secondary", isDone && "line-through")}>{step.title}</h3>
          <div className="mt-3 rounded-lg bg-muted/60 px-3 py-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-secondary/70">Why this, why now</p>
            <p className="mt-0.5 text-sm leading-relaxed text-secondary/90">{step.whyFits}</p>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{step.timingLabel}</span>
            {step.deadline && <span className="flex items-center gap-1 font-semibold text-primary"><CalendarClock className="h-3.5 w-3.5" />Due {formatDate(step.deadline)}</span>}
            {step.prerequisites && <span className="flex items-center gap-1"><Info className="h-3.5 w-3.5" />Needs: {step.prerequisites}</span>}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <SystemBadge system={step.connectedSystem} label={step.systemActionLabel} />
            <div className="flex gap-1">
              <Button size="sm" variant="ghost" onClick={() => setStatus("snoozed")} disabled={update.isPending} data-testid={`button-snooze-${step.id}`}><AlarmClockOff className="mr-1 h-3.5 w-3.5" />Snooze</Button>
              {step.category === "custom" && (
                <Button size="sm" variant="ghost" className="text-muted-foreground hover:text-destructive" onClick={() => setConfirm(true)} data-testid={`button-delete-${step.id}`}><Trash2 className="h-3.5 w-3.5" /></Button>
              )}
            </div>
          </div>
        </div>
      </div>
      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this step?</AlertDialogTitle>
            <AlertDialogDescription>"{step.title}" will be removed from your Journey. This can't be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction data-testid="button-confirm-delete" onClick={() => del.mutate({ id: step.id }, { onSuccess: () => { refresh(); toast({ title: "Step removed" }); } })}>Remove</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </li>
  );
}

function AlertsPanel({ alerts, loading }: { alerts: { id: string; title: string; source: string; timing: string; severity: string }[]; loading: boolean }) {
  const tone = (s: string) => (s === "action" ? "bg-primary" : s === "upcoming" ? "bg-amber-500" : "bg-secondary/40");
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="mb-3 flex items-center gap-2"><Bell className="h-4 w-4 text-primary" /><p className="text-sm font-semibold text-secondary">Early-alert signals</p></div>
      {loading ? <div className="space-y-2"><Skeleton className="h-12" /><Skeleton className="h-12" /></div> : alerts.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nothing flagged. You're on track across connected systems.</p>
      ) : (
        <ul className="space-y-3">
          {alerts.map((a) => (
            <li key={a.id} className="flex gap-3" data-testid={`alert-${a.id}`}>
              <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", tone(a.severity))} />
              <div>
                <p className="text-sm font-medium leading-snug text-secondary">{a.title}</p>
                <p className="text-xs text-muted-foreground">{a.source} · {a.timing}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function MajorCompare() {
  const { data, isLoading, isError, refetch } = useListMajorComparisons();
  const [a, setA] = useState<string>("");
  const [b, setB] = useState<string>("");
  useEffect(() => {
    if (data && data.length && !a) { setA(data[0].id); setB(data[1]?.id ?? data[0].id); }
  }, [data, a]);
  const ma = data?.find((m) => m.id === a);
  const mb = data?.find((m) => m.id === b);
  return (
    <section className="mt-14">
      <div className="mb-4">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Decide & Plan</p>
        <h2 className="mt-1 text-xl font-bold text-secondary">Compare two majors side by side</h2>
        <p className="text-sm text-muted-foreground">Overlap is calculated against your current Degree Audit.</p>
      </div>
      {isLoading ? <Skeleton className="h-72 w-full rounded-xl" /> : isError ? <ErrorState onRetry={() => refetch()} what="major comparisons" /> : !data?.length ? (
        <EmptyState icon={<ListChecks className="h-5 w-5" />} title="No majors to compare yet" body="Comparisons appear once your Degree Audit is connected." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {[{ v: a, set: setA, m: ma, k: "a" }, { v: b, set: setB, m: mb, k: "b" }].map((col) => (
            <div key={col.k} className="rounded-xl border border-border bg-card p-5">
              <Select value={col.v} onValueChange={col.set}>
                <SelectTrigger data-testid={`select-major-${col.k}`}><SelectValue placeholder="Choose a major" /></SelectTrigger>
                <SelectContent>{data.map((m) => <SelectItem key={m.id} value={m.id}>{m.majorName}</SelectItem>)}</SelectContent>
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
      <p className="text-xs text-muted-foreground">{m.college}</p>
      <div className="mt-3 flex items-end justify-between">
        <p className="text-3xl font-bold tabular-nums text-secondary">{m.completedOverlapCredits}<span className="text-base font-medium text-muted-foreground"> / {m.totalCredits} cr</span></p>
        <p className="text-sm font-semibold text-accent">{pct}% overlap</p>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-accent transition-all duration-700" style={{ width: `${pct}%` }} /></div>
      <dl className="mt-5 space-y-4 text-sm">
        <div><dt className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Remaining core</dt><dd className="mt-1 flex flex-wrap gap-1.5">{m.remainingCoreCourses.map((c) => <span key={c} className="rounded bg-muted px-2 py-0.5 font-mono text-xs text-secondary">{c}</span>)}</dd></div>
        <div><dt className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Key prerequisites</dt><dd className="mt-1 text-secondary">{m.keyPrerequisites.join(" · ")}</dd></div>
        <div><dt className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Typical outcomes</dt><dd className="mt-1 text-secondary">{m.typicalOutcomes.join(" · ")}</dd></div>
      </dl>
      <p className="mt-4 rounded-lg border-l-2 border-primary bg-primary/5 px-3 py-2 text-sm text-secondary">{m.degreeAuditFitNote}</p>
      <Link href={`/communities/${m.relatedPathwaySlug}`} className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">Meet people in {PATHWAYS[m.relatedPathwaySlug] ?? "this pathway"}</Link>
    </div>
  );
}
