import { and, asc, eq } from "drizzle-orm";
import { getDb } from "@/server/db";
import { courses, quests, roadmapItems, skills } from "@/server/db/schema";
import { AppError } from "@/server/http/errors";
import { pickLocalized, type SupportedLocale } from "@/server/i18n/locale";
import { computeStudentReadiness } from "./readiness";

const ITEMS_PER_SEMESTER = 3;

/**
 * Generates or refreshes a student's semester-by-semester learning roadmap from ranked gaps.
 */
export async function generateStudentRoadmap(
  userId: string,
  locale: SupportedLocale
) {
  const db = getDb();
  const report = await computeStudentReadiness(userId, locale);

  if (!report.dreamJob) {
    throw new AppError(
      400,
      "DREAM_JOB_REQUIRED",
      "Select a Dream Job before generating a learning roadmap"
    );
  }

  // Clear pending unstarted items for this job so regeneration stays clean & idempotent
  await db
    .delete(roadmapItems)
    .where(
      and(
        eq(roadmapItems.userId, userId),
        eq(roadmapItems.jobId, report.dreamJob.id),
        eq(roadmapItems.status, "pending")
      )
    );

  const existingItems = await db
    .select({ skillId: roadmapItems.skillId })
    .from(roadmapItems)
    .where(
      and(
        eq(roadmapItems.userId, userId),
        eq(roadmapItems.jobId, report.dreamJob.id)
      )
    );
  const existingSkillIds = new Set(existingItems.map((i) => i.skillId));

  const newGaps = report.gaps.filter((gap) => !existingSkillIds.has(gap.skillId));

  if (newGaps.length > 0) {
    await db.insert(roadmapItems).values(
      newGaps.map((gap, index) => {
        const termIndex = Math.floor(index / ITEMS_PER_SEMESTER);
        const academicYear = Math.floor(termIndex / 2) + 1;
        const semester = (termIndex % 2) + 1;

        return {
          userId,
          jobId: report.dreamJob!.id,
          skillId: gap.skillId,
          courseId: gap.recommendedCourse?.id ?? null,
          academicYear,
          semester,
          status: "pending" as const,
          sortOrder: index + 1,
        };
      })
    );
  }

  return getStudentRoadmap(userId, locale);
}

/**
 * Fetches the student's current roadmap grouped cleanly with linked courses and retest quests.
 */
export async function getStudentRoadmap(
  userId: string,
  locale: SupportedLocale
) {
  const db = getDb();

  const rows = await db
    .select({
      id: roadmapItems.id,
      jobId: roadmapItems.jobId,
      skillId: roadmapItems.skillId,
      academicYear: roadmapItems.academicYear,
      semester: roadmapItems.semester,
      status: roadmapItems.status,
      proofUrl: roadmapItems.proofUrl,
      proofArtifactKey: roadmapItems.proofArtifactKey,
      proofVerifiedAt: roadmapItems.proofVerifiedAt,
      sortOrder: roadmapItems.sortOrder,
      completedAt: roadmapItems.completedAt,
      skillSlug: skills.slug,
      skillNameFr: skills.nameFr,
      skillNameEn: skills.nameEn,
      skillNameAr: skills.nameAr,
      courseId: courses.id,
      courseTitle: courses.title,
      courseProvider: courses.provider,
      courseSourceType: courses.sourceType,
      courseUrl: courses.url,
      courseEmbedUrl: courses.embedUrl,
      courseFormat: courses.format,
      courseDurationWeeks: courses.durationWeeks,
      courseIsFree: courses.isFree,
      coursePriceTnd: courses.priceTnd,
    })
    .from(roadmapItems)
    .innerJoin(skills, eq(roadmapItems.skillId, skills.id))
    .leftJoin(courses, eq(roadmapItems.courseId, courses.id))
    .where(eq(roadmapItems.userId, userId))
    .orderBy(
      asc(roadmapItems.academicYear),
      asc(roadmapItems.semester),
      asc(roadmapItems.sortOrder)
    );

  const skillQuests = await db
    .select({ skillId: quests.skillId, slug: quests.slug })
    .from(quests)
    .where(eq(quests.isActive, true));

  const questSlugBySkillId = new Map<string, string>();
  for (const q of skillQuests) {
    if (!questSlugBySkillId.has(q.skillId)) {
      questSlugBySkillId.set(q.skillId, q.slug);
    }
  }

  return rows.map((row) => ({
    id: row.id,
    academicYear: row.academicYear,
    semester: row.semester,
    status: row.status,
    proofUrl: row.proofUrl,
    hasProof: Boolean(row.proofUrl || row.proofArtifactKey),
    proofVerifiedAt: row.proofVerifiedAt,
    completedAt: row.completedAt,
    retestQuestSlug: questSlugBySkillId.get(row.skillId) ?? null,
    skill: {
      id: row.skillId,
      slug: row.skillSlug,
      name: pickLocalized(
        {
          nameFr: row.skillNameFr,
          nameEn: row.skillNameEn,
          nameAr: row.skillNameAr,
        },
        "name",
        locale
      ),
    },
    course: row.courseId
      ? {
          id: row.courseId,
          title: row.courseTitle!,
          provider: row.courseProvider!,
          sourceType: row.courseSourceType!,
          url: row.courseUrl!,
          embedUrl: row.courseEmbedUrl,
          format: row.courseFormat!,
          durationWeeks: row.courseDurationWeeks!,
          isFree: row.courseIsFree!,
          priceTnd: row.coursePriceTnd!,
        }
      : null,
  }));
}
