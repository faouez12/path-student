import { NextResponse } from "next/server";
import { requireRole } from "@/server/auth/guards";
import { handleApiError } from "@/server/http/errors";
import { parseLocale } from "@/server/i18n/locale";
import { computeStudentReadiness } from "@/server/services/readiness";

/**
 * Returns ranked missing skills ("Fix it" gaps) and recommended courses for the student's dream job.
 */
export async function GET(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const locale = parseLocale(
      new URL(request.url).searchParams.get("locale") ?? user.preferredLocale
    );

    const report = await computeStudentReadiness(user.id, locale);
    return NextResponse.json({
      locale,
      dreamJob: report.dreamJob,
      readinessPct: report.readinessPct,
      lowScoreAlert: report.lowScoreAlert,
      encouragementMessage: report.encouragementMessage,
      gaps: report.gaps,
      backupJobs: report.backupJobs,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
