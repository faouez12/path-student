import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { handleApiError } from "@/server/http/errors";
import { enforceRateLimit, RATE_LIMIT_RULES } from "@/server/redis/rate-limit";
import { submitExaminerTurn } from "@/server/services/examiner";

const turnSchema = z.object({
  answer: z.string().trim().min(5).max(4000),
});

/**
 * Submits a student's answer in an AI Examiner session and returns adaptive follow-up probe.
 */
export async function POST(
  request: Request,
  context: { params: Promise<{ sessionId: string }> }
) {
  try {
    const { sessionId } = await context.params;
    const { user } = await requireRole(["student"], request.headers);
    await enforceRateLimit(`examiner-turn:${user.id}`, RATE_LIMIT_RULES.AI_GRADING);

    const body = turnSchema.parse(await request.json());
    const result = await submitExaminerTurn({
      sessionId,
      userId: user.id,
      answer: body.answer,
    });

    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}
