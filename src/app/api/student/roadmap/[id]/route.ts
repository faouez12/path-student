import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import { quests, roadmapItems } from "@/server/db/schema";
import { AppError, handleApiError } from "@/server/http/errors";

const patchRoadmapSchema = z.object({
  action: z.enum(["start", "mark_done"]),
  proofUrl: z.string().url().optional(),
  proofArtifactKey: z.string().trim().min(1).optional(),
});

/**
 * Updates a roadmap item; marking done accepts optional certificate proof and prompts retest.
 */
export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { user } = await requireRole(["student"], request.headers);
    const body = patchRoadmapSchema.parse(await request.json());

    if (
      body.proofArtifactKey &&
      !body.proofArtifactKey.startsWith(`certificates/${user.id}/`)
    ) {
      throw new AppError(
        403,
        "INVALID_CERTIFICATE_KEY",
        "Certificate key does not belong to your account"
      );
    }

    const db = getDb();
    const [existing] = await db
      .select()
      .from(roadmapItems)
      .where(and(eq(roadmapItems.id, id), eq(roadmapItems.userId, user.id)))
      .limit(1);

    if (!existing) {
      throw new AppError(
        404,
        "ROADMAP_ITEM_NOT_FOUND",
        "Roadmap item was not found"
      );
    }

    const nextStatus = body.action === "start" ? "in_progress" : "retest_pending";
    const hasProof = Boolean(body.proofUrl || body.proofArtifactKey);
    const now = new Date();

    const [updated] = await db
      .update(roadmapItems)
      .set({
        status: nextStatus,
        ...(body.proofUrl !== undefined ? { proofUrl: body.proofUrl } : {}),
        ...(body.proofArtifactKey !== undefined
          ? { proofArtifactKey: body.proofArtifactKey }
          : {}),
        ...(hasProof ? { proofVerifiedAt: now } : {}),
        completedAt: body.action === "mark_done" ? now : null,
        updatedAt: now,
      })
      .where(eq(roadmapItems.id, existing.id))
      .returning();

    const [retestQuest] = await db
      .select({ slug: quests.slug })
      .from(quests)
      .where(and(eq(quests.skillId, existing.skillId), eq(quests.isActive, true)))
      .limit(1);

    return NextResponse.json({
      item: updated,
      hasProof: Boolean(updated.proofUrl || updated.proofArtifactKey),
      retestRecommended: body.action === "mark_done",
      retestQuestSlug: retestQuest?.slug ?? null,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
