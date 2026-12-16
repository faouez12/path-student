import { asc, desc, eq } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { NextResponse } from "next/server";
import { getDb } from "@/server/db";
import { fields, jobBackups, jobSkills, jobs, skills } from "@/server/db/schema";
import { AppError, handleApiError } from "@/server/http/errors";
import { parseLocale, pickLocalized } from "@/server/i18n/locale";
import { withRedisCache } from "@/server/redis/cache";

/**
 * Returns full job detail including daily tasks, required skills, and backup jobs.
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const { searchParams } = new URL(request.url);
    const locale = parseLocale(searchParams.get("locale"));

    const data = await withRedisCache(`job:${slug}:${locale}`, 300, async () => {
      const db = getDb();
      const [jobRow] = await db
        .select({
          id: jobs.id,
          slug: jobs.slug,
          titleFr: jobs.titleFr,
          titleEn: jobs.titleEn,
          titleAr: jobs.titleAr,
          summaryFr: jobs.summaryFr,
          summaryEn: jobs.summaryEn,
          summaryAr: jobs.summaryAr,
          dailyTasks: jobs.dailyTasks,
          salaryMinTnd: jobs.salaryMinTnd,
          salaryMaxTnd: jobs.salaryMaxTnd,
          demandScore: jobs.demandScore,
          workMode: jobs.workMode,
          difficulty: jobs.difficulty,
          countryFocus: jobs.countryFocus,
          isActive: jobs.isActive,
          fieldSlug: fields.slug,
          fieldNameFr: fields.nameFr,
          fieldNameEn: fields.nameEn,
          fieldNameAr: fields.nameAr,
        })
        .from(jobs)
        .innerJoin(fields, eq(jobs.fieldId, fields.id))
        .where(eq(jobs.slug, slug))
        .limit(1);

      if (!jobRow || !jobRow.isActive) {
        return null;
      }

      const requiredSkills = await db
        .select({
          skillId: skills.id,
          slug: skills.slug,
          category: skills.category,
          nameFr: skills.nameFr,
          nameEn: skills.nameEn,
          nameAr: skills.nameAr,
          descriptionFr: skills.descriptionFr,
          descriptionEn: skills.descriptionEn,
          descriptionAr: skills.descriptionAr,
          requiredLevel: jobSkills.requiredLevel,
          weight: jobSkills.weight,
          isCore: jobSkills.isCore,
        })
        .from(jobSkills)
        .innerJoin(skills, eq(jobSkills.skillId, skills.id))
        .where(eq(jobSkills.jobId, jobRow.id))
        .orderBy(desc(jobSkills.weight));

      const backupJobAlias = alias(jobs, "backup_job");
      const backups = await db
        .select({
          slug: backupJobAlias.slug,
          titleFr: backupJobAlias.titleFr,
          titleEn: backupJobAlias.titleEn,
          titleAr: backupJobAlias.titleAr,
          demandScore: backupJobAlias.demandScore,
          reasonFr: jobBackups.reasonFr,
          reasonEn: jobBackups.reasonEn,
          reasonAr: jobBackups.reasonAr,
        })
        .from(jobBackups)
        .innerJoin(backupJobAlias, eq(jobBackups.backupJobId, backupJobAlias.id))
        .where(eq(jobBackups.jobId, jobRow.id))
        .orderBy(asc(jobBackups.sortOrder));

      return {
        id: jobRow.id,
        slug: jobRow.slug,
        title: pickLocalized(jobRow, "title", locale),
        summary: pickLocalized(jobRow, "summary", locale),
        dailyTasks:
          jobRow.dailyTasks[locale] ?? jobRow.dailyTasks.fr ?? jobRow.dailyTasks.en,
        salaryMinTnd: jobRow.salaryMinTnd,
        salaryMaxTnd: jobRow.salaryMaxTnd,
        demandScore: jobRow.demandScore,
        workMode: jobRow.workMode,
        difficulty: jobRow.difficulty,
        countryFocus: jobRow.countryFocus,
        field: {
          slug: jobRow.fieldSlug,
          name: pickLocalized(
            {
              nameFr: jobRow.fieldNameFr,
              nameEn: jobRow.fieldNameEn,
              nameAr: jobRow.fieldNameAr,
            },
            "name",
            locale
          ),
        },
        skills: requiredSkills.map((s) => ({
          id: s.skillId,
          slug: s.slug,
          category: s.category,
          name: pickLocalized(s, "name", locale),
          description: pickLocalized(s, "description", locale),
          requiredLevel: s.requiredLevel,
          weight: s.weight,
          isCore: s.isCore,
        })),
        backupJobs: backups.map((b) => ({
          slug: b.slug,
          title: pickLocalized(b, "title", locale),
          demandScore: b.demandScore,
          reason: pickLocalized(b, "reason", locale),
        })),
      };
    });

    if (!data) {
      throw new AppError(404, "JOB_NOT_FOUND", `Job '${slug}' was not found`);
    }

    return NextResponse.json({ locale, job: data });
  } catch (error) {
    return handleApiError(error);
  }
}
