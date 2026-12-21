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
import {
  academicLevelEnum,
  localeEnum,
  planTierEnum,
  roleEnum,
  subscriptionStatusEnum,
} from "./enums";
import { fields, jobs } from "./taxonomy";

/**
 * Core user account table compatible with Better Auth + platform RBAC.
 */
export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  role: roleEnum("role").notNull().default("student"),
  preferredLocale: localeEnum("preferred_locale").notNull().default("fr"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const sessions = pgTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    token: text("token").notNull().unique(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("sessions_user_idx").on(table.userId)]
);

export const accounts = pgTable(
  "accounts",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("accounts_user_idx").on(table.userId)]
);

export const verifications = pgTable("verifications", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const studentProfiles = pgTable(
  "student_profiles",
  {
    userId: text("user_id")
      .primaryKey()
      .references(() => users.id, { onDelete: "cascade" }),
    country: text("country").notNull().default("TN"),
    city: text("city"),
    governorate: text("governorate"),
    delegation: text("delegation"),
    academicLevel: academicLevelEnum("academic_level").notNull().default("l2"),
    university: text("university"),
    diplomaTitle: text("diploma_title"),
    specialty: text("specialty"),
    graduationYear: integer("graduation_year"),
    fieldId: uuid("field_id").references(() => fields.id, { onDelete: "set null" }),
    dreamJobId: uuid("dream_job_id").references(() => jobs.id, { onDelete: "set null" }),
    interests: jsonb("interests").$type<string[]>().notNull().default([]),
    languages: jsonb("languages")
      .$type<Array<{ code: string; level: string }>>()
      .notNull()
      .default([]),
    formations: jsonb("formations")
      .$type<Array<{ title: string; provider: string; year?: string; proofUrl?: string }>>()
      .notNull()
      .default([]),
    experiences: jsonb("experiences")
      .$type<Array<{ role: string; company: string; duration: string; description?: string }>>()
      .notNull()
      .default([]),
    preferredContractTypes: jsonb("preferred_contract_types")
      .$type<string[]>()
      .notNull()
      .default([]),
    sivpEligible: boolean("sivp_eligible").notNull().default(false),
    workModePreference: text("work_mode_preference").notNull().default("any"),
    githubUrl: text("github_url"),
    linkedinUrl: text("linkedin_url"),
    xp: integer("xp").notNull().default(0),
    streakDays: integer("streak_days").notNull().default(0),
    publicSlug: text("public_slug").unique(),
    isPublicProfile: boolean("is_public_profile").notNull().default(true),
    discoverableByCompanies: boolean("discoverable_by_companies").notNull().default(false),
    jobAlertFrequency: text("job_alert_frequency").notNull().default("weekly"),
    jobAlertMinScore: integer("job_alert_min_score").notNull().default(70),
    cvObjectKey: text("cv_object_key"),
    lastActivityAt: timestamp("last_activity_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    onboardingCompleted: boolean("onboarding_completed").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("student_profiles_field_idx").on(table.fieldId),
    index("student_profiles_job_idx").on(table.dreamJobId),
  ]
);

export const companyProfiles = pgTable("company_profiles", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  companyName: text("company_name").notNull(),
  slug: text("slug").notNull().unique(),
  industry: text("industry").notNull(),
  city: text("city").notNull(),
  website: text("website"),
  logoKey: text("logo_key"),
  applicationMessage: text("application_message"),
  isVerifiedPartner: boolean("is_verified_partner").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const mentorProfiles = pgTable("mentor_profiles", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  headline: text("headline").notNull(),
  yearsExperience: integer("years_experience").notNull().default(3),
  specialties: jsonb("specialties").$type<string[]>().notNull().default([]),
  languages: jsonb("languages").$type<string[]>().notNull().default(["fr", "en"]),
  portfolioUrl: text("portfolio_url"),
  experienceNote: text("experience_note"),
  diplomaKeys: jsonb("diploma_keys").$type<string[]>().notNull().default([]),
  isVerified: boolean("is_verified").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const subscriptions = pgTable(
  "subscriptions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    planTier: planTierEnum("plan_tier").notNull().default("free"),
    status: subscriptionStatusEnum("status").notNull().default("active"),
    packCode: text("pack_code"), // e.g. 'pfe_prep', 'mock_interview'
    startsAt: timestamp("starts_at", { withTimezone: true }).defaultNow().notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("subscriptions_user_idx").on(table.userId)]
);

export const universities = pgTable("universities", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  city: text("city").notNull(),
  adminUserId: text("admin_user_id").references(() => users.id, {
    onDelete: "set null",
  }),
  licenseSeats: integer("license_seats").notNull().default(200),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const universityMemberships = pgTable(
  "university_memberships",
  {
    universityId: uuid("university_id")
      .notNull()
      .references(() => universities.id, { onDelete: "cascade" }),
    studentUserId: text("student_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    cohortYear: text("cohort_year").notNull(),
    department: text("department").notNull().default("General"),
    joinedAt: timestamp("joined_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [primaryKey({ columns: [table.universityId, table.studentUserId] })]
);
