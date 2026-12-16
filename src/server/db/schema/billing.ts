import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import {
  invoiceStatusEnum,
  paymentProviderEnum,
  paymentPurposeEnum,
  paymentStatusEnum,
} from "./enums";
import { applications, mentorReviews } from "./marketplace";
import { companyProfiles, users } from "./users";

export const aiPrompts = pgTable("ai_prompts", {
  id: uuid("id").defaultRandom().primaryKey(),
  key: text("key").notNull().unique(), // e.g. 'quest_code_debug_grader'
  version: integer("version").notNull().default(1),
  systemPrompt: text("system_prompt").notNull(),
  rubricSchema: jsonb("rubric_schema").$type<Record<string, unknown>>().notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const paymentTransactions = pgTable(
  "payment_transactions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
    companyId: uuid("company_id").references(() => companyProfiles.id, {
      onDelete: "set null",
    }),
    provider: paymentProviderEnum("provider").notNull(),
    externalRef: text("external_ref").unique(),
    idempotencyKey: text("idempotency_key").notNull().unique(),
    amountMillimes: integer("amount_millimes").notNull(), // TND stored in millimes (1 TND = 1000)
    currency: text("currency").notNull().default("TND"),
    purpose: paymentPurposeEnum("purpose").notNull(),
    status: paymentStatusEnum("status").notNull().default("pending"),
    metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({}),
    verifiedAt: timestamp("verified_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("payment_tx_user_idx").on(table.userId),
    index("payment_tx_company_idx").on(table.companyId),
  ]
);

export const companyInvoices = pgTable(
  "company_invoices",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companyProfiles.id, { onDelete: "cascade" }),
    applicationId: uuid("application_id").references(() => applications.id, {
      onDelete: "set null",
    }),
    amountMillimes: integer("amount_millimes").notNull(),
    currency: text("currency").notNull().default("TND"),
    status: invoiceStatusEnum("status").notNull().default("draft"),
    issuedAt: timestamp("issued_at", { withTimezone: true }).defaultNow().notNull(),
    paidAt: timestamp("paid_at", { withTimezone: true }),
  },
  (table) => [index("company_invoices_company_idx").on(table.companyId)]
);

export const analyticsEvents = pgTable(
  "analytics_events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
    sessionId: text("session_id"),
    eventName: text("event_name").notNull(),
    screen: text("screen").notNull(),
    properties: jsonb("properties").$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("analytics_events_name_idx").on(table.eventName),
    index("analytics_events_created_idx").on(table.createdAt),
  ]
);

export const notificationLogs = pgTable(
  "notification_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    channel: text("channel").notNull(), // 'email' | 'in_app'
    templateKey: text("template_key").notNull(),
    status: text("status").notNull(), // 'queued' | 'sent' | 'failed'
    errorMessage: text("error_message"),
    sentAt: timestamp("sent_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("notification_logs_user_idx").on(table.userId)]
);

export const notifications = pgTable(
  "notifications",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").notNull(), // 'mentor_review' | 'interview_invite' | 'stage_update' | 'seven_day_nudge' | 'message'
    title: text("title").notNull(),
    body: text("body").notNull(),
    actionUrl: text("action_url"),
    isRead: boolean("is_read").notNull().default(false),
    readAt: timestamp("read_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("notifications_user_read_idx").on(table.userId, table.isRead)]
);

export const mentorPayoutLedger = pgTable(
  "mentor_payout_ledger",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    mentorUserId: text("mentor_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    reviewId: uuid("review_id")
      .notNull()
      .unique()
      .references(() => mentorReviews.id, { onDelete: "cascade" }),
    amountMillimes: integer("amount_millimes").notNull().default(15_000),
    currency: text("currency").notNull().default("TND"),
    status: text("status").notNull().default("pending"), // 'pending' | 'paid'
    paidAt: timestamp("paid_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("mentor_payout_mentor_idx").on(table.mentorUserId)]
);
