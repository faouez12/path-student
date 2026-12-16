import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import {
  applications,
  internships,
  skills,
  studentProfiles,
  userSkillScores,
} from "@/server/db/schema";
import { AppError, handleApiError } from "@/server/http/errors";
import { parseLocale } from "@/server/i18n/locale";
import {
  assertInternshipApplyEligible,
  getStudentEntitlements,
} from "@/server/services/entitlements";
import { computeInternshipMatchPct } from "@/server/services/internship-match";
import { computeStudentReadiness } from "@/server/services/readiness";

/**
 * Submits a 1-click internship application with an auto-built verified profile snapshot.
 */
export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: internshipId } = await context.params;
    const { user } = await requireRole(["student"], request.headers);
    const locale = parseLocale(
      new URL(request.url).searchParams.get("locale") ?? user.preferredLocale
    );
    const db = getDb();

    const [offer] = await db
      .select()
      .from(internships)
      .where(and(eq(internships.id, internshipId), eq(internships.isActive, true)))
      .limit(1);

    if (!offer) {
      throw new AppError(404, "INTERNSHIP_NOT_FOUND", "Internship offer not found");
    }

    const [existingApp] = await db
      .select({ id: applications.id })
      .from(applications)
      .where(
        and(
          eq(applications.internshipId, offer.id),
          eq(applications.studentUserId, user.id)
        )
      )
      .limit(1);

    if (existingApp) {
      throw new AppError(409, "ALREADY_APPLIED", "You already applied to this offer");
    }

    const [entitlements, readiness, matchScorePct, profileRows, skillScores] =
      await Promise.all([
        getStudentEntitlements(user.id),
        computeStudentReadiness(user.id, locale),
        computeInternshipMatchPct(user.id, offer.id),
        db
          .select()
          .from(studentProfiles)
          .where(eq(studentProfiles.userId, user.id))
          .limit(1),
        db
          .select({
            slug: skills.slug,
            nameEn: skills.nameEn,
            achievedLevel: userSkillScores.achievedLevel,
            verificationStatus: userSkillScores.verificationStatus,
          })
          .from(userSkillScores)
          .innerJoin(skills, eq(userSkillScores.skillId, skills.id))
          .where(eq(userSkillScores.userId, user.id)),
      ]);

    assertInternshipApplyEligible({
      entitlements,
      readinessPct: readiness.readinessPct,
      minReadinessPct: offer.minReadinessPct,
    });

    const profile = profileRows[0];
    const [created] = await db
      .insert(applications)
      .values({
        internshipId: offer.id,
        studentUserId: user.id,
        stage: "applied",
        matchScorePct,
        readinessPctSnapshot: readiness.readinessPct,
        isPriority: entitlements.priorityMatching,
        profileSnapshot: {
          name: user.name,
          email: user.email,
          academicLevel: profile?.academicLevel ?? "l2",
          city: profile?.city ?? null,
          xp: profile?.xp ?? 0,
          dreamJobTitle: readiness.dreamJob?.title ?? null,
          skills: skillScores,
        },
      })
      .returning();

    return NextResponse.json({ application: created }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
