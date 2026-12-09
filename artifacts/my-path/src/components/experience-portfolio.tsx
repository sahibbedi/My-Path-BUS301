import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useCreateExperience,
  useDeleteExperience,
  useListExperiences,
  useUpdateExperience,
  getListExperiencesQueryKey,
  type Experience,
  type ExperienceInput,
  type ExperienceUpdate,
} from "@workspace/api-client-react";
import { CalendarDays, Copy, Plus, Share2, Sparkles, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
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
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

const CATEGORIES: Array<{ value: ExperienceInput["category"]; label: string }> = [
  { value: "course", label: "Course" },
  { value: "club", label: "Club or organization" },
  { value: "project", label: "Project" },
  { value: "work", label: "Work or internship" },
  { value: "research", label: "Research" },
  { value: "other", label: "Other" },
];

const EMPTY: ExperienceInput = {
  title: "",
  category: "project",
  organization: "",
  startDate: null,
  endDate: null,
  skills: [],
  reflection: "",
  includeInStory: false,
};

export function ExperiencePortfolio() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const query = useListExperiences();
  const create = useCreateExperience();
  const update = useUpdateExperience();
  const remove = useDeleteExperience();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [storyOpen, setStoryOpen] = useState(false);
  const [editing, setEditing] = useState<Experience | null>(null);
  const [deleting, setDeleting] = useState<Experience | null>(null);

  const refresh = () => qc.invalidateQueries({ queryKey: getListExperiencesQueryKey() });
  const storyExperiences = (query.data ?? []).filter((experience) => experience.includeInStory);

  const copyStory = async () => {
    const story = storyExperiences.map((experience) => {
      const details = [
        CATEGORIES.find((category) => category.value === experience.category)?.label ?? experience.category,
        experience.organization,
        [experience.startDate, experience.endDate].filter(Boolean).join(" — "),
      ].filter(Boolean);
      return [
        experience.title,
        details.join(" · "),
        experience.skills.length ? `Skills: ${experience.skills.join(", ")}` : "",
        experience.reflection,
      ].filter(Boolean).join("\n");
    }).join("\n\n");
    try {
      await navigator.clipboard.writeText(story);
      toast({ title: "Shareable story copied" });
    } catch {
      toast({ title: "Could not copy story", description: "Your browser may block clipboard access.", variant: "destructive" });
    }
  };

  const setStoryVisibility = (experience: Experience, includeInStory: boolean) => {
    update.mutate(
      { id: experience.id, data: { includeInStory } },
      {
        onSuccess: refresh,
        onError: () => toast({ title: "Could not update story visibility", variant: "destructive" }),
      },
    );
  };

  const deleteExperience = () => {
    if (!deleting) return;
    remove.mutate(
      { id: deleting.id },
      {
        onSuccess: () => {
          refresh();
          setDeleting(null);
          toast({ title: "Experience removed" });
        },
        onError: () => toast({ title: "Could not remove experience", variant: "destructive" }),
      },
    );
  };

  return (
    <section id="experiences" className="scroll-mt-24 rounded-xl border border-border bg-card p-6" data-testid="section-experiences">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <h2 className="font-semibold text-secondary">My experiences</h2>
          </div>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Keep courses, clubs, projects, and what you learned together. You choose what appears in your shareable story.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setStoryOpen(true)} disabled={!storyExperiences.length} data-testid="button-preview-story">
            <Share2 className="mr-1.5 h-4 w-4" />
            Preview story
          </Button>
          <Button
            onClick={() => {
              setEditing(null);
              setDialogOpen(true);
            }}
            data-testid="button-add-experience"
          >
            <Plus className="mr-1.5 h-4 w-4" />
            Add experience
          </Button>
        </div>
      </div>

      {query.isLoading ? (
        <p className="mt-6 text-sm text-muted-foreground">Loading your experiences…</p>
      ) : query.isError ? (
        <div className="mt-6 rounded-lg border border-destructive/30 bg-destructive/5 p-4">
          <p className="text-sm text-secondary">Your experiences could not be loaded.</p>
          <Button variant="outline" size="sm" onClick={() => query.refetch()} className="mt-2">Try again</Button>
        </div>
      ) : query.data?.length ? (
        <div className="mt-6 space-y-3">
          {query.data.map((experience) => (
            <ExperienceCard
              key={experience.id}
              experience={experience}
              savingVisibility={update.isPending && update.variables?.id === experience.id}
              onEdit={() => {
                setEditing(experience);
                setDialogOpen(true);
              }}
              onDelete={() => setDeleting(experience)}
              onStoryVisibilityChange={(visible) => setStoryVisibility(experience, visible)}
            />
          ))}
          <div className="flex items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
            <span>{storyExperiences.length} included in your shareable story</span>
            <span>{query.data.length} saved</span>
          </div>
        </div>
      ) : (
        <div className="mt-6 rounded-lg border border-dashed border-border bg-muted/30 px-5 py-7 text-center">
          <p className="font-medium text-secondary">Your story starts with an experience</p>
          <p className="mt-1 text-sm text-muted-foreground">Save a course, club, project, or other campus experience when you’re ready.</p>
        </div>
      )}

      <ExperienceDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        experience={editing}
        saving={create.isPending || update.isPending}
        onSave={(data) => {
          if (editing) {
            update.mutate(
              { id: editing.id, data },
              {
                onSuccess: () => {
                  refresh();
                  setDialogOpen(false);
                  setEditing(null);
                  toast({ title: "Experience updated" });
                },
                onError: () => toast({ title: "Could not update experience", variant: "destructive" }),
              },
            );
          } else {
            create.mutate(
              { data: data as ExperienceInput },
              {
                onSuccess: () => {
                  refresh();
                  setDialogOpen(false);
                  toast({ title: "Experience saved" });
                },
                onError: () => toast({ title: "Could not save experience", variant: "destructive" }),
              },
            );
          }
        }}
      />

      <Dialog open={storyOpen} onOpenChange={setStoryOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-secondary">Your shareable experience story</DialogTitle>
            <DialogDescription>Only experiences you marked “In story” appear here. Private entries stay out.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4" data-testid="shareable-story-preview">
            {storyExperiences.map((experience) => (
              <article key={experience.id} className="border-l-2 border-primary pl-4">
                <h3 className="font-semibold text-secondary">{experience.title}</h3>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {[CATEGORIES.find((category) => category.value === experience.category)?.label ?? experience.category, experience.organization, [experience.startDate, experience.endDate].filter(Boolean).join(" — ")].filter(Boolean).join(" · ")}
                </p>
                {experience.skills.length > 0 && <p className="mt-2 text-sm"><span className="font-medium">Skills:</span> {experience.skills.join(", ")}</p>}
                {experience.reflection && <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-secondary">{experience.reflection}</p>}
              </article>
            ))}
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setStoryOpen(false)}>Close</Button>
            <Button onClick={copyStory} data-testid="button-copy-story">
              <Copy className="mr-1.5 h-4 w-4" />
              Copy story
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(deleting)} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this experience?</AlertDialogTitle>
            <AlertDialogDescription>
              “{deleting?.title}” will be permanently removed from your personal record and shareable story.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep experience</AlertDialogCancel>
            <AlertDialogAction onClick={deleteExperience} disabled={remove.isPending}>
              {remove.isPending ? "Removing…" : "Remove"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

function ExperienceCard({
  experience,
  savingVisibility,
  onEdit,
  onDelete,
  onStoryVisibilityChange,
}: {
  experience: Experience;
  savingVisibility: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onStoryVisibilityChange: (visible: boolean) => void;
}) {
  const category = CATEGORIES.find((item) => item.value === experience.category)?.label ?? experience.category;
  const dateRange = [experience.startDate, experience.endDate].filter(Boolean).join(" — ");

  return (
    <article className="rounded-lg border border-border p-4" data-testid={`card-experience-${experience.id}`}>
      <div className="flex flex-col justify-between gap-4 sm:flex-row">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold text-secondary">{experience.title}</h3>
            <span className="rounded-full bg-secondary/10 px-2.5 py-0.5 text-xs font-medium text-secondary">{category}</span>
          </div>
          {experience.organization && <p className="mt-1 text-sm text-muted-foreground">{experience.organization}</p>}
          {dateRange && (
            <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
              <CalendarDays className="h-3.5 w-3.5" />{dateRange}
            </p>
          )}
          {experience.skills.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {experience.skills.map((skill) => (
                <span key={skill} className="rounded bg-primary/10 px-2 py-1 text-xs text-primary">{skill}</span>
              ))}
            </div>
          )}
          {experience.reflection && (
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-secondary">{experience.reflection}</p>
          )}
        </div>
        <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end sm:justify-start">
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>{experience.includeInStory ? "In story" : "Private"}</span>
            <Switch
              checked={experience.includeInStory}
              disabled={savingVisibility}
              onCheckedChange={onStoryVisibilityChange}
              aria-label={`${experience.includeInStory ? "Remove from" : "Include in"} shareable story: ${experience.title}`}
              data-testid={`switch-experience-story-${experience.id}`}
            />
          </label>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" onClick={onEdit} data-testid={`button-edit-experience-${experience.id}`}>Edit</Button>
            <Button variant="ghost" size="icon" onClick={onDelete} aria-label={`Remove ${experience.title}`} data-testid={`button-delete-experience-${experience.id}`}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}

function ExperienceDialog({
  open,
  onOpenChange,
  experience,
  saving,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  experience: Experience | null;
  saving: boolean;
  onSave: (data: ExperienceInput | ExperienceUpdate) => void;
}) {
  const [form, setForm] = useState<ExperienceInput>(EMPTY);
  const [skillsText, setSkillsText] = useState("");
  const isEditing = Boolean(experience);

  useEffect(() => {
    if (open) {
      const next: ExperienceInput = experience
        ? {
            title: experience.title,
            category: experience.category,
            organization: experience.organization,
            startDate: experience.startDate,
            endDate: experience.endDate,
            skills: experience.skills,
            reflection: experience.reflection,
            includeInStory: experience.includeInStory,
          }
        : EMPTY;
      setForm(next);
      setSkillsText(next.skills.join(", "));
    }
  }, [open, experience]);

  const set = <K extends keyof ExperienceInput>(key: K, value: ExperienceInput[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };
  const skills = skillsText.split(",").map((skill) => skill.trim()).filter(Boolean).slice(0, 20);
  const valid = Boolean(form.title.trim()) && form.title.trim().length <= 120 && skills.every((skill) => skill.length <= 50);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-secondary">{isEditing ? "Edit experience" : "Add an experience"}</DialogTitle>
          <DialogDescription>Capture what you did, the skills you practiced, and what you learned.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="experience-title">Experience</Label>
            <Input id="experience-title" maxLength={120} value={form.title} onChange={(event) => set("title", event.target.value)} placeholder="e.g. Student consulting project" data-testid="input-experience-title" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label>Type</Label>
              <Select value={form.category} onValueChange={(value) => set("category", value as ExperienceInput["category"])}>
                <SelectTrigger data-testid="select-experience-category"><SelectValue /></SelectTrigger>
                <SelectContent>{CATEGORIES.map((category) => <SelectItem key={category.value} value={category.value}>{category.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="experience-organization">Course, club, or organization</Label>
              <Input id="experience-organization" maxLength={120} value={form.organization} onChange={(event) => set("organization", event.target.value)} placeholder="Optional" data-testid="input-experience-organization" />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="experience-start-date">Start date</Label>
              <Input id="experience-start-date" type="date" value={form.startDate ?? ""} onChange={(event) => set("startDate", event.target.value || null)} data-testid="input-experience-start-date" />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="experience-end-date">End date</Label>
              <Input id="experience-end-date" type="date" value={form.endDate ?? ""} onChange={(event) => set("endDate", event.target.value || null)} data-testid="input-experience-end-date" />
            </div>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="experience-skills">Skills</Label>
            <Input id="experience-skills" value={skillsText} onChange={(event) => setSkillsText(event.target.value)} placeholder="Comma separated, e.g. research, teamwork, Python" data-testid="input-experience-skills" />
            <p className="text-xs text-muted-foreground">Add up to 20 skills, separated by commas.</p>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="experience-reflection">Short reflection</Label>
            <Textarea id="experience-reflection" maxLength={1000} rows={4} value={form.reflection} onChange={(event) => set("reflection", event.target.value)} placeholder="What did you learn or contribute?" data-testid="input-experience-reflection" />
          </div>
          <label className="flex items-start justify-between gap-4 rounded-lg border border-border p-3">
            <span>
              <span className="text-sm font-medium text-secondary">Include in shareable story</span>
              <span className="mt-0.5 block text-xs text-muted-foreground">Turn this off to keep the experience private in your record.</span>
            </span>
            <Switch checked={form.includeInStory} onCheckedChange={(value) => set("includeInStory", value)} data-testid="switch-experience-story-form" />
          </label>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button
            onClick={() => onSave({ ...form, title: form.title.trim(), organization: form.organization.trim(), skills })}
            disabled={!valid || saving}
            data-testid="button-save-experience"
          >
            {saving ? "Saving…" : isEditing ? "Save changes" : "Save experience"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
