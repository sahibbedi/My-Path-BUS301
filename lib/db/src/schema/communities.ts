import { pgTable, serial, text, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const pathwayCommunitiesTable = pgTable("pathway_communities", {
  slug: text("slug").primaryKey(),
  name: text("name").notNull(),
  tagline: text("tagline").notNull(),
  description: text("description").notNull(),
  memberCount: integer("member_count").notNull().default(0),
  alumniCount: integer("alumni_count").notNull().default(0),
  activeEventsCount: integer("active_events_count").notNull().default(0),
  featuredMajors: text("featured_majors").array().notNull().default([]),
  isJoined: boolean("is_joined").notNull().default(false),
});

export const communityMembersTable = pgTable("community_members", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  initials: text("initials").notNull(),
  role: text("role").notNull(),
  headline: text("headline").notNull(),
  major: text("major").notNull(),
  organization: text("organization").notNull(),
  location: text("location").notNull(),
  classYear: text("class_year").notNull(),
  pathwaySlug: text("pathway_slug").notNull(),
  bio: text("bio").notNull(),
  topics: text("topics").array().notNull().default([]),
  verified: boolean("verified").notNull().default(true),
  responseTime: text("response_time").notNull().default("Usually replies in 2 days"),
});

export const pathwayStoriesTable = pgTable("pathway_stories", {
  id: serial("id").primaryKey(),
  pathwaySlug: text("pathway_slug").notNull(),
  authorName: text("author_name").notNull(),
  authorRole: text("author_role").notNull(),
  authorPath: text("author_path").notNull(),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  keyTakeaway: text("key_takeaway").notNull(),
  stageHighlight: text("stage_highlight").notNull(),
});

export const pathwayResourcesTable = pgTable("pathway_resources", {
  id: serial("id").primaryKey(),
  pathwaySlug: text("pathway_slug").notNull(),
  resourceType: text("resource_type").notNull(),
  title: text("title").notNull(),
  subtitle: text("subtitle").notNull(),
  sourceSystem: text("source_system").notNull(),
  timing: text("timing").notNull(),
  tags: text("tags").array().notNull().default([]),
  isSaved: boolean("is_saved").notNull().default(false),
});

export const insertCommunitySchema = createInsertSchema(pathwayCommunitiesTable);
export const insertMemberSchema = createInsertSchema(communityMembersTable).omit({ id: true });
export const insertStorySchema = createInsertSchema(pathwayStoriesTable).omit({ id: true });
export const insertResourceSchema = createInsertSchema(pathwayResourcesTable).omit({ id: true });

export type PathwayCommunityRow = typeof pathwayCommunitiesTable.$inferSelect;
export type CommunityMemberRow = typeof communityMembersTable.$inferSelect;
export type PathwayStoryRow = typeof pathwayStoriesTable.$inferSelect;
export type PathwayResourceRow = typeof pathwayResourcesTable.$inferSelect;
