import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import {
  applications,
  internships,
  opportunityRecommendations,
  studentProfiles,
} from "@/server/db/schema";
import { AppError, handleApiError } from "@/server/http/errors";
import { and } from "drizzle-orm";

const trackSchema = z.object({
  internshipId: z.string().uuid(),
});

/**
 * Records an external job application in the student's Applied tracker
 * when they confirm "Yes, track it" on the "Did You Apply?" prompt.
 */
export async function POST(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const body = trackSchema.parse(await request.json());
    const db = getDb();

    const [offer] = await db
      .select({ id: internships.id, title: internships.title })
      .from(internships)
      .where(eq(internships.id, body.internshipId))
      .limit(1);

    if (!offer) {
      throw new AppError(404, "JOB_NOT_FOUND", "Opportunity not found");
    }

    const [[rec], [profile]] = await Promise.all([
      db
        .select({ overallScore: opportunityRecommendations.overallScore })
        .from(opportunityRecommendations)
        .where(
          and(
            eq(opportunityRecommendations.userId, user.id),
            eq(opportunityRecommendations.internshipId, body.internshipId)
          )
        )
        .limit(1),
      db
        .select({
          governorate: studentProfiles.governorate,
          university: studentProfiles.university,
          diplomaTitle: studentProfiles.diplomaTitle,
        })
        .from(studentProfiles)
        .where(eq(studentProfiles.userId, user.id))
        .limit(1),
    ]);

    const matchScorePct = rec?.overallScore ?? 0;

    await db
      .insert(applications)
      .values({
        internshipId: body.internshipId,
        studentUserId: user.id,
        stage: "applied",
        matchScorePct,
        readinessPctSnapshot: matchScorePct,
        isPriority: false,
        profileSnapshot: {
          name: user.name,
          governorate: profile?.governorate ?? null,
          university: profile?.university ?? null,
          diplomaTitle: profile?.diplomaTitle ?? null,
          trackedFromExternalApply: true,
        },
      })
      .onConflictDoNothing();

    return NextResponse.json({
      ok: true,
      internshipId: body.internshipId,
      stage: "applied",
    });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Deletes an applied job reminder belonging to the current student.
 */
export async function DELETE(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const { searchParams } = new URL(request.url);
    const appId = searchParams.get("id");
    const internshipId = searchParams.get("internshipId");

    if (!appId && !internshipId) {
      throw new AppError(400, "INVALID_REQUEST", "Provide id or internshipId");
    }

    const db = getDb();
    const condition = appId
      ? and(eq(applications.id, appId), eq(applications.studentUserId, user.id))
      : and(
          eq(applications.internshipId, internshipId!),
          eq(applications.studentUserId, user.id)
        );

    const deleted = await db
      .delete(applications)
      .where(condition)
      .returning({ id: applications.id });

    return NextResponse.json({
      ok: true,
      deletedCount: deleted.length,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
