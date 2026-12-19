import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { getSourcesWithRecentLogs } from "@/server/collectors/engine";
import { getDb } from "@/server/db";
import { opportunitySources } from "@/server/db/schema";
import { AppError, handleApiError } from "@/server/http/errors";

const toggleSourceSchema = z.object({
  key: z.string().trim().min(1),
  isEnabled: z.boolean(),
});

/**
 * Lists all registered real opportunity sources and their recent sync audit logs (Admin only).
 */
export async function GET(request: Request) {
  try {
    await requireRole(["admin"], request.headers);
    const sources = await getSourcesWithRecentLogs();
    return NextResponse.json({ sources });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Enables or disables an opportunity source adapter (Admin only).
 */
export async function PATCH(request: Request) {
  try {
    await requireRole(["admin"], request.headers);
    const body = toggleSourceSchema.parse(await request.json());
    const db = getDb();

    const [updated] = await db
      .update(opportunitySources)
      .set({ isEnabled: body.isEnabled, updatedAt: new Date() })
      .where(eq(opportunitySources.key, body.key))
      .returning();

    if (!updated) {
      throw new AppError(404, "SOURCE_NOT_FOUND", `Source '${body.key}' not found`);
    }

    return NextResponse.json({ source: updated });
  } catch (error) {
    return handleApiError(error);
  }
}
