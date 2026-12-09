import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useCreateConnection,
  getListConnectionsQueryKey,
  getGetJourneySummaryQueryKey,
  getGetAdvisorHandoffQueryKey,
  type CommunityMember,
  type ConnectionRequestInputRequestType,
} from "@workspace/api-client-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { REQUEST_TYPES, ROLE_LABEL } from "@/lib/meta";
import { Initials, Verified } from "@/components/common";
import { cn } from "@/lib/utils";

export function ConnectDialog({ member, onClose }: { member: CommunityMember | null; onClose: () => void }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const create = useCreateConnection();
  const [type, setType] = useState<ConnectionRequestInputRequestType>("question");
  const [topic, setTopic] = useState("");
  const [message, setMessage] = useState("");
  const [share, setShare] = useState(true);
  const [cc, setCc] = useState(false);
  useEffect(() => {
    if (member) { setType(member.role === "advisor" ? "advisor_referral" : "question"); setTopic(""); setMessage(""); setShare(true); setCc(false); }
  }, [member]);

  const submit = () => {
    if (!member || !topic.trim() || !message.trim()) return;
    create.mutate(
      { data: { memberId: member.id, requestType: type, topic, message, shareProfileSummary: share, requestAdvisorCc: cc } },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getListConnectionsQueryKey() });
          qc.invalidateQueries({ queryKey: getGetJourneySummaryQueryKey() });
          qc.invalidateQueries({ queryKey: getGetAdvisorHandoffQueryKey() });
          toast({ title: "Request sent", description: `${member.name} typically replies ${member.responseTime.toLowerCase()}.` });
          onClose();
        },
        onError: () => toast({ title: "Request not sent", variant: "destructive" }),
      },
    );
  };

  return (
    <Dialog open={!!member} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        {member && (
          <>
            <DialogHeader>
              <DialogTitle className="text-secondary">Structured connection request</DialogTitle>
              <DialogDescription>Clear asks get faster, more useful replies.</DialogDescription>
            </DialogHeader>
            <div className="flex items-center gap-3 rounded-lg bg-muted/60 p-3">
              <Initials text={member.initials} />
              <div className="min-w-0">
                <p className="flex items-center gap-1 font-semibold text-secondary">{member.name} {member.verified && <Verified />}</p>
                <p className="truncate text-xs text-muted-foreground">{ROLE_LABEL[member.role]} · {member.headline}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(REQUEST_TYPES) as ConnectionRequestInputRequestType[]).map((k) => (
                <button key={k} onClick={() => setType(k)} data-testid={`button-type-${k}`}
                  className={cn("rounded-lg border px-3 py-2 text-left text-sm font-medium transition-all",
                    type === k ? "border-primary bg-primary/5 text-primary" : "border-border text-secondary hover:border-secondary/40")}>
                  {REQUEST_TYPES[k]}
                </button>
              ))}
            </div>
            <div className="grid gap-1.5">
              <Label>Topic</Label>
              <Input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder={member.topics[0] ?? "What you want to learn"} data-testid="input-connect-topic" />
              <div className="flex flex-wrap gap-1.5">
                {member.topics.map((t) => (
                  <button key={t} onClick={() => setTopic(t)} className="rounded-full bg-muted px-2 py-0.5 text-xs text-secondary hover:bg-secondary hover:text-white">{t}</button>
                ))}
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label>Message</Label>
              <Textarea rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Introduce yourself in two sentences and name one specific question." data-testid="input-connect-message" />
            </div>
            <div className="space-y-3 rounded-lg border border-border p-3">
              <label className="flex items-center justify-between gap-4 text-sm">
                <span><span className="font-medium text-secondary">Share my profile summary</span><br /><span className="text-xs text-muted-foreground">Major, stage, and goals only. Never grades.</span></span>
                <Switch checked={share} onCheckedChange={setShare} data-testid="switch-share-profile" />
              </label>
              <label className="flex items-center justify-between gap-4 text-sm">
                <span><span className="font-medium text-secondary">CC my academic advisor</span><br /><span className="text-xs text-muted-foreground">Adds this to your advisor handoff brief.</span></span>
                <Switch checked={cc} onCheckedChange={setCc} data-testid="switch-advisor-cc" />
              </label>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={onClose}>Cancel</Button>
              <Button onClick={submit} disabled={!topic.trim() || !message.trim() || create.isPending} data-testid="button-send-request">{create.isPending ? "Sending..." : "Send request"}</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
