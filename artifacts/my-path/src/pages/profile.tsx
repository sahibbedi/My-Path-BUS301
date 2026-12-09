import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetStudentProfile,
  useUpdateStudentProfile,
  getGetStudentProfileQueryKey,
  getGetJourneySummaryQueryKey,
  getGetAdvisorHandoffQueryKey,
  type StudentProfile,
  type StudentProfileUpdate,
} from "@workspace/api-client-react";
import { X, Plus, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader, ErrorState, Initials } from "@/components/common";
import { STAGES } from "@/lib/meta";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { ExperiencePortfolio } from "@/components/experience-portfolio";

type Draft = Required<StudentProfileUpdate>;
const toDraft = (p: StudentProfile): Draft => ({
  classYear: p.classYear, major: p.major, secondaryInterest: p.secondaryInterest, currentStage: p.currentStage,
  interests: p.interests, goals: p.goals, uncertainties: p.uncertainties,
  privacyShareProgressWithAdvisor: p.privacyShareProgressWithAdvisor, privacyShowProfileInCommunities: p.privacyShowProfileInCommunities, privacyAllowPeerMessages: p.privacyAllowPeerMessages,
});

export default function ProfilePage() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data, isLoading, isError, refetch } = useGetStudentProfile();
  const upd = useUpdateStudentProfile();
  const [d, setD] = useState<Draft | null>(null);
  useEffect(() => { if (data && !d) setD(toDraft(data)); }, [data, d]);

  const save = (patch?: StudentProfileUpdate) => {
    const body = patch ?? d;
    if (!body) return;
    upd.mutate({ data: body }, {
      onSuccess: (p) => {
        qc.setQueryData(getGetStudentProfileQueryKey(), p);
        qc.invalidateQueries({ queryKey: getGetJourneySummaryQueryKey() });
        qc.invalidateQueries({ queryKey: getGetAdvisorHandoffQueryKey() });
        if (!patch) toast({ title: "Profile saved" });
      },
      onError: () => toast({ title: "Save failed", variant: "destructive" }),
    });
  };

  if (isLoading || (!d && !isError)) return <div className="space-y-4"><Skeleton className="h-24 rounded-xl" /><Skeleton className="h-72 rounded-xl" /></div>;
  if (isError || !data || !d) return <ErrorState onRetry={() => refetch()} what="your profile" />;
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD({ ...d, [k]: v });
  const togglePrivacy = (k: "privacyShareProgressWithAdvisor" | "privacyShowProfileInCommunities" | "privacyAllowPeerMessages", v: boolean) => { set(k, v); save({ [k]: v }); };

  return (
    <div>
      <PageHeader eyebrow="Goals, uncertainties & privacy" title="Tell My Path where you are"
        sub="Your next steps are only as good as what you share here. You decide who sees it."
        action={<Button onClick={() => save()} disabled={upd.isPending} data-testid="button-save-profile">{upd.isPending ? "Saving..." : "Save changes"}</Button>} />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <section className="rounded-xl border border-border bg-card p-6">
            <div className="flex items-center gap-4">
              <Initials text={data.initials} className="h-14 w-14 text-lg" />
              <div><p className="text-lg font-bold text-secondary" data-testid="text-profile-name">{data.name}</p><p className="text-sm text-muted-foreground">{data.email}</p></div>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="grid gap-1.5"><Label>Major</Label><Input value={d.major} onChange={(e) => set("major", e.target.value)} data-testid="input-major" /></div>
              <div className="grid gap-1.5"><Label>Secondary interest</Label><Input value={d.secondaryInterest} onChange={(e) => set("secondaryInterest", e.target.value)} data-testid="input-secondary" /></div>
              <div className="grid gap-1.5"><Label>Class year</Label><Input value={d.classYear} onChange={(e) => set("classYear", e.target.value)} data-testid="input-class-year" /></div>
            </div>
          </section>
          <section className="rounded-xl border border-border bg-card p-6">
            <p className="font-semibold text-secondary">Current journey stage</p>
            <p className="text-sm text-muted-foreground">Sets which next steps appear first on your home.</p>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {STAGES.map((s) => (
                <button key={s.key} onClick={() => set("currentStage", s.key)} data-testid={`button-set-stage-${s.key}`}
                  className={cn("rounded-lg border px-3 py-2.5 text-left transition-all", d.currentStage === s.key ? "border-primary bg-primary/5" : "border-border hover:border-secondary/40")}>
                  <p className={cn("text-sm font-semibold", d.currentStage === s.key ? "text-primary" : "text-secondary")}>{s.label}</p>
                  <p className="text-[11px] text-muted-foreground">{s.question}</p>
                </button>
              ))}
            </div>
          </section>
          <TagSection title="Interests" hint="Topics that pull you in." values={d.interests} onChange={(v) => set("interests", v)} id="interests" />
          <TagSection title="Goals" hint="What you're working toward this year." values={d.goals} onChange={(v) => set("goals", v)} id="goals" />
          <TagSection title="Areas of uncertainty" hint="Honest gaps help us route you to the right people." values={d.uncertainties} onChange={(v) => set("uncertainties", v)} id="uncertainties" tone="orange" />
        </div>
        <aside className="h-fit rounded-xl border border-border bg-card p-6 lg:sticky lg:top-24">
          <div className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-accent" /><p className="font-semibold text-secondary">Privacy controls</p></div>
          <p className="mt-1 text-sm text-muted-foreground">Changes save instantly. Grades are never shared.</p>
          <div className="mt-5 space-y-5">
            {([
              ["privacyShareProgressWithAdvisor", "Share progress with advisor", `${data.advisorName} sees stage and step counts in your handoff brief.`],
              ["privacyShowProfileInCommunities", "Show me in communities", "Verified members can find your name, major, and interests."],
              ["privacyAllowPeerMessages", "Allow peer messages", "Students in your pathways can send you structured requests."],
            ] as const).map(([k, label, desc]) => (
              <label key={k} className="flex items-start justify-between gap-4">
                <span><span className="text-sm font-medium text-secondary">{label}</span><br /><span className="text-xs text-muted-foreground">{desc}</span></span>
                <Switch checked={d[k]} onCheckedChange={(v) => togglePrivacy(k, v)} data-testid={`switch-${k}`} />
              </label>
            ))}
          </div>
        </aside>
      </div>
      <div className="mt-6">
        <ExperiencePortfolio />
      </div>
    </div>
  );
}

