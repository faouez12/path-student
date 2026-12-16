import { and, desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import {
  mentorReviews,
  questAttempts,
  roadmapItems,
  skills,
  studentProfiles,
  userSkillScores,
} from "@/server/db/schema";
import { handleApiError } from "@/server/http/errors";
import { parseLocale, pickLocalized } from "@/server/i18n/locale";
import { computeStudentReadiness } from "@/server/services/readiness";

/**
 * Returns the student's portfolio: XP, streak, badges, verified/assessed skills, and projects.
 */
export async function GET(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const locale = parseLocale(
      new URL(request.url).searchParams.get("locale") ?? user.preferredLocale
    );
    const db = getDb();

    const [profileRows, skillRows, submittedAttempts, approvedProjects, completedRoadmap, readiness] =
      await Promise.all([
        db
          .select()
          .from(studentProfiles)
          .where(eq(studentProfiles.userId, user.id))
          .limit(1),
        db
          .select({
            skillId: skills.id,
            slug: skills.slug,
            nameFr: skills.nameFr,
            nameEn: skills.nameEn,
            nameAr: skills.nameAr,
            achievedLevel: userSkillScores.achievedLevel,
            scorePct: userSkillScores.scorePct,
            verificationStatus: userSkillScores.verificationStatus,
            lastAssessedAt: userSkillScores.lastAssessedAt,
          })
          .from(userSkillScores)
          .innerJoin(skills, eq(userSkillScores.skillId, skills.id))
          .where(eq(userSkillScores.userId, user.id))
          .orderBy(desc(userSkillScores.achievedLevel)),
        db
          .select({ id: questAttempts.id })
          .from(questAttempts)
          .where(
            and(
              eq(questAttempts.userId, user.id),
              eq(questAttempts.status, "submitted")
            )
          ),
        db
          .select()
          .from(mentorReviews)
          .where(
            and(
              eq(mentorReviews.studentUserId, user.id),
              eq(mentorReviews.status, "approved")
            )
          ),
        db
          .select({ id: roadmapItems.id })
          .from(roadmapItems)
          .where(
            and(
              eq(roadmapItems.userId, user.id),
              eq(roadmapItems.status, "done")
            )
          ),
        computeStudentReadiness(user.id, locale),
      ]);

    const profile = profileRows[0];
    const badges: Array<{ code: string; label: string }> = [];
    if (submittedAttempts.length >= 1) {
      badges.push({ code: "first_quest", label: "First Practical Quest" });
    }
    if ((profile?.streakDays ?? 0) >= 3) {
      badges.push({ code: "streak_3", label: "3-Day Learning Streak" });
    }
    if (readiness.readinessPct >= 70) {
      badges.push({ code: "internship_ready", label: "70%+ Internship Ready" });
    }
    if (skillRows.some((s) => s.verificationStatus === "mentor_verified")) {
      badges.push({ code: "mentor_verified", label: "Mentor Verified Skill" });
    }

    return NextResponse.json({
      student: {
        id: user.id,
        name: user.name,
        email: user.email,
        country: profile?.country ?? "TN",
        city: profile?.city ?? null,
        academicLevel: profile?.academicLevel ?? "l2",
        xp: profile?.xp ?? 0,
        streakDays: profile?.streakDays ?? 0,
      },
      readinessPct: readiness.readinessPct,
      dreamJob: readiness.dreamJob,
      badges,
      skills: skillRows.map((s) => ({
        skillId: s.skillId,
        slug: s.slug,
        name: pickLocalized(s, "name", locale),
        achievedLevel: s.achievedLevel,
        scorePct: s.scorePct,
        verificationStatus: s.verificationStatus,
        lastAssessedAt: s.lastAssessedAt,
      })),
      verifiedProjectsCount: approvedProjects.length,
      completedCoursesCount: completedRoadmap.length,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
