import { NextResponse } from "next/server";
import { requireRole } from "@/server/auth/guards";
import { handleApiError } from "@/server/http/errors";
import { getStudentRecommendations } from "@/server/services/matching-engine";

/**
 * Lists AI-ranked opportunity recommendations with 6-factor score explanations for the signed-in student.
 */
export async function GET(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const { searchParams } = new URL(request.url);
    const limit = Math.min(Math.max(Number(searchParams.get("limit") ?? 25), 1), 50);

    const rows = await getStudentRecommendations(user.id, limit);
    return NextResponse.json({
      recommendations: rows.map((r) => ({
        id: r.id,
        overallScore: r.overallScore,
        breakdown: r.breakdown,
        matchingSkills: r.matchingSkills,
        missingSkills: r.missingSkills,
        reasons: r.reasons,
        concerns: r.concerns,
        updatedAt: r.updatedAt,
        opportunity: {
          id: r.internshipId,
          title: r.title,
          companyName: r.companyName || r.fallbackCompanyName,
          city: r.city,
          workMode: r.workMode,
          category: r.category,
          externalUrl: r.externalUrl,
        },
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
