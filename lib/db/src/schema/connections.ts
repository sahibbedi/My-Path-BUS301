import { pgTable, serial, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const connectionRequestsTable = pgTable("connection_requests", {
  id: serial("id").primaryKey(),
  memberId: integer("member_id").notNull(),
  memberName: text("member_name").notNull(),
  memberHeadline: text("member_headline").notNull(),
  memberRole: text("member_role").notNull(),
  pathwaySlug: text("pathway_slug").notNull(),
  requestType: text("request_type").notNull(),
  topic: text("topic").notNull(),
  message: text("message").notNull(),
  shareProfileSummary: boolean("share_profile_summary").notNull().default(true),
  requestAdvisorCc: boolean("request_advisor_cc").notNull().default(false),
  status: text("status").notNull().default("sent"),
  helpfulRating: integer("helpful_rating"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const advisorNotesTable = pgTable("advisor_notes", {
  id: serial("id").primaryKey(),
  topic: text("topic").notNull(),
  details: text("details").notNull(),
  linkedStage: text("linked_stage").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertConnectionRequestSchema = createInsertSchema(connectionRequestsTable).omit({
  id: true,
  createdAt: true,
});
export const insertAdvisorNoteSchema = createInsertSchema(advisorNotesTable).omit({
  id: true,
  createdAt: true,
});

export type ConnectionRequestRow = typeof connectionRequestsTable.$inferSelect;
export type AdvisorNoteRow = typeof advisorNotesTable.$inferSelect;
