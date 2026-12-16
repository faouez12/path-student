import { asc, eq } from "drizzle-orm";
import { getDb } from "@/server/db";
import { skillScoreHistory, skills } from "@/server/db/schema";
import { pickLocalized, type SupportedLocale } from "@/server/i18n/locale";

export type YearlySkillDelta = {
  skillSlug: string;
  skillName: string;
  startLevel: number;
  latestLevel: number;
  latestScorePct: number;
  verificationStatus: "ai_assessed" | "mentor_verified";
  assessmentsCount: number;
};

export type AcademicYearSnapshot = {
  academicYear: string;
  assessmentsCount: number;
  mentorVerifiedCount: number;
  averageSkillLevel: number;
  skills: YearlySkillDelta[];
};

/**
 * Aggregates multi-year skill score snapshots grouped by academic year.
 */
export async function getMultiYearHistory(
  userId: string,
  locale: SupportedLocale
): Promise<AcademicYearSnapshot[]> {
  const db = getDb();

  const rows = await db
    .select({
      academicYear: skillScoreHistory.academicYear,
      skillId: skillScoreHistory.skillId,
      skillSlug: skills.slug,
      nameFr: skills.nameFr,
      nameEn: skills.nameEn,
      nameAr: skills.nameAr,
      achievedLevel: skillScoreHistory.achievedLevel,
      scorePct: skillScoreHistory.scorePct,
      verificationStatus: skillScoreHistory.verificationStatus,
      recordedAt: skillScoreHistory.recordedAt,
    })
    .from(skillScoreHistory)
    .innerJoin(skills, eq(skillScoreHistory.skillId, skills.id))
    .where(eq(skillScoreHistory.userId, userId))
    .orderBy(asc(skillScoreHistory.academicYear), asc(skillScoreHistory.recordedAt));

  const byYear = new Map<string, typeof rows>();
  for (const row of rows) {
    const list = byYear.get(row.academicYear) ?? [];
    list.push(row);
    byYear.set(row.academicYear, list);
  }

  const snapshots: AcademicYearSnapshot[] = [];

  for (const [academicYear, yearRows] of byYear.entries()) {
    const bySkill = new Map<string, YearlySkillDelta>();

    for (const row of yearRows) {
      const existing = bySkill.get(row.skillId);
      if (!existing) {
        bySkill.set(row.skillId, {
          skillSlug: row.skillSlug,
          skillName: pickLocalized(row, "name", locale),
          startLevel: row.achievedLevel,
          latestLevel: row.achievedLevel,
          latestScorePct: row.scorePct,
          verificationStatus: row.verificationStatus,
          assessmentsCount: 1,
        });
      } else {
        existing.latestLevel = row.achievedLevel;
        existing.latestScorePct = row.scorePct;
        if (row.verificationStatus === "mentor_verified") {
          existing.verificationStatus = "mentor_verified";
        }
        existing.assessmentsCount += 1;
      }
    }

    const skillSummaries = Array.from(bySkill.values());
    const avgLevel =
      skillSummaries.length > 0
        ? Number(
            (
              skillSummaries.reduce((sum, s) => sum + s.latestLevel, 0) /
              skillSummaries.length
            ).toFixed(2)
          )
        : 0;

    snapshots.push({
      academicYear,
      assessmentsCount: yearRows.length,
      mentorVerifiedCount: skillSummaries.filter(
        (s) => s.verificationStatus === "mentor_verified"
      ).length,
      averageSkillLevel: avgLevel,
      skills: skillSummaries,
    });
  }

  return snapshots;
}
