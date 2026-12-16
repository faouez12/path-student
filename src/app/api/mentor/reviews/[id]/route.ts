import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import {
  mentorPayoutLedger,
  mentorReviews,
  skillScoreHistory,
  studentProfiles,
  userSkillScores,
} from "@/server/db/schema";
import { AppError, handleApiError } from "@/server/http/errors";
import { createUserNotification } from "@/server/services/notifications";

const reviewDecisionSchema = z
  .object({
    decision: z.enum(["approved", "changes_requested"]),
    awardedLevel: z.number().int().min(1).max(5).optional(),
    mentorFeedback: z.string().trim().min(10).max(2000),
  })
  .refine(
    (val) => val.decision !== "approved" || val.awardedLevel !== undefined,
    { message: "awardedLevel (1..5) is required when approving a skill" }
  );

function getCurrentAcademicYear(): string {
  const now = new Date();
  const year = now.getUTCFullYear();
  const startYear = now.getUTCMonth() >= 8 ? year : year - 1;
  return `${startYear}-${startYear + 1}`;
}

/**
 * Approves or requests changes on a student project; approval upgrades skill to 'mentor_verified'.
 */
export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: reviewId } = await context.params;
    const { user } = await requireRole(["mentor", "admin"], request.headers);
    const body = reviewDecisionSchema.parse(await request.json());
    const db = getDb();

    const [review] = await db
      .select()
      .from(mentorReviews)
      .where(eq(mentorReviews.id, reviewId))
      .limit(1);

    if (!review) {
      throw new AppError(404, "REVIEW_NOT_FOUND", "Review item was not found");
    }

    if (review.status !== "pending") {
      throw new AppError(
        409,
        "REVIEW_ALREADY_PROCESSED",
        `Review is already '${review.status}'`
      );
    }

    const now = new Date();
    const result = await db.transaction(async (tx) => {
      const [updatedReview] = await tx
        .update(mentorReviews)
        .set({
          mentorUserId: user.id,
          status: body.decision,
          awardedLevel: body.decision === "approved" ? body.awardedLevel! : null,
          mentorFeedback: body.mentorFeedback,
          reviewedAt: now,
        })
        .where(eq(mentorReviews.id, review.id))
        .returning();

      let upgradedSkill = null;
      if (body.decision === "approved" && body.awardedLevel) {
        const [existingScore] = await tx
          .select()
          .from(userSkillScores)
          .where(
            and(
              eq(userSkillScores.userId, review.studentUserId),
              eq(userSkillScores.skillId, review.skillId)
            )
          )
          .limit(1);

        const nextLevel = Math.max(
          body.awardedLevel,
          existingScore?.achievedLevel ?? 0
        );
        const nextPct = Math.max(
          body.awardedLevel * 20,
          existingScore?.scorePct ?? 0
        );

        const [savedScore] = await tx
          .insert(userSkillScores)
          .values({
            userId: review.studentUserId,
            skillId: review.skillId,
            achievedLevel: nextLevel,
            scorePct: nextPct,
            verificationStatus: "mentor_verified",
            lastAssessedAt: now,
            updatedAt: now,
          })
          .onConflictDoUpdate({
            target: [userSkillScores.userId, userSkillScores.skillId],
            set: {
              achievedLevel: nextLevel,
              scorePct: nextPct,
              verificationStatus: "mentor_verified",
              lastAssessedAt: now,
              updatedAt: now,
            },
          })
          .returning();

        upgradedSkill = savedScore;

        await tx.insert(skillScoreHistory).values({
          userId: review.studentUserId,
          skillId: review.skillId,
          achievedLevel: nextLevel,
          scorePct: nextPct,
          verificationStatus: "mentor_verified",
          academicYear: getCurrentAcademicYear(),
          recordedAt: now,
        });

        const [profile] = await tx
          .select()
          .from(studentProfiles)
          .where(eq(studentProfiles.userId, review.studentUserId))
          .limit(1);

        if (profile) {
          await tx
            .update(studentProfiles)
            .set({
              xp: profile.xp + 50,
              updatedAt: now,
            })
            .where(eq(studentProfiles.userId, review.studentUserId));
        }

        await tx
          .insert(mentorPayoutLedger)
          .values({
            mentorUserId: user.id,
            reviewId: review.id,
            amountMillimes: 15_000,
            currency: "TND",
            status: "pending",
          })
          .onConflictDoNothing();
      }

      return { review: updatedReview, upgradedSkill };
    });

    await createUserNotification({
      userId: review.studentUserId,
      type: "mentor_review",
      title:
        body.decision === "approved"
          ? `Skill Verified: ${review.projectTitle}`
          : `Mentor Feedback on ${review.projectTitle}`,
      body: body.mentorFeedback,
      actionUrl: "/portfolio",
    });

    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}
