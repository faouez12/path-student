import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { runAdapterSync, runAllActiveCollectors } from "@/server/collectors/engine";
import { getAdapterByKey } from "@/server/collectors/registry";
import { AppError, handleApiError } from "@/server/http/errors";
import { enqueueOpportunitySync } from "@/server/workers/queues";

const triggerSyncSchema = z.object({
  sourceKey: z.string().trim().min(1).optional(),
  query: z.string().trim().max(120).optional(),
  limit: z.number().int().min(1).max(100).optional(),
  async: z.boolean().optional().default(false),
});

/**
 * Manually triggers real opportunity collection (synchronously or queued via BullMQ).
 */
export async function POST(request: Request) {
  try {
    await requireRole(["admin"], request.headers);
    const body = triggerSyncSchema.parse(await request.json().catch(() => ({})));

    if (body.async) {
      const jobId = await enqueueOpportunitySync({
        sourceKey: body.sourceKey,
        query: body.query,
        limit: body.limit,
      });
      return NextResponse.json({ queued: true, jobId }, { status: 202 });
    }

    if (body.sourceKey) {
      const adapter = getAdapterByKey(body.sourceKey);
      if (!adapter) {
        throw new AppError(
          404,
          "ADAPTER_NOT_FOUND",
          `No live executable adapter found for '${body.sourceKey}'`
        );
      }
      const summary = await runAdapterSync(adapter, {
        query: body.query,
        limit: body.limit,
      });
      return NextResponse.json({ summary });
    }

    const result = await runAllActiveCollectors({
      query: body.query,
      limit: body.limit,
    });
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}
