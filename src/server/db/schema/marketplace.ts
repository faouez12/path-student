import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  real,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import {
  applicationStageEnum,
  interviewSlotStatusEnum,
  opportunityCategoryEnum,
  opportunitySourceStatusEnum,
  opportunitySourceTypeEnum,
  questionStatusEnum,
  reviewStatusEnum,
  sourceSyncStatusEnum,
  workModeEnum,
} from "./enums";
import { fields, skills } from "./taxonomy";
import { companyProfiles, users } from "./users";

export const opportunitySources = pgTable("opportunity_sources", {
  id: uuid("id").defaultRandom().primaryKey(),
  key: text("key").notNull().unique(),
  name: text("name").notNull(),
  baseUrl: text("base_url").notNull(),
  sourceType: opportunitySourceTypeEnum("source_type").notNull().default("api"),
  status: opportunitySourceStatusEnum("status").notNull().default("active"),
  isEnabled: boolean("is_enabled").notNull().default(true),
  requiresKey: boolean("requires_key").notNull().default(false),
  complianceNote: text("compliance_note"),
  lastSyncedAt: timestamp("last_synced_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const sourceSyncLogs = pgTable(
  "source_sync_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sourceId: uuid("source_id")
      .notNull()
      .references(() => opportunitySources.id, { onDelete: "cascade" }),
    status: sourceSyncStatusEnum("status").notNull().default("success"),
    fetchedCount: integer("fetched_count").notNull().default(0),
    insertedCount: integer("inserted_count").notNull().default(0),
    updatedCount: integer("updated_count").notNull().default(0),
    expiredCount: integer("expired_count").notNull().default(0),
    durationMs: integer("duration_ms").notNull().default(0),
    errorMessage: text("error_message"),
    startedAt: timestamp("started_at", { withTimezone: true }).defaultNow().notNull(),
    finishedAt: timestamp("finished_at", { withTimezone: true }),
  },
  (table) => [index("source_sync_logs_source_idx").on(table.sourceId)]
);

export const internships = pgTable(
  "internships",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companyProfiles.id, { onDelete: "cascade" }),
    fieldId: uuid("field_id")
      .notNull()
      .references(() => fields.id, { onDelete: "restrict" }),
    category: opportunityCategoryEnum("category").notNull().default("internship"),
    sourceId: uuid("source_id").references(() => opportunitySources.id, {
      onDelete: "set null",
    }),
    externalId: text("external_id"),
    externalUrl: text("external_url"),
    externalCompanyName: text("external_company_name"),
    contentHash: text("content_hash"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    collectedAt: timestamp("collected_at", { withTimezone: true }),
    title: text("title").notNull(),
    description: text("description").notNull(),
    city: text("city").notNull(),
    workMode: workModeEnum("work_mode").notNull().default("onsite"),
    durationMonths: integer("duration_months").notNull().default(4),
    isPaid: boolean("is_paid").notNull().default(true),
    stipendTnd: integer("stipend_tnd"),
    isSponsored: boolean("is_sponsored").notNull().default(false),
    minReadinessPct: integer("min_readiness_pct").notNull().default(70),
    latitude: real("latitude"),
    longitude: real("longitude"),
    isActive: boolean("is_active").notNull().default(true),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("internships_company_idx").on(table.companyId),
    index("internships_field_idx").on(table.fieldId),
    index("internships_city_idx").on(table.city),
    index("internships_source_idx").on(table.sourceId),
    index("internships_hash_idx").on(table.contentHash),
    uniqueIndex("internships_source_external_idx").on(table.sourceId, table.externalId),
  ]
);

export const internshipSkills = pgTable(
  "internship_skills",
  {
    internshipId: uuid("internship_id")
      .notNull()
      .references(() => internships.id, { onDelete: "cascade" }),
    skillId: uuid("skill_id")
      .notNull()
      .references(() => skills.id, { onDelete: "cascade" }),
    requiredLevel: integer("required_level").notNull().default(2),
    weight: integer("weight").notNull().default(1),
  },
  (table) => [primaryKey({ columns: [table.internshipId, table.skillId] })]
);

