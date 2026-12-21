import { NextResponse } from "next/server";
import { requireRole } from "@/server/auth/guards";
import { handleApiError } from "@/server/http/errors";
import { recomputeMatchesForStudent } from "@/server/services/matching-engine";

/**
 * Manually refreshes 6-factor AI recommendations across all active jobs for the signed-in student.
 */
export async function POST(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const result = await recomputeMatchesForStudent(user.id);
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    return handleApiError(error);
  }
}
