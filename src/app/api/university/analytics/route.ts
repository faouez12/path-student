import { eq, inArray } from "drizzle-orm";
import { NextResponse } from "next/server";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import {
  applications,
  universities,
  universityMemberships,
} from "@/server/db/schema";
import { AppError, handleApiError } from "@/server/http/errors";
import { computeStudentReadiness } from "@/server/services/readiness";

/**
 * Returns cohort readiness and PFE placement analytics for a university career center.
 */
export async function GET(request: Request) {
  try {
    const { user } = await requireRole(
      ["university_admin", "admin"],
      request.headers
    );
    const slugParam = new URL(request.url).searchParams.get("slug")?.trim();
    const db = getDb();

    const [university] = await db
      .select()
      .from(universities)
      .where(
        slugParam
          ? eq(universities.slug, slugParam)
          : eq(universities.adminUserId, user.id)
      )
      .limit(1);

    if (!university) {
      throw new AppError(404, "UNIVERSITY_NOT_FOUND", "University not found");
    }

    const members = await db
      .select()
      .from(universityMemberships)
      .where(eq(universityMemberships.universityId, university.id));

    if (members.length === 0) {
      return NextResponse.json({
        university: {
          name: university.name,
          slug: university.slug,
          licenseSeats: university.licenseSeats,
        },
        enrolledStudents: 0,
        avgReadinessPct: 0,
        internshipReadyCount: 0,
        applicationsCount: 0,
        hiredCount: 0,
        placementRatePct: 0,
      });
    }

    const studentIds = members.map((m) => m.studentUserId);
    const [readinessReports, studentApps] = await Promise.all([
      Promise.all(studentIds.map((id) => computeStudentReadiness(id, "fr"))),
      db
        .select({ stage: applications.stage, studentUserId: applications.studentUserId })
        .from(applications)
        .where(inArray(applications.studentUserId, studentIds)),
    ]);

    const avgReadinessPct = Math.round(
      readinessReports.reduce((sum, r) => sum + r.readinessPct, 0) /
        readinessReports.length
    );
    const internshipReadyCount = readinessReports.filter(
      (r) => r.readinessPct >= 70
    ).length;
    const hiredStudentIds = new Set(
      studentApps.filter((a) => a.stage === "hired").map((a) => a.studentUserId)
    );

    return NextResponse.json({
      university: {
        name: university.name,
        slug: university.slug,
        city: university.city,
        licenseSeats: university.licenseSeats,
      },
      enrolledStudents: members.length,
      avgReadinessPct,
      internshipReadyCount,
      applicationsCount: studentApps.length,
      hiredCount: hiredStudentIds.size,
      placementRatePct: Number(
        ((hiredStudentIds.size / members.length) * 100).toFixed(1)
      ),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
