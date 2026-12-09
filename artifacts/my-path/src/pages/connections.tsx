import { useState } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListConnections,
  useUpdateConnection,
  useGetAdvisorHandoff,
  useCreateAdvisorNote,
  getListConnectionsQueryKey,
  getGetAdvisorHandoffQueryKey,
  type ConnectionRequest,
  type ConnectionRequestStatus,
} from "@workspace/api-client-react";
import { Star, MessagesSquare, Lock, Mail, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader, EmptyState, ErrorState, Stat } from "@/components/common";
import { REQUEST_TYPES, STAGES, stageLabel, formatDate, PATHWAYS } from "@/lib/meta";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const STATUSES: ConnectionRequestStatus[] = ["sent", "replied", "scheduled"];

export default function ConnectionsPage() {
  const conns = useListConnections();
  return (
    <div>
      <PageHeader eyebrow="Connections & Advisor Handoff" title="Your conversations, in one place"
        sub="Track every request you've sent, note what helped, and walk into advising with a brief that's already written." />
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <section>
          <h2 className="mb-4 text-xl font-bold text-secondary">Connection requests</h2>
          {conns.isLoading ? <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-36 rounded-xl" />)}</div>
            : conns.isError ? <ErrorState onRetry={() => conns.refetch()} what="your connections" />
            : !conns.data?.length ? (
              <EmptyState icon={<MessagesSquare className="h-5 w-5" />} title="No requests yet" body="Ask a verified peer, alumnus, or advisor a specific question. Most reply within a few days."
                action={<Link href="/communities" className="inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-white">Browse communities</Link>} />
            ) : <div className="space-y-3">{conns.data.map((c) => <ConnectionCard key={c.id} c={c} />)}</div>}
        </section>
        <Handoff />
      </div>
    </div>
  );
}

