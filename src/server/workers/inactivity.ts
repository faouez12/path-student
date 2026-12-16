import { and, eq, gt, lte } from "drizzle-orm";
import { getDb } from "@/server/db";
import { notificationLogs, studentProfiles, users } from "@/server/db/schema";
import { createUserNotification } from "@/server/services/notifications";
import { enqueueInactivityNudge, type NudgeJobData } from "./queues";

/**
 * Finds active students with >= 7 days of inactivity who haven't been nudged recently.
 */
export async function findInactiveStudentsForNudge(
  inactivityDays = 7
): Promise<NudgeJobData[]> {
  const db = getDb();
  const cutoff = new Date(Date.now() - inactivityDays * 86_400_000);

  const candidates = await db
    .select({
      userId: users.id,
      email: users.email,
      name: users.name,
      preferredLocale: users.preferredLocale,
    })
    .from(studentProfiles)
    .innerJoin(users, eq(studentProfiles.userId, users.id))
    .where(
      and(
        eq(users.isActive, true),
        eq(users.role, "student"),
        lte(studentProfiles.lastActivityAt, cutoff)
      )
    );

  if (candidates.length === 0) {
    return [];
  }

  const recentNudges = await db
    .select({ userId: notificationLogs.userId })
    .from(notificationLogs)
    .where(
      and(
        eq(notificationLogs.templateKey, "seven_day_nudge"),
        gt(notificationLogs.sentAt, cutoff)
      )
    );

  const recentlyNudgedIds = new Set(recentNudges.map((n) => n.userId));
  return candidates.filter((c) => !recentlyNudgedIds.has(c.userId));
}

/**
 * Processes a single inactivity nudge job and records delivery in notification_logs.
 */
export async function processNudgeJob(data: NudgeJobData): Promise<void> {
  await createUserNotification({
    userId: data.userId,
    type: "seven_day_nudge",
    title:
      data.preferredLocale === "fr"
        ? "Votre prochaine quête dure 10 min"
        : data.preferredLocale === "ar"
        ? "مهمتك القادمة تستغرق 10 دقائق فقط"
        : "Your next quest is 10 min",
    body:
      data.preferredLocale === "fr"
        ? "Continuez votre progression et augmentez votre score de préparation."
        : data.preferredLocale === "ar"
        ? "واصل التقدم وارفع نسبة جاهزيتك للتدريب."
        : "Keep your learning streak alive and boost your readiness score.",
    actionUrl: "/dashboard",
    email: data.email,
    templateKey: "seven_day_nudge",
  });
}

/**
 * Scans inactive students and enqueues BullMQ nudge jobs.
 */
export async function scheduleInactivityNudges(inactivityDays = 7): Promise<number> {
  const targets = await findInactiveStudentsForNudge(inactivityDays);
  for (const target of targets) {
    await enqueueInactivityNudge(target);
  }
  return targets.length;
}
