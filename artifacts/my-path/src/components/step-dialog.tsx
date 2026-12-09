import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useCreateJourneyStep,
  getListJourneyStepsQueryKey,
  getGetJourneySummaryQueryKey,
  getGetAdvisorHandoffQueryKey,
  type JourneyStepInput,
} from "@workspace/api-client-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { STAGES, SYSTEMS } from "@/lib/meta";

export type StepPrefill = Partial<JourneyStepInput>;

export function StepDialog({ open, onOpenChange, prefill }: { open: boolean; onOpenChange: (o: boolean) => void; prefill?: StepPrefill }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const create = useCreateJourneyStep();
  const blank: JourneyStepInput = { title: "", stage: "discover", whyFits: "", timingLabel: "This week", connectedSystem: "My Path", deadline: null, prerequisites: null, category: "custom" };
  const [f, setF] = useState<JourneyStepInput>(blank);
  useEffect(() => {
    if (open) setF({ ...blank, ...prefill });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const set = <K extends keyof JourneyStepInput>(k: K, v: JourneyStepInput[K]) => setF((p) => ({ ...p, [k]: v }));
  const valid = f.title.trim() && f.whyFits.trim();

  const submit = () => {
    if (!valid) return;
    create.mutate(
      { data: { ...f, deadline: f.deadline || null, prerequisites: f.prerequisites || null, systemActionLabel: f.systemActionLabel || `Open ${f.connectedSystem}` } },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getListJourneyStepsQueryKey() });
          qc.invalidateQueries({ queryKey: getGetJourneySummaryQueryKey() });
          qc.invalidateQueries({ queryKey: getGetAdvisorHandoffQueryKey() });
          toast({ title: "Added to your Journey", description: f.title });
          onOpenChange(false);
        },
        onError: () => toast({ title: "Could not add step", variant: "destructive" }),
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-secondary">{prefill?.title ? "Add to Journey Navigator" : "Add a custom next step"}</DialogTitle>
          <DialogDescription>Steps you add appear alongside your personalized recommendations.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid gap-1.5">
            <Label>Step</Label>
            <Input value={f.title} onChange={(e) => set("title", e.target.value)} placeholder="Meet with a CS + Stats advisor" data-testid="input-step-title" />
          </div>
          <div className="grid gap-1.5">
            <Label>Why it fits</Label>
            <Textarea value={f.whyFits} onChange={(e) => set("whyFits", e.target.value)} rows={3} placeholder="Explain what this unlocks for you." data-testid="input-step-why" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label>Stage</Label>
              <Select value={f.stage} onValueChange={(v) => set("stage", v as JourneyStepInput["stage"])}>
                <SelectTrigger data-testid="select-step-stage"><SelectValue /></SelectTrigger>
                <SelectContent>{STAGES.map((s) => <SelectItem key={s.key} value={s.key}>{s.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label>Connected system</Label>
              <Select value={f.connectedSystem} onValueChange={(v) => set("connectedSystem", v)}>
                <SelectTrigger data-testid="select-step-system"><SelectValue /></SelectTrigger>
                <SelectContent>{Array.from(new Set([...SYSTEMS, f.connectedSystem])).map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label>Suggested timing</Label>
              <Input value={f.timingLabel} onChange={(e) => set("timingLabel", e.target.value)} data-testid="input-step-timing" />
            </div>
            <div className="grid gap-1.5">
              <Label>Deadline</Label>
              <Input type="date" value={f.deadline ?? ""} onChange={(e) => set("deadline", e.target.value)} data-testid="input-step-deadline" />
            </div>
          </div>
          <div className="grid gap-1.5">
            <Label>Prerequisites (optional)</Label>
            <Input value={f.prerequisites ?? ""} onChange={(e) => set("prerequisites", e.target.value)} data-testid="input-step-prereq" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit} disabled={!valid || create.isPending} data-testid="button-save-step">{create.isPending ? "Adding..." : "Add step"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
