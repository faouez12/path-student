import { pgEnum } from "drizzle-orm/pg-core";

export const localeEnum = pgEnum("locale", ["fr", "ar", "en"]);
export const roleEnum = pgEnum("user_role", [
  "student",
  "company",
  "mentor",
  "university_admin",
  "admin",
]);
export const planTierEnum = pgEnum("plan_tier", [
  "free",
  "annual",
  "multi_year",
]);
export const subscriptionStatusEnum = pgEnum("subscription_status", [
  "active",
  "expired",
  "cancelled",
]);
export const academicLevelEnum = pgEnum("academic_level", [
  "bac",
  "l1",
  "l2",
  "l3",
  "master_1",
  "master_2",
  "eng_1",
  "eng_2",
  "eng_3",
  "graduate",
]);
export const skillCategoryEnum = pgEnum("skill_category", [
  "technical",
  "tool",
  "language",
  "soft",
]);
export const workModeEnum = pgEnum("work_mode", [
  "onsite",
  "hybrid",
  "remote",
]);
export const difficultyEnum = pgEnum("difficulty_level", [
  "beginner",
  "intermediate",
  "advanced",
]);
export const verificationStatusEnum = pgEnum("verification_status", [
  "ai_assessed",
  "mentor_verified",
]);
export const questTaskTypeEnum = pgEnum("quest_task_type", [
  "mcq",
  "code_debug",
  "case_study",
  "spreadsheet",
  "short_answer",
  "language",
]);
export const attemptStatusEnum = pgEnum("attempt_status", [
  "in_progress",
  "submitted",
  "expired",
]);
export const courseFormatEnum = pgEnum("course_format", [
  "short",
  "long",
  "certificate",
]);
export const courseSourceEnum = pgEnum("course_source", [
  "manual",
  "youtube",
  "microsoft_learn",
  "udemy",
  "coursera",
  "freecodecamp",
  "uvt_aneti",
  "local_partner",
]);
export const roadmapStatusEnum = pgEnum("roadmap_status", [
  "pending",
  "in_progress",
  "done",
  "retest_pending",
]);
export const applicationStageEnum = pgEnum("application_stage", [
  "applied",
  "shortlisted",
  "interview",
  "intern",
  "hired",
  "rejected",
]);
export const reviewStatusEnum = pgEnum("review_status", [
  "pending",
  "approved",
  "changes_requested",
]);
export const questionStatusEnum = pgEnum("question_status", [
  "open",
  "answered",
]);
export const paymentProviderEnum = pgEnum("payment_provider", [
  "konnect",
  "flouci",
  "clicktopay",
  "manual",
]);
export const paymentPurposeEnum = pgEnum("payment_purpose", [
  "annual_plan",
  "multi_year_plan",
  "micro_pack",
  "sponsored_offer",
  "placement_fee",
]);
export const paymentStatusEnum = pgEnum("payment_status", [
  "pending",
  "completed",
  "failed",
  "refunded",
]);
export const invoiceStatusEnum = pgEnum("invoice_status", [
  "draft",
  "issued",
  "paid",
  "void",
]);
export const examinerModeEnum = pgEnum("examiner_mode", [
  "skill_exam",
  "mock_interview",
]);
export const examinerStatusEnum = pgEnum("examiner_status", [
  "in_progress",
  "completed",
]);
export const interviewSlotStatusEnum = pgEnum("interview_slot_status", [
  "proposed",
  "confirmed",
  "declined",
  "cancelled",
]);
export const opportunityCategoryEnum = pgEnum("opportunity_category", [
  "employment",
  "internship",
  "pfe",
  "apprenticeship",
  "freelance",
  "graduate",
]);
export const opportunitySourceTypeEnum = pgEnum("opportunity_source_type", [
  "api",
  "rss",
  "public_feed",
  "manual",
]);
export const opportunitySourceStatusEnum = pgEnum("opportunity_source_status", [
  "active",
  "needs_key",
  "partner_required",
  "unavailable",
  "disabled",
]);
export const sourceSyncStatusEnum = pgEnum("source_sync_status", [
  "success",
  "partial",
  "failed",
]);
