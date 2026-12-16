import { NextResponse } from "next/server";
import { requireRole } from "@/server/auth/guards";
import { handleApiError } from "@/server/http/errors";
import { parseLocale } from "@/server/i18n/locale";
import {
  generateStudentRoadmap,
  getStudentRoadmap,
} from "@/server/services/roadmap";

/**
 * Lists the student's current learning roadmap items.
 */
export async function GET(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const locale = parseLocale(
      new URL(request.url).searchParams.get("locale") ?? user.preferredLocale
    );

    const items = await getStudentRoadmap(user.id, locale);
    return NextResponse.json({
      locale,
      isEmpty: items.length === 0,
      items,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Generates or refreshes the student's semester-by-semester roadmap from ranked skill gaps.
 */
export async function POST(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const locale = parseLocale(
      new URL(request.url).searchParams.get("locale") ?? user.preferredLocale
    );

    const items = await generateStudentRoadmap(user.id, locale);
    return NextResponse.json({ locale, items }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
