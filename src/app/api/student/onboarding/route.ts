import { and, asc, desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import { fields, jobs, studentProfiles, users } from "@/server/db/schema";
import { AppError, handleApiError } from "@/server/http/errors";
import { parseLocale, pickLocalized } from "@/server/i18n/locale";

const onboardingPatchSchema = z.object({
  preferredLocale: z.enum(["fr", "ar", "en"]).optional(),
  country: z.string().trim().min(2).max(4).optional(),
  city: z.string().trim().min(2).max(80).optional(),
  academicLevel: z
    .enum([
      "bac",
      "l1",
      "l2",
      "l3",
      "master_1",
      "master_2",
      "eng_1",
      "eng_2",
      "eng_3",
      "graduate",
    ])
    .optional(),
  fieldSlug: z.string().trim().min(1).optional(),
  interests: z.array(z.string().trim().min(1).max(60)).max(10).optional(),
});

/**
 * Returns the student's current onboarding progress and available fields.
 */
export async function GET(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const locale = parseLocale(
      new URL(request.url).searchParams.get("locale") ?? user.preferredLocale
    );
    const db = getDb();

    const [profile] = await db
      .select()
      .from(studentProfiles)
      .where(eq(studentProfiles.userId, user.id))
      .limit(1);

    const activeFields = await db
      .select()
      .from(fields)
      .where(eq(fields.isActive, true))
      .orderBy(asc(fields.sortOrder));

    return NextResponse.json({
      locale,
      preferredLocale: user.preferredLocale,
      profile: profile ?? null,
      fields: activeFields.map((f) => ({
        id: f.id,
        slug: f.slug,
        name: pickLocalized(f, "name", locale),
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Updates 3-step student onboarding state and returns suggested jobs for the chosen specialty.
 */
export async function PATCH(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const body = onboardingPatchSchema.parse(await request.json());
    const db = getDb();

    let resolvedFieldId: string | undefined;
    if (body.fieldSlug) {
      const [fieldRow] = await db
        .select({ id: fields.id })
        .from(fields)
        .where(and(eq(fields.slug, body.fieldSlug), eq(fields.isActive, true)))
        .limit(1);

      if (!fieldRow) {
        throw new AppError(
          404,
          "FIELD_NOT_FOUND",
          `Field '${body.fieldSlug}' was not found`
        );
      }
      resolvedFieldId = fieldRow.id;
    }

    if (body.preferredLocale) {
      await db
        .update(users)
        .set({ preferredLocale: body.preferredLocale, updatedAt: new Date() })
        .where(eq(users.id, user.id));
    }

    const [existing] = await db
      .select()
      .from(studentProfiles)
      .where(eq(studentProfiles.userId, user.id))
      .limit(1);

    const nextFieldId = resolvedFieldId ?? existing?.fieldId ?? null;
    const nextAcademicLevel =
      body.academicLevel ?? existing?.academicLevel ?? "l2";
    const onboardingCompleted = nextFieldId !== null;

    const [profile] = await db
      .insert(studentProfiles)
      .values({
        userId: user.id,
        country: body.country?.toUpperCase() ?? "TN",
        city: body.city ?? null,
        academicLevel: nextAcademicLevel,
        fieldId: nextFieldId,
        interests: body.interests ?? [],
        onboardingCompleted,
      })
      .onConflictDoUpdate({
        target: studentProfiles.userId,
        set: {
          ...(body.country ? { country: body.country.toUpperCase() } : {}),
          ...(body.city !== undefined ? { city: body.city } : {}),
          ...(body.academicLevel ? { academicLevel: body.academicLevel } : {}),
          ...(resolvedFieldId ? { fieldId: resolvedFieldId } : {}),
          ...(body.interests ? { interests: body.interests } : {}),
          onboardingCompleted,
          lastActivityAt: new Date(),
          updatedAt: new Date(),
        },
      })
      .returning();

    const effectiveLocale = parseLocale(
      body.preferredLocale ?? user.preferredLocale
    );

    const suggestedJobs = nextFieldId
      ? await db
          .select({
            id: jobs.id,
            slug: jobs.slug,
            titleFr: jobs.titleFr,
            titleEn: jobs.titleEn,
            titleAr: jobs.titleAr,
            salaryMinTnd: jobs.salaryMinTnd,
            salaryMaxTnd: jobs.salaryMaxTnd,
            demandScore: jobs.demandScore,
            workMode: jobs.workMode,
            difficulty: jobs.difficulty,
          })
          .from(jobs)
          .where(and(eq(jobs.fieldId, nextFieldId), eq(jobs.isActive, true)))
          .orderBy(desc(jobs.demandScore))
          .limit(3)
      : [];

    return NextResponse.json({
      profile,
      suggestedJobs: suggestedJobs.map((j) => ({
        id: j.id,
        slug: j.slug,
        title: pickLocalized(j, "title", effectiveLocale),
        salaryMinTnd: j.salaryMinTnd,
        salaryMaxTnd: j.salaryMaxTnd,
        demandScore: j.demandScore,
        workMode: j.workMode,
        difficulty: j.difficulty,
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
