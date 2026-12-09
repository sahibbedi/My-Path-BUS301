import { Router, type IRouter } from "express";
import { and, asc, desc, eq, ilike, or } from "drizzle-orm";
import {
  db,
  studentProfilesTable,
  journeyStepsTable,
  pathwayCommunitiesTable,
  communityMembersTable,
  pathwayStoriesTable,
  pathwayResourcesTable,
  connectionRequestsTable,
  advisorNotesTable,
  experiencesTable,
} from "@workspace/db";
import {
  GetStudentProfileResponse,
  UpdateStudentProfileBody,
  UpdateStudentProfileResponse,
  GetJourneySummaryResponse,
  ListJourneyStepsQueryParams,
  ListJourneyStepsResponse,
  CreateJourneyStepBody,
  CreateJourneyStepResponse,
  UpdateJourneyStepParams,
  UpdateJourneyStepBody,
  UpdateJourneyStepResponse,
  DeleteJourneyStepParams,
  DeleteJourneyStepResponse,
  ListMajorComparisonsResponse,
  ListCommunitiesResponse,
  GetCommunityDetailParams,
  GetCommunityDetailResponse,
  ToggleCommunityMembershipParams,
  ToggleCommunityMembershipBody,
  ToggleCommunityMembershipResponse,
  ListCommunityMembersQueryParams,
  ListCommunityMembersResponse,
  ToggleResourceSaveParams,
  ToggleResourceSaveBody,
  ToggleResourceSaveResponse,
  ListConnectionsResponse,
  CreateConnectionBody,
  CreateConnectionResponse,
  UpdateConnectionParams,
  UpdateConnectionBody,
  UpdateConnectionResponse,
  GetAdvisorHandoffResponse,
  CreateAdvisorNoteBody,
  CreateAdvisorNoteResponse,
  ListExperiencesResponse,
  CreateExperienceBody,
  CreateExperienceResponse,
  UpdateExperienceParams,
  UpdateExperienceBody,
  UpdateExperienceResponse,
  DeleteExperienceParams,
  DeleteExperienceResponse,
} from "@workspace/api-zod";
import { ensureSeedData } from "../lib/seedMyPath";

const router: IRouter = Router();

const STAGE_META = [
  {
    stage: "discover" as const,
    label: "Discover",
    question: "What interests me, and what paths might fit?",
    connectedSystems: ["Exploratory Studies", "Career Center", "PathwayU"],
  },
  {
    stage: "decide" as const,
    label: "Decide",
    question: "Which major and direction should I choose?",
    connectedSystems: ["Degree Audit", "Pathway Communities", "Advisors"],
  },
  {
    stage: "plan" as const,
    label: "Plan",
    question: "How should I plan coursework?",
    connectedSystems: ["Degree Audit", "Course Explorer", "Registration"],
  },
  {
    stage: "engage" as const,
    label: "Engage",
    question: "Where can I find campus opportunities?",
    connectedSystems: ["Handshake", "OneIllinois", "Illinois App"],
  },
  {
    stage: "reflect" as const,
    label: "Reflect",
    question: "What have I learned from my experiences?",
    connectedSystems: ["Canvas", "Advising"],
  },
  {
    stage: "communicate" as const,
    label: "Communicate",
    question: "How do I show my skills and growth?",
    connectedSystems: ["Handshake", "Pathway Communities", "Transcript"],
  },
];

