import { and, desc, eq, or, type SQL } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth, requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import { mentorQuestions, skills, users } from "@/server/db/schema";
import { AppError, handleApiError } from "@/server/http/errors";
import { parseLocale, pickLocalized } from "@/server/i18n/locale";

const createQuestionSchema = z.object({
  skillSlug: z.string().trim().min(1).optional(),
  questionText: z.string().trim().min(10).max(2000),
});

/**
 * Lists Mentor Q&A items: students see their own + answered Q&A; mentors/admins see all.
 */
export async function GET(request: Request) {
  try {
    const { user } = await requireAuth(request.headers);
    const { searchParams } = new URL(request.url);
    const locale = parseLocale(
      searchParams.get("locale") ?? user.preferredLocale
    );
    const statusParam = searchParams.get("status")?.trim() || "";
    const skillSlug = searchParams.get("skill")?.trim() || "";

    const db = getDb();
    const conditions: SQL[] = [];

    if (user.role === "student") {
      conditions.push(
        or(
          eq(mentorQuestions.studentUserId, user.id),
          eq(mentorQuestions.status, "answered")
        )!
      );
    }

    if (statusParam === "open" || statusParam === "answered") {
      conditions.push(eq(mentorQuestions.status, statusParam));
    }
    if (skillSlug) {
      conditions.push(eq(skills.slug, skillSlug));
    }

    const rows = await db
      .select({
        id: mentorQuestions.id,
        questionText: mentorQuestions.questionText,
        answerText: mentorQuestions.answerText,
        status: mentorQuestions.status,
        answeredAt: mentorQuestions.answeredAt,
        createdAt: mentorQuestions.createdAt,
        studentName: users.name,
        skillSlug: skills.slug,
        skillNameFr: skills.nameFr,
        skillNameEn: skills.nameEn,
        skillNameAr: skills.nameAr,
      })
      .from(mentorQuestions)
      .innerJoin(users, eq(mentorQuestions.studentUserId, users.id))
      .leftJoin(skills, eq(mentorQuestions.skillId, skills.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(mentorQuestions.createdAt));

    return NextResponse.json({
      locale,
      questions: rows.map((row) => ({
        id: row.id,
        questionText: row.questionText,
        answerText: row.answerText,
        status: row.status,
        answeredAt: row.answeredAt,
        createdAt: row.createdAt,
        studentName: row.studentName,
        skill: row.skillSlug
          ? {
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
            }
          : null,
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Allows a student to post a question for Mentor review.
 */
export async function POST(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const body = createQuestionSchema.parse(await request.json());
    const db = getDb();

    let skillId: string | null = null;
    if (body.skillSlug) {
      const [skillRow] = await db
        .select({ id: skills.id })
        .from(skills)
        .where(eq(skills.slug, body.skillSlug))
        .limit(1);

      if (!skillRow) {
        throw new AppError(
          404,
          "SKILL_NOT_FOUND",
          `Skill '${body.skillSlug}' was not found`
        );
      }
      skillId = skillRow.id;
    }

    const [created] = await db
      .insert(mentorQuestions)
      .values({
        studentUserId: user.id,
        skillId,
        questionText: body.questionText,
        status: "open",
      })
      .returning();

    return NextResponse.json({ question: created }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
