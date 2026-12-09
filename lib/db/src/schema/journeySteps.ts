import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const journeyStepsTable = pgTable("journey_steps", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  stage: text("stage").notNull(),
  whyFits: text("why_fits").notNull(),
  timingLabel: text("timing_label").notNull(),
  deadline: text("deadline"),
  prerequisites: text("prerequisites"),
  connectedSystem: text("connected_system").notNull(),
  systemActionLabel: text("system_action_label").notNull(),
  status: text("status").notNull().default("active"),
  priorityOrder: integer("priority_order").notNull().default(10),
  category: text("category").notNull().default("academics"),
  relatedPathwaySlug: text("related_pathway_slug"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const insertJourneyStepSchema = createInsertSchema(journeyStepsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertJourneyStep = z.infer<typeof insertJourneyStepSchema>;
export type JourneyStepRow = typeof journeyStepsTable.$inferSelect;