const MAJOR_COMPARISONS = [
  {
    id: "finance",
    majorName: "Finance (Current Primary)",
    college: "Gies College of Business",
    totalCredits: 124,
    completedOverlapCredits: 84,
    remainingCoreCourses: ["FIN 412 — Predictive Modeling", "BADM 350 — IT & Strategy", "FIN 461 — Investment Banking"],
    keyPrerequisites: ["FIN 221 (Completed)", "FIN 300 (Completed)", "STAT 107 (Completed)"],
    typicalOutcomes: ["Strategy Consulting", "Corporate Finance", "Asset Management", "Investment Banking"],
    degreeAuditFitNote: "68% complete in Degree Audit. Room for 15 elective credits toward a quantitative minor.",
    relatedPathwaySlug: "business",
  },
  {
    id: "statistics-minor",
    majorName: "Statistics (Minor / Dual Track)",
    college: "College of Liberal Arts & Sciences",
    totalCredits: 21,
    completedOverlapCredits: 9,
    remainingCoreCourses: ["STAT 207 — Data Science Exploration", "STAT 400 — Statistics & Probability I", "STAT 425 — Statistical Modeling"],
    keyPrerequisites: ["MATH 231 (Completed)", "STAT 107 (Completed)"],
    typicalOutcomes: ["Financial Analytics", "Data-Driven Strategy", "Quantitative Research"],
    degreeAuditFitNote: "18 credits overlap with your current Gen Ed & quantitative electives — achievable in 3 semesters without delaying graduation.",
    relatedPathwaySlug: "tech-data",
  },
  {
    id: "informatics-minor",
    majorName: "Informatics (Minor)",
    college: "School of Information Sciences",
    totalCredits: 18,
    completedOverlapCredits: 6,
    remainingCoreCourses: ["INFO 202 — Social Aspects of Info Tech", "INFO 303 — Writing Across Media", "IS 445 — Data Visualization"],
    keyPrerequisites: ["No additional calculus prerequisites required"],
    typicalOutcomes: ["Product Strategy", "Tech Consulting", "UX & Systems Analytics"],
    degreeAuditFitNote: "Flexible studio & project-based coursework; pairs strongly with Gies Disruption Lab projects.",
    relatedPathwaySlug: "tech-data",
  },
  {
    id: "cs-crop-sciences",
    majorName: "CS + Crop Sciences (Cross-College Explore)",
    college: "ACES + Grainger Engineering",
    totalCredits: 126,
    completedOverlapCredits: 42,
    remainingCoreCourses: ["CS 124 / CS 128", "CPSC 265 — Genetic Engineering", "CPSC 444 — Ag Data Analytics"],
    keyPrerequisites: ["CS 124, MATH 221"],
    typicalOutcomes: ["Climate Tech", "AgData Analytics", "Research Park Innovation"],
    degreeAuditFitNote: "Featured in the upcoming Major Shadow session — ideal for cross-college curiosity rather than a late transfer.",
    relatedPathwaySlug: "sustainability-ag",
  },
];

function buildEarlyAlerts(activeSteps: { title: string; deadline: string | null; connectedSystem: string }[]) {
  const alerts = [
    {
      id: "alert-registration",
      title: "Spring 2027 priority registration opens in 19 days — finalize your FIN 412 / STAT 207 plan",
      source: "Degree Audit · Course Explorer",
      timing: "Before Jan 12, 2027",
      severity: "action" as const,
    },
    {
      id: "alert-rso-recruiting",
      title: "EntreCORPS & Illinois Consulting Group spring info sessions open next month",
      source: "OneIllinois",
      timing: "Opens Jan 25, 2027",
      severity: "upcoming" as const,
    },
    {
      id: "alert-advisor-sync",
      title: "Advisor early-alert sync active with Sarah Jenkins (Gies) — zero registration holds",
      source: "Advising Handoff",
      timing: "Up to date",
      severity: "info" as const,
    },
  ];
  if (activeSteps.some((s) => s.title.toLowerCase().includes("disruption lab"))) {
    alerts.push({
      id: "alert-disruption-lab",
      title: "Gies Disruption Lab Spring cohort application closes Feb 02",
      source: "Handshake",
      timing: "Due Feb 02, 2027",
      severity: "upcoming" as const,
    });
  }
  return alerts;
}

router.use(async (_req, _res, next) => {
  await ensureSeedData();
  next();
});

router.get("/profile", async (_req, res): Promise<void> => {
  const [profile] = await db.select().from(studentProfilesTable).limit(1);
  if (!profile) {
    res.status(404).json({ error: "Student profile not found" });
    return;
  }
  res.json(GetStudentProfileResponse.parse(profile));
});

router.patch("/profile", async (req, res): Promise<void> => {
  const parsed = UpdateStudentProfileBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ error: parsed.error.message }, "Invalid profile update");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db.select().from(studentProfilesTable).limit(1);
  if (!existing) {
    res.status(404).json({ error: "Student profile not found" });
    return;
  }

  const [updated] = await db
    .update(studentProfilesTable)
    .set(parsed.data)
    .where(eq(studentProfilesTable.id, existing.id))
    .returning();

  res.json(UpdateStudentProfileResponse.parse(updated));
});

router.get("/experiences", async (_req, res): Promise<void> => {
  const [profile] = await db.select({ id: studentProfilesTable.id }).from(studentProfilesTable).limit(1);
  if (!profile) {
    res.status(404).json({ error: "Student profile not found" });
    return;
  }

  const experiences = await db
    .select()
    .from(experiencesTable)
    .where(eq(experiencesTable.studentProfileId, profile.id))
    .orderBy(desc(experiencesTable.updatedAt), desc(experiencesTable.id));
  res.json(ListExperiencesResponse.parse(experiences));
});

