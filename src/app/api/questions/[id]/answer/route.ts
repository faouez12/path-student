import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import { mentorQuestions } from "@/server/db/schema";
import { AppError, handleApiError } from "@/server/http/errors";

const answerSchema = z.object({
  answerText: z.string().trim().min(10).max(4000),
});

/**
 * Allows a Mentor (or Admin) to answer a student's question.
 */
export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: questionId } = await context.params;
    const { user } = await requireRole(["mentor", "admin"], request.headers);
    const body = answerSchema.parse(await request.json());
    const db = getDb();

    const [question] = await db
      .select()
      .from(mentorQuestions)
      .where(eq(mentorQuestions.id, questionId))
      .limit(1);

    if (!question) {
      throw new AppError(404, "QUESTION_NOT_FOUND", "Question was not found");
    }

    const [updated] = await db
      .update(mentorQuestions)
      .set({
        mentorUserId: user.id,
        answerText: body.answerText,
        status: "answered",
        answeredAt: new Date(),
      })
      .where(eq(mentorQuestions.id, question.id))
      .returning();

    return NextResponse.json({ question: updated });
  } catch (error) {
    return handleApiError(error);
  }
}
