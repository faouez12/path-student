import { asc, desc, eq } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { getDb } from "@/server/db";
import {
  courses,
  jobBackups,
  jobSkills,
  jobs,
  skills,
  studentProfiles,
  userSkillScores,
} from "@/server/db/schema";
import { pickLocalized, type SupportedLocale } from "@/server/i18n/locale";

export type SkillReadinessItem = {
  skillId: string;
  slug: string;
  name: string;
  category: string;
  requiredLevel: number;
  achievedLevel: number;
  scorePct: number;
  weight: number;
  isCore: boolean;
  verificationStatus: "ai_assessed" | "mentor_verified" | "untested";
  gapLevels: number;
  impactScore: number;
  recommendedCourse: {
    id: string;
    title: string;
    provider: string;
    url: string;
    format: string;
    durationWeeks: number;
    isFree: boolean;
    priceTnd: number;
  } | null;
};

export type StudentReadinessReport = {
  dreamJob: {
    id: string;
    slug: string;
    title: string;
  } | null;
  readinessPct: number;
  unlocksInternshipApply: boolean;
  lowScoreAlert: boolean;
  encouragementMessage: string | null;
  radar: SkillReadinessItem[];
  strengths: SkillReadinessItem[];
  gaps: SkillReadinessItem[];
  backupJobs: Array<{
    slug: string;
    title: string;
    reason: string;
  }>;
};

const LOW_SCORE_MESSAGES: Record<SupportedLocale, string> = {
  fr: "Bon début ! Chaque compétence se construit étape par étape. Commencez par la première lacune ou explorez un métier tremplin.",
  en: "Great start! Every skill builds step by step. Fix your top gap first or explore a stepping-stone role.",
  ar: "بداية موفقة! كل مهارة تُبنى خطوة بخطوة. ابدأ بأهم فجوة أو استكشف وظيفة بديلة مناسبة.",
};

/**
 * Computes deterministic Readiness %, radar breakdown, ranked gaps, and low-score backups.
 */
export async function computeStudentReadiness(
  userId: string,
  locale: SupportedLocale
): Promise<StudentReadinessReport> {
  const db = getDb();

  const [profile] = await db
    .select()
    .from(studentProfiles)
    .where(eq(studentProfiles.userId, userId))
    .limit(1);

  if (!profile?.dreamJobId) {
    return {
      dreamJob: null,
      readinessPct: 0,
      unlocksInternshipApply: false,
      lowScoreAlert: false,
      encouragementMessage: null,
      radar: [],
      strengths: [],
      gaps: [],
      backupJobs: [],
    };
  }

  const [jobRow] = await db
    .select()
    .from(jobs)
    .where(eq(jobs.id, profile.dreamJobId))
    .limit(1);

  if (!jobRow) {
    return {
      dreamJob: null,
      readinessPct: 0,
      unlocksInternshipApply: false,
      lowScoreAlert: false,
      encouragementMessage: null,
      radar: [],
      strengths: [],
      gaps: [],
      backupJobs: [],
    };
  }

  const requiredRows = await db
    .select({
      skillId: skills.id,
      slug: skills.slug,
      category: skills.category,
      nameFr: skills.nameFr,
      nameEn: skills.nameEn,
      nameAr: skills.nameAr,
      requiredLevel: jobSkills.requiredLevel,
      weight: jobSkills.weight,
      isCore: jobSkills.isCore,
    })
    .from(jobSkills)
    .innerJoin(skills, eq(jobSkills.skillId, skills.id))
    .where(eq(jobSkills.jobId, jobRow.id))
    .orderBy(desc(jobSkills.weight));

  const userScores = await db
    .select()
    .from(userSkillScores)
    .where(eq(userSkillScores.userId, userId));

  const scoreBySkillId = new Map(userScores.map((s) => [s.skillId, s]));

  const allCourses = await db
    .select()
    .from(courses)
    .where(eq(courses.isActive, true))
    .orderBy(desc(courses.isFree), asc(courses.durationWeeks));

  const bestCourseBySkillId = new Map<string, typeof allCourses[number]>();
  for (const c of allCourses) {
    if (!bestCourseBySkillId.has(c.skillId)) {
      bestCourseBySkillId.set(c.skillId, c);
    }
  }

  let numerator = 0;
  let denominator = 0;

  const radar: SkillReadinessItem[] = requiredRows.map((req) => {
    const score = scoreBySkillId.get(req.skillId);
    const achievedLevel = score?.achievedLevel ?? 0;
    const clampedAchieved = Math.min(achievedLevel, req.requiredLevel);

    numerator += clampedAchieved * req.weight;
    denominator += req.requiredLevel * req.weight;

    const gapLevels = Math.max(0, req.requiredLevel - achievedLevel);
    const topCourse = bestCourseBySkillId.get(req.skillId) ?? null;

    return {
      skillId: req.skillId,
      slug: req.slug,
      name: pickLocalized(req, "name", locale),
      category: req.category,
      requiredLevel: req.requiredLevel,
      achievedLevel,
      scorePct: score?.scorePct ?? 0,
      weight: req.weight,
      isCore: req.isCore,
      verificationStatus: score ? score.verificationStatus : "untested",
      gapLevels,
      impactScore: gapLevels * req.weight,
      recommendedCourse: topCourse
        ? {
            id: topCourse.id,
            title: topCourse.title,
            provider: topCourse.provider,
            url: topCourse.url,
            format: topCourse.format,
            durationWeeks: topCourse.durationWeeks,
            isFree: topCourse.isFree,
            priceTnd: topCourse.priceTnd,
          }
        : null,
    };
  });

  const readinessPct =
    denominator > 0 ? Math.round((numerator / denominator) * 100) : 0;

  const strengths = radar.filter((item) => item.gapLevels === 0);
  const gaps = radar
    .filter((item) => item.gapLevels > 0)
    .sort((a, b) => b.impactScore - a.impactScore);

  const lowScoreAlert = readinessPct < 50;
  let backupJobs: StudentReadinessReport["backupJobs"] = [];

  if (lowScoreAlert) {
    const backupAlias = alias(jobs, "backup_job");
    const backupRows = await db
      .select({
        slug: backupAlias.slug,
        titleFr: backupAlias.titleFr,
        titleEn: backupAlias.titleEn,
        titleAr: backupAlias.titleAr,
        reasonFr: jobBackups.reasonFr,
        reasonEn: jobBackups.reasonEn,
        reasonAr: jobBackups.reasonAr,
      })
      .from(jobBackups)
      .innerJoin(backupAlias, eq(jobBackups.backupJobId, backupAlias.id))
      .where(eq(jobBackups.jobId, jobRow.id))
      .orderBy(asc(jobBackups.sortOrder));

    backupJobs = backupRows.map((b) => ({
      slug: b.slug,
      title: pickLocalized(b, "title", locale),
      reason: pickLocalized(b, "reason", locale),
    }));
  }

  return {
    dreamJob: {
      id: jobRow.id,
      slug: jobRow.slug,
      title: pickLocalized(jobRow, "title", locale),
    },
    readinessPct,
    unlocksInternshipApply: readinessPct >= 70,
    lowScoreAlert,
    encouragementMessage: lowScoreAlert ? LOW_SCORE_MESSAGES[locale] : null,
    radar,
    strengths,
    gaps,
    backupJobs,
  };
}
