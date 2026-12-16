import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getOptionalAuth } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import { courseClicks, courses } from "@/server/db/schema";
import { AppError, handleApiError } from "@/server/http/errors";
import { buildTrackedOutboundUrl } from "@/server/services/course-sync";

/**
 * Logs an outbound formation click for affiliate attribution and redirects to the provider URL.
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const referrerScreen = searchParams.get("screen")?.trim() || "roadmap";
    const mode = searchParams.get("mode")?.trim();

    const auth = await getOptionalAuth(request.headers);
    const db = getDb();

    const [course] = await db
      .select()
      .from(courses)
      .where(eq(courses.id, id))
      .limit(1);

    if (!course || !course.isActive) {
      throw new AppError(404, "COURSE_NOT_FOUND", "Course not found");
    }

    await db.insert(courseClicks).values({
      courseId: course.id,
      userId: auth?.user.id ?? null,
      referrerScreen,
    });

    const redirectUrl = buildTrackedOutboundUrl(course.url, course.affiliateTag);

    if (mode === "json") {
      return NextResponse.json({ redirectUrl });
    }
    return NextResponse.redirect(redirectUrl, { status: 302 });
  } catch (error) {
    return handleApiError(error);
  }
}
