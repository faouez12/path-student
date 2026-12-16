import { and, eq, gt, lte } from "drizzle-orm";
import { getDb } from "@/server/db";
import { notificationLogs, studentProfiles, users } from "@/server/db/schema";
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
  const db = getDb();
  await db.insert(notificationLogs).values({
    userId: data.userId,
    channel: "email",
    templateKey: "seven_day_nudge",
    status: "sent",
    sentAt: new Date(),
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
