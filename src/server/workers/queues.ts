import { Queue } from "bullmq";
import { createRedisClient } from "@/server/redis";

export type NudgeJobData = {
  userId: string;
  email: string;
  name: string;
  preferredLocale: "fr" | "ar" | "en";
};

export type OpportunitySyncJobData = {
  sourceKey?: string;
  query?: string;
  limit?: number;
};

export const ENGAGEMENT_QUEUE_NAME = "student-engagement";
export const OPPORTUNITY_SYNC_QUEUE_NAME = "opportunity-sync";

type GlobalWithQueues = typeof globalThis & {
  __engagementQueue?: Queue<NudgeJobData>;
  __opportunitySyncQueue?: Queue<OpportunitySyncJobData>;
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
 * Returns the BullMQ queue for scheduled real opportunity collection.
 */
export function getOpportunitySyncQueue(): Queue<OpportunitySyncJobData> {
  if (!globalForQueues.__opportunitySyncQueue) {
    globalForQueues.__opportunitySyncQueue = new Queue<OpportunitySyncJobData>(
      OPPORTUNITY_SYNC_QUEUE_NAME,
      {
        connection: createRedisClient(),
        defaultJobOptions: {
          attempts: 3,
          backoff: { type: "exponential", delay: 5000 },
          removeOnComplete: 50,
          removeOnFail: 100,
        },
      }
    );
  }
  return globalForQueues.__opportunitySyncQueue;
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
 * Enqueues an immediate opportunity collection job in Redis.
 */
export async function enqueueOpportunitySync(
  data: OpportunitySyncJobData = {}
): Promise<string> {
  const queue = getOpportunitySyncQueue();
  const job = await queue.add("sync_opportunities", data, {
    jobId: `sync_${data.sourceKey ?? "all"}_${Date.now()}`,
  });
  return job.id ?? "";
}

/**
 * Registers the repeatable 6-hour opportunity collector schedule in BullMQ.
 */
export async function scheduleRecurringOpportunitySync(): Promise<void> {
  const queue = getOpportunitySyncQueue();
  await queue.upsertJobScheduler(
    "recurring_opportunity_sync_6h",
    { every: 6 * 60 * 60 * 1000 },
    {
      name: "sync_opportunities",
      data: { limit: 30 },
    }
  );
}

/**
 * Closes queue Redis connections cleanly (for scripts and tests).
 */
export async function closeQueues(): Promise<void> {
  if (globalForQueues.__engagementQueue) {
    await globalForQueues.__engagementQueue.close();
    globalForQueues.__engagementQueue = undefined;
  }
  if (globalForQueues.__opportunitySyncQueue) {
    await globalForQueues.__opportunitySyncQueue.close();
    globalForQueues.__opportunitySyncQueue = undefined;
  }
}
