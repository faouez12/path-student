import { and, desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/server/db";
import {
  jobSimulations,
  mentorReviews,
  simulationSubmissions,
  skills,
  studentProfiles,
  userSkillScores,
  users,
} from "@/server/db/schema";
import { AppError, handleApiError } from "@/server/http/errors";
import { parseLocale, pickLocalized } from "@/server/i18n/locale";
import { computeStudentReadiness } from "@/server/services/readiness";

/**
 * Public read-only endpoint exposing verified student portfolio without private PII.
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const locale = parseLocale(new URL(request.url).searchParams.get("locale"));
    const db = getDb();

    const [studentRow] = await db
      .select({
        userId: studentProfiles.userId,
        publicSlug: studentProfiles.publicSlug,
        isPublicProfile: studentProfiles.isPublicProfile,
        country: studentProfiles.country,
        city: studentProfiles.city,
        academicLevel: studentProfiles.academicLevel,
        xp: studentProfiles.xp,
        streakDays: studentProfiles.streakDays,
        name: users.name,
        isActive: users.isActive,
      })
      .from(studentProfiles)
      .innerJoin(users, eq(studentProfiles.userId, users.id))
      .where(eq(studentProfiles.publicSlug, slug))
      .limit(1);

    if (!studentRow || !studentRow.isPublicProfile || !studentRow.isActive) {
      throw new AppError(404, "PORTFOLIO_NOT_FOUND", "Public portfolio not found");
    }

    const [readiness, skillRows, approvedProjects, simBadges] = await Promise.all([
      computeStudentReadiness(studentRow.userId, locale),
      db
        .select({
          slug: skills.slug,
          nameFr: skills.nameFr,
          nameEn: skills.nameEn,
          nameAr: skills.nameAr,
          achievedLevel: userSkillScores.achievedLevel,
          scorePct: userSkillScores.scorePct,
          verificationStatus: userSkillScores.verificationStatus,
        })
        .from(userSkillScores)
        .innerJoin(skills, eq(userSkillScores.skillId, skills.id))
        .where(eq(userSkillScores.userId, studentRow.userId))
        .orderBy(desc(userSkillScores.achievedLevel)),
      db
        .select({
          projectTitle: mentorReviews.projectTitle,
          projectUrl: mentorReviews.projectUrl,
          awardedLevel: mentorReviews.awardedLevel,
          reviewedAt: mentorReviews.reviewedAt,
          skillNameFr: skills.nameFr,
          skillNameEn: skills.nameEn,
          skillNameAr: skills.nameAr,
        })
        .from(mentorReviews)
        .innerJoin(skills, eq(mentorReviews.skillId, skills.id))
        .where(
          and(
            eq(mentorReviews.studentUserId, studentRow.userId),
            eq(mentorReviews.status, "approved")
          )
        ),
      db
        .select({ badgeLabel: jobSimulations.badgeLabel })
        .from(simulationSubmissions)
        .innerJoin(
          jobSimulations,
          eq(simulationSubmissions.simulationId, jobSimulations.id)
        )
        .where(
          and(
            eq(simulationSubmissions.studentUserId, studentRow.userId),
            eq(simulationSubmissions.badgeAwarded, true)
          )
        ),
    ]);

    return NextResponse.json({
      locale,
      portfolio: {
        publicSlug: studentRow.publicSlug,
        name: studentRow.name,
        country: studentRow.country,
        city: studentRow.city,
        academicLevel: studentRow.academicLevel,
        xp: studentRow.xp,
        streakDays: studentRow.streakDays,
        dreamJob: readiness.dreamJob,
        readinessPct: readiness.readinessPct,
        skills: skillRows.map((s) => ({
          slug: s.slug,
          name: pickLocalized(s, "name", locale),
          achievedLevel: s.achievedLevel,
          scorePct: s.scorePct,
          verificationStatus: s.verificationStatus,
        })),
        approvedProjects: approvedProjects.map((p) => ({
          projectTitle: p.projectTitle,
          projectUrl: p.projectUrl,
          awardedLevel: p.awardedLevel,
          reviewedAt: p.reviewedAt,
          skillName: pickLocalized(
            { nameFr: p.skillNameFr, nameEn: p.skillNameEn, nameAr: p.skillNameAr },
            "name",
            locale
          ),
        })),
        simulationBadges: simBadges.map((b) => b.badgeLabel),
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
