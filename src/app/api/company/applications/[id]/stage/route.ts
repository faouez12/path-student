import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import {
  applications,
  companyInvoices,
  companyProfiles,
  internships,
} from "@/server/db/schema";
import { AppError, ForbiddenError, handleApiError } from "@/server/http/errors";
import { createUserNotification } from "@/server/services/notifications";
import { DEFAULT_PLACEMENT_FEE_MILLIMES } from "@/server/services/payments";

const updateStageSchema = z.object({
  stage: z.enum([
    "applied",
    "shortlisted",
    "interview",
    "intern",
    "hired",
    "rejected",
  ]),
});

/**
 * Moves an applicant through the Company ATS pipeline; 'hired' creates a placement invoice.
 */
export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: applicationId } = await context.params;
    const { user } = await requireRole(["company"], request.headers);
    const body = updateStageSchema.parse(await request.json());
    const db = getDb();

    const [company] = await db
      .select()
      .from(companyProfiles)
      .where(eq(companyProfiles.userId, user.id))
      .limit(1);

    if (!company) {
      throw new ForbiddenError("Company profile required", "COMPANY_PROFILE_REQUIRED");
    }

    const [row] = await db
      .select({
        application: applications,
        ownerCompanyId: internships.companyId,
      })
      .from(applications)
      .innerJoin(internships, eq(applications.internshipId, internships.id))
      .where(eq(applications.id, applicationId))
      .limit(1);

    if (!row) {
      throw new AppError(404, "APPLICATION_NOT_FOUND", "Application not found");
    }

    if (row.ownerCompanyId !== company.id) {
      throw new ForbiddenError(
        "You can only update applicants for your own company offers",
        "OWNERSHIP_FORBIDDEN"
      );
    }

    const result = await db.transaction(async (tx) => {
      const [updatedApp] = await tx
        .update(applications)
        .set({
          stage: body.stage,
          updatedAt: new Date(),
        })
        .where(eq(applications.id, applicationId))
        .returning();

      let invoice = null;
      if (body.stage === "hired") {
        const [existingInvoice] = await tx
          .select()
          .from(companyInvoices)
          .where(eq(companyInvoices.applicationId, applicationId))
          .limit(1);

        if (existingInvoice) {
          invoice = existingInvoice;
        } else {
          const [createdInvoice] = await tx
            .insert(companyInvoices)
            .values({
              companyId: company.id,
              applicationId,
              amountMillimes: DEFAULT_PLACEMENT_FEE_MILLIMES,
              currency: "TND",
              status: "issued",
            })
            .returning();
          invoice = createdInvoice;
        }
      }

      return { application: updatedApp, invoice };
    });

    await createUserNotification({
      userId: row.application.studentUserId,
      type: "stage_update",
      title: `Application Update: ${body.stage.toUpperCase()}`,
      body: `${company.companyName} updated your application status to '${body.stage}'.`,
      actionUrl: "/internships",
    });

    return NextResponse.json({
      application: result.application,
      placementInvoice: result.invoice,
      successStoryReady: body.stage === "hired",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
