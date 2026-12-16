import { NextResponse } from "next/server";
import { requireRole } from "@/server/auth/guards";
import { handleApiError } from "@/server/http/errors";
import { parseLocale } from "@/server/i18n/locale";
import { computeStudentReadiness } from "@/server/services/readiness";

/**
 * Returns the student's overall Readiness %, skill radar, strengths, and low-score backups.
 */
export async function GET(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const locale = parseLocale(
      new URL(request.url).searchParams.get("locale") ?? user.preferredLocale
    );

    const report = await computeStudentReadiness(user.id, locale);
    return NextResponse.json({ locale, ...report });
  } catch (error) {
    return handleApiError(error);
  }
}
