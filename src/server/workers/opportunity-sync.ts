import { runAdapterSync, runAllActiveCollectors } from "@/server/collectors/engine";
import { getAdapterByKey } from "@/server/collectors/registry";
import type { OpportunitySyncJobData } from "./queues";

/**
 * Executes an opportunity collection job queued in BullMQ.
 */
export async function processOpportunitySyncJob(data: OpportunitySyncJobData) {
  if (data.sourceKey) {
    const adapter = getAdapterByKey(data.sourceKey);
    if (!adapter) {
      throw new Error(`Unknown live adapter key: ${data.sourceKey}`);
    }
    return runAdapterSync(adapter, { query: data.query, limit: data.limit });
  }
  return runAllActiveCollectors({ query: data.query, limit: data.limit });
}
