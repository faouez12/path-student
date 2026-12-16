import { and, asc, desc, eq, type SQL } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/server/db";
import { courses, skills } from "@/server/db/schema";
import { handleApiError } from "@/server/http/errors";
import { parseLocale, pickLocalized } from "@/server/i18n/locale";

/**
 * Lists active curated/synced formations and embedded video courses filterable by skill/source.
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const locale = parseLocale(searchParams.get("locale"));
    const skillSlug = searchParams.get("skill")?.trim() || "";
    const sourceType = searchParams.get("source")?.trim() || "";
    const freeParam = searchParams.get("free")?.trim();

    const db = getDb();
    const conditions: SQL[] = [eq(courses.isActive, true)];
    if (skillSlug) conditions.push(eq(skills.slug, skillSlug));
    if (
      sourceType === "manual" ||
      sourceType === "youtube" ||
      sourceType === "microsoft_learn" ||
      sourceType === "udemy" ||
      sourceType === "coursera" ||
      sourceType === "freecodecamp" ||
      sourceType === "uvt_aneti" ||
      sourceType === "local_partner"
    ) {
      conditions.push(eq(courses.sourceType, sourceType));
    }
    if (freeParam === "true") conditions.push(eq(courses.isFree, true));
    if (freeParam === "false") conditions.push(eq(courses.isFree, false));

    const rows = await db
      .select({
        id: courses.id,
        title: courses.title,
        provider: courses.provider,
        sourceType: courses.sourceType,
        url: courses.url,
        embedUrl: courses.embedUrl,
        thumbnailUrl: courses.thumbnailUrl,
        format: courses.format,
        durationWeeks: courses.durationWeeks,
        isFree: courses.isFree,
        priceTnd: courses.priceTnd,
        language: courses.language,
        skillSlug: skills.slug,
        skillNameFr: skills.nameFr,
        skillNameEn: skills.nameEn,
        skillNameAr: skills.nameAr,
      })
      .from(courses)
      .innerJoin(skills, eq(courses.skillId, skills.id))
      .where(and(...conditions))
      .orderBy(desc(courses.isFree), asc(courses.durationWeeks));

    return NextResponse.json({
      locale,
      courses: rows.map((row) => ({
        id: row.id,
        title: row.title,
        provider: row.provider,
        sourceType: row.sourceType,
        url: row.url,
        embedUrl: row.embedUrl,
        thumbnailUrl: row.thumbnailUrl,
        outboundRedirectPath: `/api/courses/${row.id}/redirect`,
        format: row.format,
        durationWeeks: row.durationWeeks,
        isFree: row.isFree,
        priceTnd: row.priceTnd,
        language: row.language,
        skill: {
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
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
