import "dotenv/config";
import { Worker } from "bullmq";
import { closeDb } from "@/server/db";
import { closeRedis, createRedisClient } from "@/server/redis";
import { processNudgeJob, scheduleInactivityNudges } from "./inactivity";
import { processOpportunitySyncJob } from "./opportunity-sync";
import {
  closeQueues,
  ENGAGEMENT_QUEUE_NAME,
  OPPORTUNITY_SYNC_QUEUE_NAME,
  scheduleRecurringOpportunitySync,
  type NudgeJobData,
  type OpportunitySyncJobData,
} from "./queues";

/**
 * Starts the standalone BullMQ worker processing student engagement jobs.
 */
export function startEngagementWorker() {
  const worker = new Worker<NudgeJobData>(
    ENGAGEMENT_QUEUE_NAME,
    async (job) => {
      if (job.name === "seven_day_nudge") {
        await processNudgeJob(job.data);
      }
    },
    {
      connection: createRedisClient(),
      concurrency: 5,
    }
  );

  worker.on("failed", (job, err) => {
    console.error(`Engagement worker job ${job?.id} failed:`, err);
  });

  return worker;
}

/**
 * Starts the standalone BullMQ worker executing real opportunity collection jobs.
 */
export function startOpportunitySyncWorker() {
  const worker = new Worker<OpportunitySyncJobData>(
    OPPORTUNITY_SYNC_QUEUE_NAME,
    async (job) => {
      if (job.name === "sync_opportunities") {
        return processOpportunitySyncJob(job.data);
      }
    },
    {
      connection: createRedisClient(),
      concurrency: 2,
    }
  );

  worker.on("failed", (job, err) => {
    console.error(`Opportunity sync job ${job?.id} failed:`, err);
  });

  return worker;
}

if (process.argv[1]?.endsWith("workers/index.ts")) {
  const engagementWorker = startEngagementWorker();
  const syncWorker = startOpportunitySyncWorker();

  console.log(
    `BullMQ workers listening on '${ENGAGEMENT_QUEUE_NAME}' and '${OPPORTUNITY_SYNC_QUEUE_NAME}'`
  );

  scheduleInactivityNudges().then((count) => {
    console.log(`Initial inactivity scan queued ${count} nudge(s).`);
  });

  scheduleRecurringOpportunitySync().then(() => {
    console.log("Scheduled recurring opportunity sync (every 6h).");
  });

  const shutdown = async () => {
    await Promise.all([engagementWorker.close(), syncWorker.close()]);
    await closeQueues();
    await Promise.all([closeDb(), closeRedis()]);
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}
