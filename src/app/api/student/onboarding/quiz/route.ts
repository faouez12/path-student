import { and, desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getOptionalAuth, requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import { fields, jobs, studentProfiles } from "@/server/db/schema";
import { handleApiError } from "@/server/http/errors";
import { parseLocale, pickLocalized } from "@/server/i18n/locale";
import {
  getLocalizedInterestQuiz,
  scoreInterestQuiz,
} from "@/server/services/interest-quiz";

const quizSubmitSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.string().min(1),
        optionId: z.string().min(1),
      })
    )
    .min(1)
    .max(10),
});

/**
 * Returns the 6-question onboarding interest quiz in FR, EN, or AR.
 */
export async function GET(request: Request) {
  try {
    const auth = await getOptionalAuth(request.headers);
    const locale = parseLocale(
      new URL(request.url).searchParams.get("locale") ?? auth?.user.preferredLocale
    );

    return NextResponse.json({
      locale,
      questions: getLocalizedInterestQuiz(locale),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Scores the onboarding interest quiz, updates student_profiles, and suggests top 3 jobs.
 */
export async function POST(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const locale = parseLocale(
      new URL(request.url).searchParams.get("locale") ?? user.preferredLocale
    );
    const body = quizSubmitSchema.parse(await request.json());

    const result = scoreInterestQuiz(body.answers);
    const db = getDb();

    const [fieldRow] = await db
      .select()
      .from(fields)
      .where(
        and(eq(fields.slug, result.recommendedFieldSlug), eq(fields.isActive, true))
      )
      .limit(1);

    if (fieldRow) {
      await db
        .insert(studentProfiles)
        .values({
          userId: user.id,
          fieldId: fieldRow.id,
          interests: result.interestTags,
          lastActivityAt: new Date(),
        })
        .onConflictDoUpdate({
          target: studentProfiles.userId,
          set: {
            fieldId: fieldRow.id,
            interests: result.interestTags,
            lastActivityAt: new Date(),
            updatedAt: new Date(),
          },
        });
    }

    const suggestedJobs = fieldRow
      ? await db
          .select()
          .from(jobs)
          .where(and(eq(jobs.fieldId, fieldRow.id), eq(jobs.isActive, true)))
          .orderBy(desc(jobs.demandScore))
          .limit(3)
      : [];

    return NextResponse.json({
      locale,
      recommendedField: fieldRow
        ? {
            slug: fieldRow.slug,
            name: pickLocalized(fieldRow, "name", locale),
          }
        : null,
      fieldFitPct: result.fieldFitPct,
      interestTags: result.interestTags,
      suggestedJobs: suggestedJobs.map((j) => ({
        id: j.id,
        slug: j.slug,
        title: pickLocalized(j, "title", locale),
        salaryMinTnd: j.salaryMinTnd,
        salaryMaxTnd: j.salaryMaxTnd,
        demandScore: j.demandScore,
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
