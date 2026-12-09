import { useQueryClient } from "@tanstack/react-query";
import {
  useToggleResourceSave,
  getGetCommunityDetailQueryKey,
  getGetJourneySummaryQueryKey,
  type CommunityMember,
  type PathwayResource,
  type PathwayStory,
} from "@workspace/api-client-react";
import { Bookmark, BookmarkCheck, CalendarDays, GraduationCap, Users, Briefcase, ArrowUpRight, MapPin, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Initials, Verified } from "@/components/common";
import { ROLE_LABEL, stageLabel } from "@/lib/meta";
import { cn } from "@/lib/utils";

const TYPE_ICON = { club: Users, event: CalendarDays, course: GraduationCap, opportunity: Briefcase };

export function MemberCard({ m, onConnect }: { m: CommunityMember; onConnect: () => void }) {
  const roleTone = m.role === "advisor" ? "bg-primary/10 text-primary" : m.role === "alumni" ? "bg-secondary/10 text-secondary" : "bg-accent/10 text-accent";
  return (
    <div className="group flex flex-col rounded-xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-secondary/30 hover:shadow-md" data-testid={`card-member-${m.id}`}>
      <div className="flex items-start gap-3">
        <Initials text={m.initials} />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1 font-semibold text-secondary">{m.name} {m.verified && <Verified />}</p>
          <p className="text-xs text-muted-foreground">{m.headline}</p>
        </div>
        <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-semibold", roleTone)}>{ROLE_LABEL[m.role]}</span>
      </div>
      <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{m.bio}</p>
      <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <span>{m.major} · {m.classYear}</span>
        <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{m.organization}, {m.location}</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {m.topics.slice(0, 3).map((t) => <span key={t} className="rounded-md bg-muted px-2 py-0.5 text-[11px] text-secondary">{t}</span>)}
      </div>
      <div className="mt-auto flex items-center justify-between pt-4">
        <span className="flex items-center gap-1 text-xs text-muted-foreground"><Clock className="h-3 w-3" />Replies {m.responseTime.toLowerCase()}</span>
        <Button size="sm" onClick={onConnect} data-testid={`button-connect-${m.id}`}>Connect</Button>
      </div>
    </div>
  );
}

export function StoryCard({ s }: { s: PathwayStory }) {
  return (
    <article className="flex flex-col rounded-xl border border-border bg-card p-6" data-testid={`card-story-${s.id}`}>
      <span className="w-fit rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">{stageLabel(s.stageHighlight)}</span>
      <h3 className="mt-3 text-lg font-semibold leading-snug text-secondary">{s.title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.summary}</p>
      <blockquote className="mt-4 border-l-2 border-accent pl-3 text-sm font-medium text-secondary">{s.keyTakeaway}</blockquote>
      <p className="mt-auto pt-4 text-xs text-muted-foreground"><span className="font-semibold text-secondary">{s.authorName}</span> · {s.authorRole} · {s.authorPath}</p>
    </article>
  );
}

export function ResourceRow({ r, slug, onPromote }: { r: PathwayResource; slug: string; onPromote: () => void }) {
  const qc = useQueryClient();
  const toggle = useToggleResourceSave();
  const Icon = TYPE_ICON[r.resourceType];
  const save = () =>
    toggle.mutate({ id: r.id, data: { isSaved: !r.isSaved } }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getGetCommunityDetailQueryKey(slug) });
        qc.invalidateQueries({ queryKey: getGetJourneySummaryQueryKey() });
      },
    });
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center" data-testid={`row-resource-${r.id}`}>
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted text-secondary"><Icon className="h-5 w-5" /></div>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-secondary">{r.title}</p>
        <p className="text-sm text-muted-foreground">{r.subtitle}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="capitalize">{r.resourceType}</span>·<span>{r.timing}</span>·<span>via {r.sourceSystem}</span>
        </div>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={save} disabled={toggle.isPending} data-testid={`button-save-resource-${r.id}`}
          className={cn(r.isSaved && "border-accent text-accent")}>
          {r.isSaved ? <BookmarkCheck className="mr-1 h-4 w-4" /> : <Bookmark className="mr-1 h-4 w-4" />}
          {r.isSaved ? "Saved" : "Save"}
        </Button>
        <Button variant="outline" size="sm" onClick={onPromote} data-testid={`button-promote-resource-${r.id}`}>
          <ArrowUpRight className="mr-1 h-4 w-4" />Add to Journey
        </Button>
      </div>
    </div>
  );
}

export function resourceToStep(r: PathwayResource) {
  const stage = r.resourceType === "course" ? "plan" : r.resourceType === "opportunity" ? "engage" : r.resourceType === "event" ? "discover" : "engage";
  return {
    title: r.title,
    stage: stage as "plan" | "engage" | "discover",
    whyFits: `${r.subtitle}. Surfaced from your ${r.resourceType} recommendations in this pathway community.`,
    timingLabel: r.timing,
    connectedSystem: r.sourceSystem,
    category: r.resourceType,
    relatedPathwaySlug: r.pathwaySlug,
  };
}
