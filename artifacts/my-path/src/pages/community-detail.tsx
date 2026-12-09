import { useState } from "react";
import { Link, useParams } from "wouter";
import { useGetCommunityDetail, getGetCommunityDetailQueryKey, type CommunityMember, type PathwayResource } from "@workspace/api-client-react";
import { ArrowLeft, Check, Users, BookOpen, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState, Stat } from "@/components/common";
import { MemberCard, StoryCard, ResourceRow, resourceToStep } from "@/components/community-parts";
import { ConnectDialog } from "@/components/connect-dialog";
import { StepDialog, type StepPrefill } from "@/components/step-dialog";
import { useJoinToggle } from "@/pages/communities";
import { cn } from "@/lib/utils";

const TYPES = ["all", "club", "event", "course", "opportunity"] as const;

export default function CommunityDetailPage() {
  const { slug = "" } = useParams<{ slug: string }>();
  const { data, isLoading, isError, refetch } = useGetCommunityDetail(slug, { query: { enabled: !!slug, queryKey: getGetCommunityDetailQueryKey(slug) } });
  const { toggle, pending } = useJoinToggle(slug);
  const [connectTo, setConnectTo] = useState<CommunityMember | null>(null);
  const [promote, setPromote] = useState<StepPrefill | undefined>();
  const [type, setType] = useState<(typeof TYPES)[number]>("all");

  if (isLoading) return <div className="space-y-4"><Skeleton className="h-10 w-1/2" /><Skeleton className="h-40 rounded-xl" /><Skeleton className="h-64 rounded-xl" /></div>;
  if (isError || !data)
    return (
      <EmptyState icon={<Layers className="h-5 w-5" />} title="We couldn't find that pathway" body="It may have been renamed, or the connection dropped."
        action={<div className="flex gap-2"><Button variant="outline" onClick={() => refetch()}>Retry</Button><Link href="/communities" className="inline-flex items-center rounded-md bg-primary px-4 text-sm font-medium text-white">All communities</Link></div>} />
    );

  const { community: c, members, stories, resources } = data;
  const filtered: PathwayResource[] = type === "all" ? resources : resources.filter((r) => r.resourceType === type);

  return (
    <div>
      <Link href="/communities" className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-secondary" data-testid="link-back"><ArrowLeft className="h-4 w-4" />All communities</Link>
      <header className="rise relative overflow-hidden rounded-2xl bg-secondary p-8 text-white md:p-10">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full border-[28px] border-primary/25" />
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Pathway Community</p>
        <h1 className="mt-2 text-3xl font-bold md:text-4xl" data-testid="text-community-name">{c.name}</h1>
        <p className="mt-2 max-w-2xl text-white/75">{c.description}</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button onClick={() => toggle(!c.isJoined)} disabled={pending} data-testid="button-join-toggle"
            className={cn(c.isJoined && "bg-accent hover:bg-accent/90")}>
            {c.isJoined ? <><Check className="mr-1.5 h-4 w-4" />Joined · Leave</> : "Join community"}
          </Button>
          <div className="flex flex-wrap gap-1.5">{c.featuredMajors.map((m) => <span key={m} className="rounded-full border border-white/20 px-2.5 py-0.5 text-xs text-white/80">{m}</span>)}</div>
        </div>
      </header>
      <div className="mt-4 grid grid-cols-3 gap-3">
        <Stat label="Members" value={c.memberCount.toLocaleString()} />
        <Stat label="Verified alumni" value={c.alumniCount.toLocaleString()} tone="teal" />
        <Stat label="Active events" value={c.activeEventsCount} tone="orange" />
      </div>

      <Tabs defaultValue="people" className="mt-8">
        <TabsList className="h-auto flex-wrap">
          <TabsTrigger value="people" data-testid="tab-people">People · {members.length}</TabsTrigger>
          <TabsTrigger value="stories" data-testid="tab-stories">Pathway stories · {stories.length}</TabsTrigger>
          <TabsTrigger value="resources" data-testid="tab-resources">Clubs, events & more · {resources.length}</TabsTrigger>
        </TabsList>
        <TabsContent value="people" className="mt-5">
          {members.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{members.map((m) => <MemberCard key={m.id} m={m} onConnect={() => setConnectTo(m)} />)}</div>
            : <EmptyState icon={<Users className="h-5 w-5" />} title="No verified people yet" body="Alumni and advisors are being verified for this pathway." />}
        </TabsContent>
        <TabsContent value="stories" className="mt-5">
          {stories.length ? <div className="grid gap-4 md:grid-cols-2">{stories.map((s) => <StoryCard key={s.id} s={s} />)}</div>
            : <EmptyState icon={<BookOpen className="h-5 w-5" />} title="No stories yet" body="Pathway stories from students and alumni will appear here." />}
        </TabsContent>
        <TabsContent value="resources" className="mt-5">
          <div className="mb-4 flex flex-wrap gap-2">
            {TYPES.map((t) => (
              <button key={t} onClick={() => setType(t)} data-testid={`filter-type-${t}`}
                className={cn("rounded-full border px-3 py-1 text-sm capitalize transition-colors", type === t ? "border-secondary bg-secondary text-white" : "border-border text-secondary hover:border-secondary/40")}>
                {t === "all" ? "All" : `${t}s`}
              </button>
            ))}
          </div>
          {filtered.length ? <div className="space-y-3">{filtered.map((r) => <ResourceRow key={r.id} r={r} slug={slug} onPromote={() => setPromote(resourceToStep(r))} />)}</div>
            : <EmptyState icon={<Layers className="h-5 w-5" />} title="Nothing in this category" body="Try another type, or check back after the next Quad Day." />}
        </TabsContent>
      </Tabs>
      <ConnectDialog member={connectTo} onClose={() => setConnectTo(null)} />
      <StepDialog open={!!promote} onOpenChange={(o) => !o && setPromote(undefined)} prefill={promote} />
    </div>
  );
}
