import { Queue } from "bullmq";
import { createRedisClient } from "@/server/redis";

export type NudgeJobData = {
  userId: string;
  email: string;
  name: string;
  preferredLocale: "fr" | "ar" | "en";
};

export const ENGAGEMENT_QUEUE_NAME = "student-engagement";

type GlobalWithQueues = typeof globalThis & {
  __engagementQueue?: Queue<NudgeJobData>;
};

const globalForQueues = globalThis as GlobalWithQueues;

/**
 * Returns the BullMQ queue backed by self-hosted Redis.
 */
export function getEngagementQueue(): Queue<NudgeJobData> {
  if (!globalForQueues.__engagementQueue) {
    globalForQueues.__engagementQueue = new Queue<NudgeJobData>(
      ENGAGEMENT_QUEUE_NAME,
      {
        connection: createRedisClient(),
        defaultJobOptions: {
          attempts: 3,
          backoff: { type: "exponential", delay: 2000 },
          removeOnComplete: 100,
          removeOnFail: 200,
        },
      }
    );
  }
  return globalForQueues.__engagementQueue;
}

/**
 * Enqueues a 7-day inactivity reminder job in Redis.
 */
export async function enqueueInactivityNudge(data: NudgeJobData): Promise<string> {
  const queue = getEngagementQueue();
  const job = await queue.add("seven_day_nudge", data, {
    jobId: `nudge_${data.userId}_${new Date().toISOString().slice(0, 10)}`,
  });
  return job.id ?? "";
}

/**
 * Closes the queue Redis connection cleanly (for scripts and tests).
 */
export async function closeQueues(): Promise<void> {
  if (globalForQueues.__engagementQueue) {
    await globalForQueues.__engagementQueue.close();
    globalForQueues.__engagementQueue = undefined;
  }
}
