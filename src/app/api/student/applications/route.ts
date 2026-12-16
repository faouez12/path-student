import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import { applications, companyProfiles, internships } from "@/server/db/schema";
import { handleApiError } from "@/server/http/errors";

/**
 * Lists the student's internship applications and current pipeline stages.
 */
export async function GET(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const db = getDb();

    const rows = await db
      .select({
        id: applications.id,
        stage: applications.stage,
        matchScorePct: applications.matchScorePct,
        readinessPctSnapshot: applications.readinessPctSnapshot,
        isPriority: applications.isPriority,
        appliedAt: applications.appliedAt,
        updatedAt: applications.updatedAt,
        internshipId: internships.id,
        internshipTitle: internships.title,
        city: internships.city,
        workMode: internships.workMode,
        companyName: companyProfiles.companyName,
      })
      .from(applications)
      .innerJoin(internships, eq(applications.internshipId, internships.id))
      .innerJoin(companyProfiles, eq(internships.companyId, companyProfiles.id))
      .where(eq(applications.studentUserId, user.id))
      .orderBy(desc(applications.appliedAt));

    return NextResponse.json({ applications: rows });
  } catch (error) {
    return handleApiError(error);
  }
}