function ConnectionCard({ c }: { c: ConnectionRequest }) {
  const qc = useQueryClient();
  const upd = useUpdateConnection();
  const [hover, setHover] = useState<number | null>(null);
  const patch = (data: { status?: ConnectionRequestStatus; helpfulRating?: number }) =>
    upd.mutate({ id: c.id, data }, { onSuccess: () => { qc.invalidateQueries({ queryKey: getListConnectionsQueryKey() }); qc.invalidateQueries({ queryKey: getGetAdvisorHandoffQueryKey() }); } });
  const statusTone = c.status === "scheduled" ? "bg-accent/10 text-accent" : c.status === "replied" ? "bg-secondary/10 text-secondary" : "bg-primary/10 text-primary";
  return (
    <div className="rounded-xl border border-border bg-card p-5" data-testid={`card-connection-${c.id}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-primary">{REQUEST_TYPES[c.requestType]} · {PATHWAYS[c.pathwaySlug] ?? c.pathwaySlug}</p>
          <p className="mt-1 font-semibold text-secondary">{c.memberName}</p>
          <p className="text-xs text-muted-foreground">{c.memberRole} · {c.memberHeadline}</p>
        </div>
        <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize", statusTone)}>{c.status}</span>
      </div>
      <p className="mt-3 text-sm font-medium text-secondary">{c.topic}</p>
      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{c.message}</p>
      <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-muted-foreground">
        <span>Sent {formatDate(c.createdAt)}</span>
        {c.shareProfileSummary && <span className="flex items-center gap-1"><Lock className="h-3 w-3" />Profile summary shared</span>}
        {c.requestAdvisorCc && <span className="flex items-center gap-1"><Mail className="h-3 w-3" />Advisor CC'd</span>}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <div className="flex rounded-lg bg-muted p-0.5">
          {STATUSES.map((s) => (
            <button key={s} disabled={upd.isPending} onClick={() => patch({ status: s })} data-testid={`button-status-${c.id}-${s}`}
              className={cn("rounded-md px-3 py-1 text-xs font-medium capitalize transition-all", c.status === s ? "bg-card text-secondary shadow-sm" : "text-muted-foreground hover:text-secondary")}>{s}</button>
          ))}
        </div>
        <div className="flex items-center gap-2" onMouseLeave={() => setHover(null)}>
          <span className="text-xs text-muted-foreground">Helpful?</span>
          {[1, 2, 3, 4, 5].map((n) => {
            const on = (hover ?? c.helpfulRating ?? 0) >= n;
            return (
              <button key={n} onMouseEnter={() => setHover(n)} onClick={() => patch({ helpfulRating: n })} aria-label={`Rate ${n}`} data-testid={`button-rate-${c.id}-${n}`}>
                <Star className={cn("h-4 w-4 transition-colors", on ? "fill-primary text-primary" : "text-border")} />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Handoff() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data, isLoading, isError, refetch } = useGetAdvisorHandoff();
  const create = useCreateAdvisorNote();
  const [topic, setTopic] = useState("");
  const [details, setDetails] = useState("");
  const [stage, setStage] = useState("");
  const submit = () => {
    if (!topic.trim() || !details.trim()) return;
    create.mutate({ data: { topic, details, linkedStage: stage || data?.profile.currentStage || "discover" } }, {
      onSuccess: () => { qc.invalidateQueries({ queryKey: getGetAdvisorHandoffQueryKey() }); setTopic(""); setDetails(""); toast({ title: "Added to your advising agenda" }); },
      onError: () => toast({ title: "Could not save", variant: "destructive" }),
    });
  };
  if (isLoading) return <Skeleton className="h-[540px] rounded-xl" />;
  if (isError || !data) return <ErrorState onRetry={() => refetch()} what="the advisor brief" />;
  const p = data.profile;
  return (
    <aside className="space-y-4">
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="bg-secondary px-5 py-4 text-white">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">Advisor handoff brief</p>
          <p className="mt-1 font-semibold">For {p.advisorName}</p>
          <p className="text-xs text-white/70">{p.advisorCollege} · {p.advisorEmail}</p>
        </div>
        <div className="space-y-4 p-5">
          {!p.privacyShareProgressWithAdvisor && <p className="rounded-lg bg-primary/5 px-3 py-2 text-xs text-secondary">Progress sharing is off. Your advisor sees only the topics you submit. <Link href="/profile" className="font-semibold text-primary">Change</Link></p>}
          <div className="text-sm"><span className="text-muted-foreground">Current stage </span><span className="font-semibold text-secondary">{stageLabel(p.currentStage)}</span><span className="text-muted-foreground"> · {p.major}, {p.classYear}</span></div>
          <div className="grid grid-cols-3 gap-2">
            <Stat label="Active" value={data.activeStepCount} tone="orange" />
            <Stat label="Done" value={data.completedStepCount} tone="teal" />
            <Stat label="Contacts" value={data.recentConnectionsCount} />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Uncertainties</p>
            <ul className="mt-1.5 space-y-1 text-sm text-secondary">{p.uncertainties.length ? p.uncertainties.map((u) => <li key={u} className="flex gap-2"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-primary" />{u}</li>) : <li className="text-muted-foreground">None listed.</li>}</ul>
          </div>
          {data.earlyAlerts.length > 0 && (
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Early alerts</p>
              <ul className="mt-1.5 space-y-1 text-sm text-secondary">{data.earlyAlerts.map((a) => <li key={a.id}>{a.title} <span className="text-xs text-muted-foreground">· {a.timing}</span></li>)}</ul>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        <p className="font-semibold text-secondary">Add to your next check-in</p>
        <div className="mt-3 grid gap-3">
          <div className="grid gap-1.5"><Label>Topic</Label><Input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Is a Stats minor realistic by spring 2027?" data-testid="input-note-topic" /></div>
          <div className="grid gap-1.5"><Label>Details</Label><Textarea rows={3} value={details} onChange={(e) => setDetails(e.target.value)} data-testid="input-note-details" /></div>
          <div className="grid gap-1.5"><Label>Linked stage</Label>
            <Select value={stage || p.currentStage} onValueChange={setStage}>
              <SelectTrigger data-testid="select-note-stage"><SelectValue /></SelectTrigger>
              <SelectContent>{STAGES.map((s) => <SelectItem key={s.key} value={s.key}>{s.label}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <Button onClick={submit} disabled={!topic.trim() || !details.trim() || create.isPending} data-testid="button-submit-note">{create.isPending ? "Saving..." : "Submit topic"}</Button>
        </div>
        <div className="mt-5 border-t border-border pt-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Agenda · {data.notes.length}</p>
          {data.notes.length === 0 ? <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground"><FileText className="h-4 w-4" />No topics yet.</p> : (
            <ul className="mt-2 space-y-3">{data.notes.map((n) => (
              <li key={n.id} className="border-l-2 border-accent pl-3" data-testid={`note-${n.id}`}>
                <p className="text-sm font-medium text-secondary">{n.topic}</p>
                <p className="text-xs text-muted-foreground">{n.details}</p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">{stageLabel(n.linkedStage)} · {formatDate(n.createdAt)}</p>
              </li>
            ))}</ul>
          )}
        </div>
      </div>
    </aside>
  );
}
