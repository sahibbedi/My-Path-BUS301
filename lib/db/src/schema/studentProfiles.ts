import { pgTable, serial, text, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const studentProfilesTable = pgTable("student_profiles", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  initials: text("initials").notNull(),
  email: text("email").notNull(),
  classYear: text("class_year").notNull(),
  major: text("major").notNull(),
  secondaryInterest: text("secondary_interest").notNull(),
  currentStage: text("current_stage").notNull().default("decide"),
  interests: text("interests").array().notNull().default([]),
  goals: text("goals").array().notNull().default([]),
  uncertainties: text("uncertainties").array().notNull().default([]),
  advisorName: text("advisor_name").notNull(),
  advisorCollege: text("advisor_college").notNull(),
  advisorEmail: text("advisor_email").notNull(),
  privacyShareProgressWithAdvisor: boolean("privacy_share_progress_with_advisor")
    .notNull()
    .default(true),
  privacyShowProfileInCommunities: boolean("privacy_show_profile_in_communities")
    .notNull()
    .default(true),
  privacyAllowPeerMessages: boolean("privacy_allow_peer_messages")
    .notNull()
    .default(true),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const insertStudentProfileSchema = createInsertSchema(studentProfilesTable).omit({
  id: true,
  updatedAt: true,
});
export type InsertStudentProfile = z.infer<typeof insertStudentProfileSchema>;
export type StudentProfileRow = typeof studentProfilesTable.$inferSelect;
