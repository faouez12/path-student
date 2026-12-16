import "dotenv/config";
import { Worker } from "bullmq";
import { closeDb } from "@/server/db";
import { closeRedis, createRedisClient } from "@/server/redis";
import { processNudgeJob, scheduleInactivityNudges } from "./inactivity";
import {
  closeQueues,
  ENGAGEMENT_QUEUE_NAME,
  type NudgeJobData,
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
    console.error(`Worker job ${job?.id} failed:`, err);
  });

  return worker;
}

if (process.argv[1]?.endsWith("workers/index.ts")) {
  const worker = startEngagementWorker();
  console.log(`BullMQ worker listening on queue '${ENGAGEMENT_QUEUE_NAME}'`);

  scheduleInactivityNudges().then((count) => {
    console.log(`Initial inactivity scan queued ${count} nudge(s).`);
  });

  const shutdown = async () => {
    await worker.close();
    await closeQueues();
    await Promise.all([closeDb(), closeRedis()]);
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}
