import { eq } from "drizzle-orm";
import type { UserRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import {
  applications,
  companyProfiles,
  internships,
} from "@/server/db/schema";
import { AppError, ForbiddenError } from "@/server/http/errors";

export type ApplicationParticipantContext = {
  applicationId: string;
  studentUserId: string;
  companyUserId: string;
  companyName: string;
  internshipTitle: string;
  stage: string;
  isStudent: boolean;
  isCompany: boolean;
};

/**
 * Ensures the caller is the applicant student, the owning company, or an admin.
 */
export async function assertApplicationParticipant(
  applicationId: string,
  userId: string,
  role: UserRole
): Promise<ApplicationParticipantContext> {
  const db = getDb();

  const [row] = await db
    .select({
      applicationId: applications.id,
      studentUserId: applications.studentUserId,
      stage: applications.stage,
      companyUserId: companyProfiles.userId,
      companyName: companyProfiles.companyName,
      internshipTitle: internships.title,
    })
    .from(applications)
    .innerJoin(internships, eq(applications.internshipId, internships.id))
    .innerJoin(companyProfiles, eq(internships.companyId, companyProfiles.id))
    .where(eq(applications.id, applicationId))
    .limit(1);

  if (!row) {
    throw new AppError(404, "APPLICATION_NOT_FOUND", "Application not found");
  }

  const isStudent = row.studentUserId === userId;
  const isCompany = row.companyUserId === userId;

  if (!isStudent && !isCompany && role !== "admin") {
    throw new ForbiddenError(
      "You are not a participant of this application",
      "OWNERSHIP_FORBIDDEN"
    );
  }

  return {
    ...row,
    isStudent,
    isCompany,
  };
}
