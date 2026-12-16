import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import {
  attemptStatusEnum,
  courseFormatEnum,
  localeEnum,
  questTaskTypeEnum,
  roadmapStatusEnum,
  verificationStatusEnum,
} from "./enums";
import { fields, jobs, skills } from "./taxonomy";
import { users } from "./users";

export const quests = pgTable(
  "quests",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    fieldId: uuid("field_id")
      .notNull()
      .references(() => fields.id, { onDelete: "cascade" }),
    skillId: uuid("skill_id")
      .notNull()
      .references(() => skills.id, { onDelete: "cascade" }),
    slug: text("slug").notNull().unique(),
    titleFr: text("title_fr").notNull(),
    titleEn: text("title_en").notNull(),
    titleAr: text("title_ar").notNull(),
    targetLevel: integer("target_level").notNull().default(1), // 1..5
    xpReward: integer("xp_reward").notNull().default(50),
    estimatedMinutes: integer("estimated_minutes").notNull().default(10),
    isDemo: boolean("is_demo").notNull().default(false),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("quests_field_idx").on(table.fieldId),
    index("quests_skill_idx").on(table.skillId),
  ]
);

export const questTasks = pgTable(
  "quest_tasks",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    questId: uuid("quest_id")
      .notNull()
      .references(() => quests.id, { onDelete: "cascade" }),
    taskType: questTaskTypeEnum("task_type").notNull(),
    promptFr: text("prompt_fr").notNull(),
    promptEn: text("prompt_en").notNull(),
    promptAr: text("prompt_ar").notNull(),
    payload: jsonb("payload").$type<Record<string, unknown>>().notNull(),
    rubric: jsonb("rubric").$type<Record<string, unknown>>().notNull(),
    timeLimitSeconds: integer("time_limit_seconds").notNull().default(180),
    maxScore: integer("max_score").notNull().default(20),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("quest_tasks_quest_idx").on(table.questId)]
);

export const questAttempts = pgTable(
  "quest_attempts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    questId: uuid("quest_id")
      .notNull()
      .references(() => quests.id, { onDelete: "cascade" }),
    status: attemptStatusEnum("status").notNull().default("in_progress"),
    totalScore: integer("total_score").notNull().default(0),
    maxScore: integer("max_score").notNull().default(100),
    xpAwarded: integer("xp_awarded").notNull().default(0),
    startedAt: timestamp("started_at", { withTimezone: true }).defaultNow().notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    submittedAt: timestamp("submitted_at", { withTimezone: true }),
  },
  (table) => [
    index("quest_attempts_user_idx").on(table.userId),
    index("quest_attempts_quest_idx").on(table.questId),
  ]
);

export const taskSubmissions = pgTable(
  "task_submissions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    attemptId: uuid("attempt_id")
      .notNull()
      .references(() => questAttempts.id, { onDelete: "cascade" }),
    taskId: uuid("task_id")
      .notNull()
      .references(() => questTasks.id, { onDelete: "cascade" }),
    answerPayload: jsonb("answer_payload").$type<Record<string, unknown>>().notNull(),
    score: integer("score").notNull().default(0),
    aiFeedbackFr: text("ai_feedback_fr"),
    aiFeedbackEn: text("ai_feedback_en"),
    aiFeedbackAr: text("ai_feedback_ar"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("task_submissions_attempt_idx").on(table.attemptId)]
);

export const userSkillScores = pgTable(
  "user_skill_scores",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    skillId: uuid("skill_id")
      .notNull()
      .references(() => skills.id, { onDelete: "cascade" }),
    achievedLevel: integer("achieved_level").notNull().default(0), // 0..5
    scorePct: integer("score_pct").notNull().default(0), // 0..100
    verificationStatus: verificationStatusEnum("verification_status")
      .notNull()
      .default("ai_assessed"),
    lastAssessedAt: timestamp("last_assessed_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("user_skill_scores_unique_idx").on(table.userId, table.skillId),
  ]
);

export const skillScoreHistory = pgTable(
  "skill_score_history",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    skillId: uuid("skill_id")
      .notNull()
      .references(() => skills.id, { onDelete: "cascade" }),
    achievedLevel: integer("achieved_level").notNull(),
    scorePct: integer("score_pct").notNull(),
    verificationStatus: verificationStatusEnum("verification_status").notNull(),
    academicYear: text("academic_year").notNull(), // e.g. '2026-2027'
    recordedAt: timestamp("recorded_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("skill_history_user_idx").on(table.userId)]
);

export const courses = pgTable(
  "courses",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    skillId: uuid("skill_id")
      .notNull()
      .references(() => skills.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    provider: text("provider").notNull(),
    url: text("url").notNull(),
    format: courseFormatEnum("format").notNull().default("short"),
    durationWeeks: integer("duration_weeks").notNull().default(2),
    isFree: boolean("is_free").notNull().default(true),
    priceTnd: integer("price_tnd").notNull().default(0),
    language: localeEnum("language").notNull().default("en"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("courses_skill_idx").on(table.skillId)]
);

export const roadmapItems = pgTable(
  "roadmap_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    jobId: uuid("job_id")
      .notNull()
      .references(() => jobs.id, { onDelete: "cascade" }),
    skillId: uuid("skill_id")
      .notNull()
      .references(() => skills.id, { onDelete: "cascade" }),
    courseId: uuid("course_id").references(() => courses.id, { onDelete: "set null" }),
    academicYear: integer("academic_year").notNull().default(1),
    semester: integer("semester").notNull().default(1),
    status: roadmapStatusEnum("status").notNull().default("pending"),
    sortOrder: integer("sort_order").notNull().default(0),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("roadmap_items_user_idx").on(table.userId)]
);
