import { and, count, desc, eq, ilike, notLike, or, type SQL } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/server/db";
import { fields, jobSkills, jobs } from "@/server/db/schema";
import { handleApiError } from "@/server/http/errors";
import { parseLocale, pickLocalized } from "@/server/i18n/locale";
import { withRedisCache } from "@/server/redis/cache";

/**
 * Lists active jobs with filters (field, country, remote/workMode, difficulty, search).
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const locale = parseLocale(searchParams.get("locale"));
    const fieldSlug = searchParams.get("field")?.trim() || "";
    const country = searchParams.get("country")?.trim().toUpperCase() || "";
    const remoteParam = searchParams.get("remote")?.trim();
    const workModeParam = searchParams.get("workMode")?.trim();
    const difficultyParam = searchParams.get("difficulty")?.trim();
    const query = searchParams.get("q")?.trim() || "";

    const cacheKey = `jobs:${locale}:${fieldSlug}:${country}:${remoteParam ?? ""}:${workModeParam ?? ""}:${difficultyParam ?? ""}:${query.toLowerCase()}`;

    const data = await withRedisCache(cacheKey, 180, async () => {
      const db = getDb();
      const conditions: SQL[] = [
        eq(jobs.isActive, true),
        eq(fields.isActive, true),
        notLike(jobs.slug, "custom-%"),
      ];

      if (fieldSlug) {
        conditions.push(eq(fields.slug, fieldSlug));
      }
      if (country) {
        conditions.push(eq(jobs.countryFocus, country));
      }
      if (remoteParam === "true") {
        conditions.push(eq(jobs.workMode, "remote"));
      } else if (
        workModeParam === "remote" ||
        workModeParam === "hybrid" ||
        workModeParam === "onsite"
      ) {
        conditions.push(eq(jobs.workMode, workModeParam));
      }
      if (
        difficultyParam === "beginner" ||
        difficultyParam === "intermediate" ||
        difficultyParam === "advanced"
      ) {
        conditions.push(eq(jobs.difficulty, difficultyParam));
      }
      if (query) {
        const pattern = `%${query}%`;
        conditions.push(
          or(
            ilike(jobs.titleFr, pattern),
            ilike(jobs.titleEn, pattern),
            ilike(jobs.titleAr, pattern),
            ilike(jobs.summaryFr, pattern),
            ilike(jobs.summaryEn, pattern)
          )!
        );
      }

      const rows = await db
        .select({
          id: jobs.id,
          slug: jobs.slug,
          titleFr: jobs.titleFr,
          titleEn: jobs.titleEn,
          titleAr: jobs.titleAr,
          summaryFr: jobs.summaryFr,
          summaryEn: jobs.summaryEn,
          summaryAr: jobs.summaryAr,
          salaryMinTnd: jobs.salaryMinTnd,
          salaryMaxTnd: jobs.salaryMaxTnd,
          demandScore: jobs.demandScore,
          workMode: jobs.workMode,
          difficulty: jobs.difficulty,
          countryFocus: jobs.countryFocus,
          fieldSlug: fields.slug,
          fieldNameFr: fields.nameFr,
          fieldNameEn: fields.nameEn,
          fieldNameAr: fields.nameAr,
          skillCount: count(jobSkills.skillId),
        })
        .from(jobs)
        .innerJoin(fields, eq(jobs.fieldId, fields.id))
        .leftJoin(jobSkills, eq(jobSkills.jobId, jobs.id))
        .where(and(...conditions))
        .groupBy(jobs.id, fields.id)
        .orderBy(desc(jobs.demandScore));

      return rows.map((row) => ({
        id: row.id,
        slug: row.slug,
        title: pickLocalized(row, "title", locale),
        summary: pickLocalized(row, "summary", locale),
        salaryMinTnd: row.salaryMinTnd,
        salaryMaxTnd: row.salaryMaxTnd,
        demandScore: row.demandScore,
        workMode: row.workMode,
        difficulty: row.difficulty,
        countryFocus: row.countryFocus,
        field: {
          slug: row.fieldSlug,
          name: pickLocalized(
            {
              nameFr: row.fieldNameFr,
              nameEn: row.fieldNameEn,
              nameAr: row.fieldNameAr,
            },
            "name",
            locale
          ),
        },
        skillCount: Number(row.skillCount),
      }));
    });

    return NextResponse.json({ locale, jobs: data });
  } catch (error) {
    return handleApiError(error);
  }
}
