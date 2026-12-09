import { useEffect, useState } from "react";
import { Link, useSearch } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListCommunities,
  useListCommunityMembers,
  useToggleCommunityMembership,
  getListCommunitiesQueryKey,
  getListCommunityMembersQueryKey,
  getGetCommunityDetailQueryKey,
  type CommunityMember,
  type ListCommunityMembersParams,
  type ListCommunityMembersRole,
  type PathwayCommunity,
} from "@workspace/api-client-react";
import { Search, Users, ArrowRight, Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader, EmptyState, ErrorState } from "@/components/common";
import { MemberCard } from "@/components/community-parts";
import { ConnectDialog } from "@/components/connect-dialog";
import { PATHWAYS } from "@/lib/meta";
import { cn } from "@/lib/utils";

export function useJoinToggle(slug: string) {
  const qc = useQueryClient();
  const m = useToggleCommunityMembership();
  const toggle = (isJoined: boolean) =>
    m.mutate({ slug, data: { isJoined } }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListCommunitiesQueryKey() });
        qc.invalidateQueries({ queryKey: getGetCommunityDetailQueryKey(slug) });
      },
    });
  return { toggle, pending: m.isPending };
}

function CommunityTile({ c }: { c: PathwayCommunity }) {
  const { toggle, pending } = useJoinToggle(c.slug);
  return (
    <div className="group relative flex flex-col rounded-xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-secondary/30 hover:shadow-md" data-testid={`card-community-${c.slug}`}>
      <div className="absolute left-0 top-5 h-8 w-[3px] rounded-r bg-primary opacity-0 transition-opacity group-hover:opacity-100" />
      <div className="flex items-start justify-between gap-2">
        <Link href={`/communities/${c.slug}`} className="text-lg font-bold text-secondary hover:text-primary" data-testid={`link-community-${c.slug}`}>{c.name}</Link>
        <Button size="sm" variant={c.isJoined ? "outline" : "default"} disabled={pending} onClick={() => toggle(!c.isJoined)}
          className={cn(c.isJoined && "border-accent text-accent")} data-testid={`button-join-${c.slug}`}>
          {c.isJoined ? <><Check className="mr-1 h-3.5 w-3.5" />Joined</> : "Join"}
        </Button>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">{c.tagline}</p>
      <div className="mt-4 flex flex-wrap gap-1.5">{c.featuredMajors.slice(0, 3).map((m) => <span key={m} className="rounded-md bg-muted px-2 py-0.5 text-[11px] text-secondary">{m}</span>)}</div>
      <div className="mt-auto flex items-center justify-between pt-5 text-xs text-muted-foreground">
        <span><b className="text-secondary">{c.memberCount.toLocaleString()}</b> members · <b className="text-secondary">{c.alumniCount.toLocaleString()}</b> alumni · <b className="text-secondary">{c.activeEventsCount}</b> events</span>
        <Link href={`/communities/${c.slug}`} aria-label={`Open ${c.name}`}><ArrowRight className="h-4 w-4 text-secondary transition-transform group-hover:translate-x-1" /></Link>
      </div>
    </div>
  );
}

export default function CommunitiesPage() {
  const list = useListCommunities();
  const searchStr = useSearch();
  const [pathway, setPathway] = useState("all");
  const [role, setRole] = useState("all");
  const [q, setQ] = useState(() => new URLSearchParams(searchStr).get("q") ?? "");
  const [connectTo, setConnectTo] = useState<CommunityMember | null>(null);

  useEffect(() => {
    const paramQ = new URLSearchParams(searchStr).get("q");
    if (paramQ !== null) setQ(paramQ);
  }, [searchStr]);
  const params: ListCommunityMembersParams = {
    ...(pathway !== "all" ? { pathwaySlug: pathway } : {}),
    ...(role !== "all" ? { role: role as ListCommunityMembersRole } : {}),
    ...(q.trim() ? { search: q.trim() } : {}),
  };
  const members = useListCommunityMembers(params, { query: { queryKey: getListCommunityMembersQueryKey(params) } });

  return (
    <div>
      <PageHeader eyebrow="Illini Pathway Communities" title="Find your people, by pathway"
        sub="Seven verified communities of peers, alumni, and advisors. Every profile is confirmed through Illinois credentials." />

      {list.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-48 rounded-xl" />)}</div>
      ) : list.isError ? <ErrorState onRetry={() => list.refetch()} what="pathway communities" /> : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.data?.map((c) => <CommunityTile key={c.slug} c={c} />)}</div>
      )}

      <section className="mt-14">
        <h2 className="text-xl font-bold text-secondary">Verified directory</h2>
        <p className="text-sm text-muted-foreground">Search by name, company, major, or topic.</p>
        <div className="mt-4 grid gap-3 md:grid-cols-[1fr_200px_160px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try 'product management' or 'Caterpillar'" data-testid="input-search-members" />
          </div>
          <Select value={pathway} onValueChange={setPathway}>
            <SelectTrigger data-testid="select-filter-pathway"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All pathways</SelectItem>
              {(list.data ?? []).map((c) => <SelectItem key={c.slug} value={c.slug}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={role} onValueChange={setRole}>
            <SelectTrigger data-testid="select-filter-role"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All roles</SelectItem>
              <SelectItem value="peer">Peers</SelectItem>
              <SelectItem value="alumni">Alumni</SelectItem>
              <SelectItem value="advisor">Advisors</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="mt-5">
          {members.isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-56 rounded-xl" />)}</div>
          ) : members.isError ? <ErrorState onRetry={() => members.refetch()} what="the directory" /> : !members.data?.length ? (
            <EmptyState icon={<Users className="h-5 w-5" />} title="No one matches those filters"
              body={`Try a broader keyword${pathway !== "all" ? ` or look beyond ${PATHWAYS[pathway] ?? "this pathway"}` : ""}.`}
              action={<Button variant="outline" onClick={() => { setQ(""); setPathway("all"); setRole("all"); }}>Clear filters</Button>} />
          ) : (
            <>
              <p className="mb-3 text-xs text-muted-foreground">{members.data.length} verified {members.data.length === 1 ? "person" : "people"}</p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{members.data.map((m) => <MemberCard key={m.id} m={m} onConnect={() => setConnectTo(m)} />)}</div>
            </>
          )}
        </div>
      </section>
      <ConnectDialog member={connectTo} onClose={() => setConnectTo(null)} />
    </div>
  );
}
