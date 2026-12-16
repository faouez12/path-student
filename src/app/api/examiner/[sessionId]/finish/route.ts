import { NextResponse } from "next/server";
import { requireRole } from "@/server/auth/guards";
import { handleApiError } from "@/server/http/errors";
import { finishExaminerSession } from "@/server/services/examiner";

/**
 * Finalizes an AI Examiner session and persists updated skill score & XP.
 */
export async function POST(
  request: Request,
  context: { params: Promise<{ sessionId: string }> }
) {
  try {
    const { sessionId } = await context.params;
    const { user } = await requireRole(["student"], request.headers);

    const result = await finishExaminerSession({
      sessionId,
      userId: user.id,
    });

    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}
