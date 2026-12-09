import { boolean, date, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { studentProfilesTable } from "./studentProfiles";

export const experiencesTable = pgTable("experiences", {
  id: serial("id").primaryKey(),
  studentProfileId: integer("student_profile_id")
    .notNull()
    .references(() => studentProfilesTable.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  category: text("category").notNull(),
  organization: text("organization").notNull().default(""),
  startDate: date("start_date", { mode: "string" }),
  endDate: date("end_date", { mode: "string" }),
  skills: text("skills").array().notNull().default([]),
  reflection: text("reflection").notNull().default(""),
  includeInStory: boolean("include_in_story").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const insertExperienceSchema = createInsertSchema(experiencesTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertExperience = z.infer<typeof insertExperienceSchema>;
export type ExperienceRow = typeof experiencesTable.$inferSelect;
