import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import { courses, skills } from "@/server/db/schema";
import { AppError, handleApiError } from "@/server/http/errors";
import { toSafeYouTubeEmbedUrl } from "@/server/services/course-sync";

const createCourseSchema = z.object({
  skillSlug: z.string().trim().min(1),
  sourceType: z
    .enum([
      "manual",
      "youtube",
      "microsoft_learn",
      "udemy",
      "coursera",
      "freecodecamp",
      "uvt_aneti",
      "local_partner",
    ])
    .default("manual"),
  externalId: z.string().trim().min(1).optional(),
  title: z.string().trim().min(3).max(200),
  provider: z.string().trim().min(2).max(120),
  url: z.string().url(),
  embedUrl: z.string().url().optional(),
  thumbnailUrl: z.string().url().optional(),
  affiliateTag: z.string().trim().max(80).optional(),
  format: z.enum(["short", "long", "certificate"]).default("short"),
  durationWeeks: z.number().int().min(1).max(52).default(2),
  isFree: z.boolean().default(true),
  priceTnd: z.number().int().min(0).default(0),
  language: z.enum(["fr", "ar", "en"]).default("fr"),
});

/**
 * Lists all curated courses tagged by skill.
 */
export async function GET(request: Request) {
  try {
    await requireRole(["admin"], request.headers);
    const db = getDb();
    const rows = await db
      .select({
        id: courses.id,
        title: courses.title,
        provider: courses.provider,
        url: courses.url,
        format: courses.format,
        durationWeeks: courses.durationWeeks,
        isFree: courses.isFree,
        priceTnd: courses.priceTnd,
        language: courses.language,
        isActive: courses.isActive,
        skillSlug: skills.slug,
      })
      .from(courses)
      .innerJoin(skills, eq(courses.skillId, skills.id))
      .orderBy(asc(courses.title));
    return NextResponse.json({ courses: rows });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Adds a curated course tagged to a catalog skill.
 */
export async function POST(request: Request) {
  try {
    await requireRole(["admin"], request.headers);
    const body = createCourseSchema.parse(await request.json());
    const db = getDb();

    const [skillRow] = await db
      .select({ id: skills.id })
      .from(skills)
      .where(eq(skills.slug, body.skillSlug))
      .limit(1);

    if (!skillRow) {
      throw new AppError(404, "SKILL_NOT_FOUND", `Skill '${body.skillSlug}' not found`);
    }

    const embedUrl =
      body.embedUrl ??
      (body.sourceType === "youtube" ? toSafeYouTubeEmbedUrl(body.url) : null);

    const [course] = await db
      .insert(courses)
      .values({
        skillId: skillRow.id,
        sourceType: body.sourceType,
        externalId: body.externalId ?? null,
        title: body.title,
        provider: body.provider,
        url: body.url,
        embedUrl,
        thumbnailUrl: body.thumbnailUrl ?? null,
        affiliateTag: body.affiliateTag ?? null,
        format: body.format,
        durationWeeks: body.durationWeeks,
        isFree: body.isFree,
        priceTnd: body.priceTnd,
        language: body.language,
      })
      .returning();

    return NextResponse.json({ course }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