export const applications = pgTable(
  "applications",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    internshipId: uuid("internship_id")
      .notNull()
      .references(() => internships.id, { onDelete: "cascade" }),
    studentUserId: text("student_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    stage: applicationStageEnum("stage").notNull().default("applied"),
    matchScorePct: integer("match_score_pct").notNull().default(0),
    readinessPctSnapshot: integer("readiness_pct_snapshot").notNull().default(0),
    isPriority: boolean("is_priority").notNull().default(false),
    profileSnapshot: jsonb("profile_snapshot").$type<Record<string, unknown>>().notNull(),
    appliedAt: timestamp("applied_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("applications_unique_idx").on(table.internshipId, table.studentUserId),
    index("applications_student_idx").on(table.studentUserId),
  ]
);

export const mentorReviews = pgTable(
  "mentor_reviews",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    studentUserId: text("student_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    skillId: uuid("skill_id")
      .notNull()
      .references(() => skills.id, { onDelete: "cascade" }),
    mentorUserId: text("mentor_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    projectTitle: text("project_title").notNull(),
    projectUrl: text("project_url"),
    artifactKey: text("artifact_key"),
    studentNotes: text("student_notes"),
    status: reviewStatusEnum("status").notNull().default("pending"),
    awardedLevel: integer("awarded_level"),
    mentorFeedback: text("mentor_feedback"),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("mentor_reviews_student_idx").on(table.studentUserId),
    index("mentor_reviews_status_idx").on(table.status),
  ]
);

export const mentorQuestions = pgTable(
  "mentor_questions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    studentUserId: text("student_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    skillId: uuid("skill_id").references(() => skills.id, { onDelete: "set null" }),
    mentorUserId: text("mentor_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    questionText: text("question_text").notNull(),
    answerText: text("answer_text"),
    status: questionStatusEnum("status").notNull().default("open"),
    answeredAt: timestamp("answered_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("mentor_questions_student_idx").on(table.studentUserId)]
);

export const jobSimulations = pgTable(
  "job_simulations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companyProfiles.id, { onDelete: "cascade" }),
    fieldId: uuid("field_id")
      .notNull()
      .references(() => fields.id, { onDelete: "restrict" }),
    skillId: uuid("skill_id")
      .notNull()
      .references(() => skills.id, { onDelete: "restrict" }),
    title: text("title").notNull(),
    description: text("description").notNull(),
    briefPayload: jsonb("brief_payload")
      .$type<{ tasks: string[]; expectedDeliverable: string }>()
      .notNull(),
    estimatedHours: integer("estimated_hours").notNull().default(3),
    badgeLabel: text("badge_label").notNull(),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("job_simulations_company_idx").on(table.companyId),
    index("job_simulations_field_idx").on(table.fieldId),
  ]
);

export const simulationSubmissions = pgTable(
  "simulation_submissions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    simulationId: uuid("simulation_id")
      .notNull()
      .references(() => jobSimulations.id, { onDelete: "cascade" }),
    studentUserId: text("student_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    submissionText: text("submission_text").notNull(),
    artifactUrl: text("artifact_url"),
    scorePct: integer("score_pct").notNull().default(0),
    badgeAwarded: boolean("badge_awarded").notNull().default(false),
    feedback: text("feedback").notNull(),
    submittedAt: timestamp("submitted_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("simulation_submissions_unique_idx").on(
      table.simulationId,
      table.studentUserId
    ),
  ]
);

export const applicationMessages = pgTable(
  "application_messages",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    applicationId: uuid("application_id")
      .notNull()
      .references(() => applications.id, { onDelete: "cascade" }),
    senderUserId: text("sender_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    messageText: text("message_text").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("application_messages_app_idx").on(table.applicationId)]
);

export const savedOpportunities = pgTable(
  "saved_opportunities",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    internshipId: uuid("internship_id")
      .notNull()
      .references(() => internships.id, { onDelete: "cascade" }),
    savedAt: timestamp("saved_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.internshipId] })]
);

export type MatchBreakdown = {
  technicalSkills: number;
  portfolioProjects: number;
  education: number;
  experience: number;
  softSkills: number;
  locationAvailability: number;
};

export const opportunityRecommendations = pgTable(
  "opportunity_recommendations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    internshipId: uuid("internship_id")
      .notNull()
      .references(() => internships.id, { onDelete: "cascade" }),
    overallScore: integer("overall_score").notNull().default(0),
    breakdown: jsonb("breakdown").$type<MatchBreakdown>().notNull(),
    matchingSkills: jsonb("matching_skills").$type<string[]>().notNull().default([]),
    missingSkills: jsonb("missing_skills").$type<string[]>().notNull().default([]),
    reasons: jsonb("reasons").$type<string[]>().notNull().default([]),
    concerns: jsonb("concerns").$type<string[]>().notNull().default([]),
    notifiedAt: timestamp("notified_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("opportunity_recommendations_unique_idx").on(
      table.userId,
      table.internshipId
    ),
    index("opportunity_recommendations_user_idx").on(table.userId),
  ]
);

export const interviewSlots = pgTable(
  "interview_slots",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    applicationId: uuid("application_id")
      .notNull()
      .references(() => applications.id, { onDelete: "cascade" }),
    proposedByUserId: text("proposed_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
    meetingUrl: text("meeting_url"),
    location: text("location"),
    status: interviewSlotStatusEnum("status").notNull().default("proposed"),
    confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("interview_slots_app_idx").on(table.applicationId)]
);
