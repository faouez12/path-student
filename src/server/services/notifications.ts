import { getDb } from "@/server/db";
import { notificationLogs, notifications } from "@/server/db/schema";
import { sendPlatformEmail } from "./mailer";

export type NotificationType =
  | "mentor_review"
  | "interview_invite"
  | "stage_update"
  | "seven_day_nudge"
  | "message"
  | "opportunity_match";

/**
 * Creates an in-app notification and optionally sends a transactional email.
 */
export async function createUserNotification(params: {
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  actionUrl?: string;
  email?: string;
  templateKey?: string;
}) {
  const db = getDb();

  const [notification] = await db
    .insert(notifications)
    .values({
      userId: params.userId,
      type: params.type,
      title: params.title,
      body: params.body,
      actionUrl: params.actionUrl ?? null,
    })
    .returning();

  if (params.email) {
    const result = await sendPlatformEmail({
      to: params.email,
      subject: params.title,
      text: params.body,
    });

    await db.insert(notificationLogs).values({
      userId: params.userId,
      channel: "email",
      templateKey: params.templateKey ?? params.type,
      status: result.delivered ? "sent" : "failed",
      errorMessage: result.error ?? null,
    });
  }

  return notification;
}
