import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { handleApiError } from "@/server/http/errors";
import { parseLocale } from "@/server/i18n/locale";
import { enforceRateLimit, RATE_LIMIT_RULES } from "@/server/redis/rate-limit";
import { startExaminerSession } from "@/server/services/examiner";

const startSchema = z
  .object({
    mode: z.enum(["skill_exam", "mock_interview"]).default("skill_exam"),
    skillSlug: z.string().trim().min(1).optional(),
    jobSlug: z.string().trim().min(1).optional(),
    targetLevel: z.number().int().min(1).max(5).optional(),
  })
  .refine((v) => Boolean(v.skillSlug || v.jobSlug), {
    message: "Provide skillSlug or jobSlug",
  });

/**
 * Starts a Coursera-style adaptive AI Examiner or Mock Interview session.
 */
export async function POST(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    await enforceRateLimit(`examiner:${user.id}`, RATE_LIMIT_RULES.AI_GRADING);

    const body = startSchema.parse(await request.json());
    const locale = parseLocale(
      new URL(request.url).searchParams.get("locale") ?? user.preferredLocale
    );

    const session = await startExaminerSession({
      userId: user.id,
      mode: body.mode,
      skillSlug: body.skillSlug,
      jobSlug: body.jobSlug,
      targetLevel: body.targetLevel,
      locale,
    });

    return NextResponse.json(session, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