router.post("/experiences", async (req, res): Promise<void> => {
  const parsed = CreateExperienceBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ error: parsed.error.message }, "Invalid experience input");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [profile] = await db.select({ id: studentProfilesTable.id }).from(studentProfilesTable).limit(1);
  if (!profile) {
    res.status(404).json({ error: "Student profile not found" });
    return;
  }

  const [created] = await db
    .insert(experiencesTable)
    .values({ ...parsed.data, studentProfileId: profile.id })
    .returning();
  res.status(201).json(CreateExperienceResponse.parse(created));
});

router.patch("/experiences/:id", async (req, res): Promise<void> => {
  const params = UpdateExperienceParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateExperienceBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ error: parsed.error.message }, "Invalid experience update");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [profile] = await db.select({ id: studentProfilesTable.id }).from(studentProfilesTable).limit(1);
  if (!profile) {
    res.status(404).json({ error: "Student profile not found" });
    return;
  }

  const [updated] = await db
    .update(experiencesTable)
    .set(parsed.data)
    .where(and(eq(experiencesTable.id, params.data.id), eq(experiencesTable.studentProfileId, profile.id)))
    .returning();
  if (!updated) {
    res.status(404).json({ error: "Experience not found" });
    return;
  }
  res.json(UpdateExperienceResponse.parse(updated));
});

router.delete("/experiences/:id", async (req, res): Promise<void> => {
  const params = DeleteExperienceParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [profile] = await db.select({ id: studentProfilesTable.id }).from(studentProfilesTable).limit(1);
  if (!profile) {
    res.status(404).json({ error: "Student profile not found" });
    return;
  }

  const [deleted] = await db
    .delete(experiencesTable)
    .where(and(eq(experiencesTable.id, params.data.id), eq(experiencesTable.studentProfileId, profile.id)))
    .returning();
  if (!deleted) {
    res.status(404).json({ error: "Experience not found" });
    return;
  }
  res.json(DeleteExperienceResponse.parse({ deleted: true }));
});

router.get("/journey/summary", async (_req, res): Promise<void> => {
  const [profile] = await db.select().from(studentProfilesTable).limit(1);
  const steps = await db.select().from(journeyStepsTable);
  const connections = await db.select().from(connectionRequestsTable);
  const resources = await db.select().from(pathwayResourcesTable);

  const stages = STAGE_META.map((meta) => {
    const stageSteps = steps.filter((s) => s.stage === meta.stage);
    return {
      stage: meta.stage,
      label: meta.label,
      question: meta.question,
      totalSteps: stageSteps.length,
      completedSteps: stageSteps.filter((s) => s.status === "completed").length,
      activeSteps: stageSteps.filter((s) => s.status === "active").length,
      connectedSystems: meta.connectedSystems,
    };
  });

  const activeSteps = steps.filter((s) => s.status === "active");
  const payload = {
    currentStage: (profile?.currentStage ?? "decide") as
      | "discover"
      | "decide"
      | "plan"
      | "engage"
      | "reflect"
      | "communicate",
    stages,
    totalCompleted: steps.filter((s) => s.status === "completed").length,
    totalActive: activeSteps.length,
    upcomingDeadlinesCount: activeSteps.filter((s) => Boolean(s.deadline)).length,
    connectionsCount: connections.length,
    savedResourcesCount: resources.filter((r) => r.isSaved).length,
    earlyAlerts: buildEarlyAlerts(activeSteps),
  };

  res.json(GetJourneySummaryResponse.parse(payload));
});

router.get("/journey/steps", async (req, res): Promise<void> => {
  const query = ListJourneyStepsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const conditions = [];
  if (query.data.stage) {
    conditions.push(eq(journeyStepsTable.stage, query.data.stage));
  }
  if (query.data.status) {
    conditions.push(eq(journeyStepsTable.status, query.data.status));
  }

  const steps =
    conditions.length > 0
      ? await db
          .select()
          .from(journeyStepsTable)
          .where(and(...conditions))
          .orderBy(asc(journeyStepsTable.priorityOrder), asc(journeyStepsTable.id))
      : await db
          .select()
          .from(journeyStepsTable)
          .orderBy(asc(journeyStepsTable.priorityOrder), asc(journeyStepsTable.id));

  res.json(ListJourneyStepsResponse.parse(steps));
});