function TagSection({ title, hint, values, onChange, id, tone }: { title: string; hint: string; values: string[]; onChange: (v: string[]) => void; id: string; tone?: "orange" }) {
  const [v, setV] = useState("");
  const add = () => { const t = v.trim(); if (t && !values.includes(t)) onChange([...values, t]); setV(""); };
  return (
    <section className="rounded-xl border border-border bg-card p-6">
      <p className="font-semibold text-secondary">{title}</p>
      <p className="text-sm text-muted-foreground">{hint}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {values.length === 0 && <span className="text-sm text-muted-foreground">Nothing added yet.</span>}
        {values.map((t) => (
          <span key={t} className={cn("inline-flex items-center gap-1 rounded-full py-1 pl-3 pr-1.5 text-sm", tone === "orange" ? "bg-primary/10 text-primary" : "bg-secondary/10 text-secondary")}>
            {t}
            <button onClick={() => onChange(values.filter((x) => x !== t))} className="rounded-full p-0.5 hover:bg-black/5" aria-label={`Remove ${t}`}><X className="h-3 w-3" /></button>
          </span>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        <Input value={v} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add())} placeholder={`Add to ${title.toLowerCase()}`} data-testid={`input-add-${id}`} />
        <Button variant="outline" onClick={add} data-testid={`button-add-${id}`}><Plus className="h-4 w-4" /></Button>
      </div>
    </section>
  );
}
