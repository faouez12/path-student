import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { difficultyEnum, skillCategoryEnum, workModeEnum } from "./enums";

export type LocalizedSteps = {
  fr: string[];
  en: string[];
  ar: string[];
};

export const fields = pgTable("fields", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  nameFr: text("name_fr").notNull(),
  nameEn: text("name_en").notNull(),
  nameAr: text("name_ar").notNull(),
  descriptionFr: text("description_fr").notNull(),
  descriptionEn: text("description_en").notNull(),
  descriptionAr: text("description_ar").notNull(),
  escoUri: text("esco_uri"),
  aliases: jsonb("aliases").$type<string[]>().notNull().default([]),
  isActive: boolean("is_active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const jobs = pgTable(
  "jobs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    fieldId: uuid("field_id")
      .notNull()
      .references(() => fields.id, { onDelete: "restrict" }),
    slug: text("slug").notNull().unique(),
    titleFr: text("title_fr").notNull(),
    titleEn: text("title_en").notNull(),
    titleAr: text("title_ar").notNull(),
    summaryFr: text("summary_fr").notNull(),
    summaryEn: text("summary_en").notNull(),
    summaryAr: text("summary_ar").notNull(),
    dailyTasks: jsonb("daily_tasks").$type<LocalizedSteps>().notNull(),
    salaryMinTnd: integer("salary_min_tnd").notNull(),
    salaryMaxTnd: integer("salary_max_tnd").notNull(),
    demandScore: integer("demand_score").notNull().default(70),
    workMode: workModeEnum("work_mode").notNull().default("hybrid"),
    difficulty: difficultyEnum("difficulty").notNull().default("beginner"),
    countryFocus: text("country_focus").notNull().default("TN"),
    escoUri: text("esco_uri"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("jobs_field_idx").on(table.fieldId)]
);

export const jobBackups = pgTable(
  "job_backups",
  {
    jobId: uuid("job_id")
      .notNull()
      .references(() => jobs.id, { onDelete: "cascade" }),
    backupJobId: uuid("backup_job_id")
      .notNull()
      .references(() => jobs.id, { onDelete: "cascade" }),
    reasonFr: text("reason_fr").notNull(),
    reasonEn: text("reason_en").notNull(),
    reasonAr: text("reason_ar").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [primaryKey({ columns: [table.jobId, table.backupJobId] })]
);

export const skills = pgTable("skills", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  category: skillCategoryEnum("category").notNull(),
  nameFr: text("name_fr").notNull(),
  nameEn: text("name_en").notNull(),
  nameAr: text("name_ar").notNull(),
  descriptionFr: text("description_fr").notNull(),
  descriptionEn: text("description_en").notNull(),
  descriptionAr: text("description_ar").notNull(),
  escoUri: text("esco_uri"),
  aliases: jsonb("aliases").$type<string[]>().notNull().default([]),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const jobSkills = pgTable(
  "job_skills",
  {
    jobId: uuid("job_id")
      .notNull()
      .references(() => jobs.id, { onDelete: "cascade" }),
    skillId: uuid("skill_id")
      .notNull()
      .references(() => skills.id, { onDelete: "cascade" }),
    requiredLevel: integer("required_level").notNull(), // 1..5
    weight: integer("weight").notNull().default(1), // 1..10
    isCore: boolean("is_core").notNull().default(true),
  },
  (table) => [
    primaryKey({ columns: [table.jobId, table.skillId] }),
    index("job_skills_skill_idx").on(table.skillId),
  ]
);