router.post("/journey/steps", async (req, res): Promise<void> => {
  const parsed = CreateJourneyStepBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ error: parsed.error.message }, "Invalid journey step input");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [created] = await db
    .insert(journeyStepsTable)
    .values({
      title: parsed.data.title,
      stage: parsed.data.stage,
      whyFits: parsed.data.whyFits,
      timingLabel: parsed.data.timingLabel,
      deadline: parsed.data.deadline ?? null,
      prerequisites: parsed.data.prerequisites ?? null,
      connectedSystem: parsed.data.connectedSystem,
      systemActionLabel: parsed.data.systemActionLabel ?? `Open in ${parsed.data.connectedSystem}`,
      status: "active",
      priorityOrder: 50,
      category: parsed.data.category ?? "experience",
      relatedPathwaySlug: parsed.data.relatedPathwaySlug ?? null,
      notes: parsed.data.notes ?? null,
    })
    .returning();

  res.status(201).json(CreateJourneyStepResponse.parse(created));
});

router.patch("/journey/steps/:id", async (req, res): Promise<void> => {
  const params = UpdateJourneyStepParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateJourneyStepBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(journeyStepsTable)
    .set(parsed.data)
    .where(eq(journeyStepsTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Journey step not found" });
    return;
  }

  res.json(UpdateJourneyStepResponse.parse(updated));
});

router.delete("/journey/steps/:id", async (req, res): Promise<void> => {
  const params = DeleteJourneyStepParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(journeyStepsTable)
    .where(eq(journeyStepsTable.id, params.data.id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Journey step not found" });
    return;
  }

  res.json(DeleteJourneyStepResponse.parse({ deleted: true }));
});

router.get("/journey/major-comparisons", async (_req, res): Promise<void> => {
  res.json(ListMajorComparisonsResponse.parse(MAJOR_COMPARISONS));
});

router.get("/communities", async (_req, res): Promise<void> => {
  const communities = await db
    .select()
    .from(pathwayCommunitiesTable)
    .orderBy(desc(pathwayCommunitiesTable.isJoined), desc(pathwayCommunitiesTable.memberCount));

  res.json(ListCommunitiesResponse.parse(communities));
});

router.get("/communities/:slug", async (req, res): Promise<void> => {
  const params = GetCommunityDetailParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [community] = await db
    .select()
    .from(pathwayCommunitiesTable)
    .where(eq(pathwayCommunitiesTable.slug, params.data.slug));

  if (!community) {
    res.status(404).json({ error: "Pathway community not found" });
    return;
  }

  const [members, stories, resources] = await Promise.all([
    db
      .select()
      .from(communityMembersTable)
      .where(eq(communityMembersTable.pathwaySlug, params.data.slug))
      .orderBy(asc(communityMembersTable.id)),
    db
      .select()
      .from(pathwayStoriesTable)
      .where(eq(pathwayStoriesTable.pathwaySlug, params.data.slug))
      .orderBy(asc(pathwayStoriesTable.id)),
    db
      .select()
      .from(pathwayResourcesTable)
      .where(eq(pathwayResourcesTable.pathwaySlug, params.data.slug))
      .orderBy(asc(pathwayResourcesTable.id)),
  ]);

  res.json(
    GetCommunityDetailResponse.parse({
      community,
      members,
      stories,
      resources,
    }),
  );
});

router.patch("/communities/:slug/membership", async (req, res): Promise<void> => {
  const params = ToggleCommunityMembershipParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = ToggleCommunityMembershipBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db
    .select()
    .from(pathwayCommunitiesTable)
    .where(eq(pathwayCommunitiesTable.slug, params.data.slug));

  if (!existing) {
    res.status(404).json({ error: "Pathway community not found" });
    return;
  }

  const delta = existing.isJoined === parsed.data.isJoined ? 0 : parsed.data.isJoined ? 1 : -1;
  const [updated] = await db
    .update(pathwayCommunitiesTable)
    .set({
      isJoined: parsed.data.isJoined,
      memberCount: Math.max(0, existing.memberCount + delta),
    })
    .where(eq(pathwayCommunitiesTable.slug, params.data.slug))
    .returning();

  res.json(ToggleCommunityMembershipResponse.parse(updated));
});

router.get("/community-members", async (req, res): Promise<void> => {
  const query = ListCommunityMembersQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const conditions = [];
  if (query.data.pathwaySlug) {
    conditions.push(eq(communityMembersTable.pathwaySlug, query.data.pathwaySlug));
  }
  if (query.data.role) {
    conditions.push(eq(communityMembersTable.role, query.data.role));
  }
  if (query.data.search && query.data.search.trim().length > 0) {
    const pattern = `%${query.data.search.trim()}%`;
    conditions.push(
      or(
        ilike(communityMembersTable.name, pattern),
        ilike(communityMembersTable.headline, pattern),
        ilike(communityMembersTable.major, pattern),
        ilike(communityMembersTable.organization, pattern),
        ilike(communityMembersTable.bio, pattern),
      ),
    );
  }

  const members =
    conditions.length > 0
      ? await db
          .select()
          .from(communityMembersTable)
          .where(and(...conditions))
          .orderBy(asc(communityMembersTable.id))
      : await db.select().from(communityMembersTable).orderBy(asc(communityMembersTable.id));

  res.json(ListCommunityMembersResponse.parse(members));
});

router.patch("/pathway-resources/:id/save", async (req, res): Promise<void> => {
  const params = ToggleResourceSaveParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = ToggleResourceSaveBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(pathwayResourcesTable)
    .set({ isSaved: parsed.data.isSaved })
    .where(eq(pathwayResourcesTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Resource not found" });
    return;
  }

  res.json(ToggleResourceSaveResponse.parse(updated));
});

router.get("/connections", async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(connectionRequestsTable)
    .orderBy(desc(connectionRequestsTable.createdAt));

  res.json(
    ListConnectionsResponse.parse(
      rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() })),
    ),
  );
});

