import { and, asc, count, eq, notLike } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/server/db";
import { fields, jobs } from "@/server/db/schema";
import { handleApiError } from "@/server/http/errors";
import { parseLocale, pickLocalized } from "@/server/i18n/locale";
import { withRedisCache } from "@/server/redis/cache";

/**
 * Lists active career fields with localized names and active job counts.
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const locale = parseLocale(searchParams.get("locale"));

    const data = await withRedisCache(`fields:${locale}`, 300, async () => {
      const db = getDb();
      const rows = await db
        .select({
          id: fields.id,
          slug: fields.slug,
          nameFr: fields.nameFr,
          nameEn: fields.nameEn,
          nameAr: fields.nameAr,
          descriptionFr: fields.descriptionFr,
          descriptionEn: fields.descriptionEn,
          descriptionAr: fields.descriptionAr,
          sortOrder: fields.sortOrder,
          jobCount: count(jobs.id),
        })
        .from(fields)
        .leftJoin(
          jobs,
          and(
            eq(jobs.fieldId, fields.id),
            eq(jobs.isActive, true),
            notLike(jobs.slug, "custom-%")
          )
        )
        .where(eq(fields.isActive, true))
        .groupBy(fields.id)
        .orderBy(asc(fields.sortOrder));

      return rows.map((row) => ({
        id: row.id,
        slug: row.slug,
        name: pickLocalized(row, "name", locale),
        description: pickLocalized(row, "description", locale),
        jobCount: Number(row.jobCount),
      }));
    });

    return NextResponse.json({ locale, fields: data });
  } catch (error) {
    return handleApiError(error);
  }
}