router.post("/connections", async (req, res): Promise<void> => {
  const parsed = CreateConnectionBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ error: parsed.error.message }, "Invalid connection request");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [member] = await db
    .select()
    .from(communityMembersTable)
    .where(eq(communityMembersTable.id, parsed.data.memberId));

  if (!member) {
    res.status(404).json({ error: "Community member not found" });
    return;
  }

  const [created] = await db
    .insert(connectionRequestsTable)
    .values({
      memberId: member.id,
      memberName: member.name,
      memberHeadline: member.headline,
      memberRole: member.role,
      pathwaySlug: member.pathwaySlug,
      requestType: parsed.data.requestType,
      topic: parsed.data.topic,
      message: parsed.data.message,
      shareProfileSummary: parsed.data.shareProfileSummary ?? true,
      requestAdvisorCc: parsed.data.requestAdvisorCc ?? false,
      status: "sent",
      helpfulRating: null,
    })
    .returning();

  res.status(201).json(
    CreateConnectionResponse.parse({
      ...created,
      createdAt: created.createdAt.toISOString(),
    }),
  );
});

router.patch("/connections/:id", async (req, res): Promise<void> => {
  const params = UpdateConnectionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateConnectionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(connectionRequestsTable)
    .set(parsed.data)
    .where(eq(connectionRequestsTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Connection request not found" });
    return;
  }

  res.json(
    UpdateConnectionResponse.parse({
      ...updated,
      createdAt: updated.createdAt.toISOString(),
    }),
  );
});

router.get("/advisor-handoff", async (_req, res): Promise<void> => {
  const [profile] = await db.select().from(studentProfilesTable).limit(1);
  if (!profile) {
    res.status(404).json({ error: "Student profile not found" });
    return;
  }

  const [steps, connections, notes] = await Promise.all([
    db.select().from(journeyStepsTable),
    db.select().from(connectionRequestsTable),
    db.select().from(advisorNotesTable).orderBy(desc(advisorNotesTable.createdAt)),
  ]);

  const activeSteps = steps.filter((s) => s.status === "active");
  const payload = {
    profile,
    activeStepCount: activeSteps.length,
    completedStepCount: steps.filter((s) => s.status === "completed").length,
    recentConnectionsCount: connections.length,
    earlyAlerts: buildEarlyAlerts(activeSteps),
    notes: notes.map((n) => ({ ...n, createdAt: n.createdAt.toISOString() })),
  };

  res.json(GetAdvisorHandoffResponse.parse(payload));
});

router.post("/advisor-handoff/notes", async (req, res): Promise<void> => {
  const parsed = CreateAdvisorNoteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [created] = await db
    .insert(advisorNotesTable)
    .values(parsed.data)
    .returning();

  res.status(201).json(
    CreateAdvisorNoteResponse.parse({
      ...created,
      createdAt: created.createdAt.toISOString(),
    }),
  );
});

export default router;
