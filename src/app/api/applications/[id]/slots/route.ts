import { and, asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import { applications, interviewSlots } from "@/server/db/schema";
import { AppError, ForbiddenError, handleApiError } from "@/server/http/errors";
import { assertApplicationParticipant } from "@/server/services/application-access";
import { createUserNotification } from "@/server/services/notifications";

const proposeSlotSchema = z.object({
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime(),
  meetingUrl: z.string().url().optional(),
  location: z.string().trim().max(160).optional(),
});

const respondSlotSchema = z.object({
  slotId: z.string().uuid(),
  action: z.enum(["confirm", "decline", "cancel"]),
});

/**
 * Lists interview time slots for an application.
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: applicationId } = await context.params;
    const { user } = await requireAuth(request.headers);
    await assertApplicationParticipant(applicationId, user.id, user.role);

    const db = getDb();
    const slots = await db
      .select()
      .from(interviewSlots)
      .where(eq(interviewSlots.applicationId, applicationId))
      .orderBy(asc(interviewSlots.startsAt));

    return NextResponse.json({ slots });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Allows a company to propose an interview slot and notifies the student.
 */
export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: applicationId } = await context.params;
    const { user } = await requireAuth(request.headers);
    const ctx = await assertApplicationParticipant(
      applicationId,
      user.id,
      user.role
    );

    if (!ctx.isCompany && user.role !== "admin") {
      throw new ForbiddenError(
        "Only the hiring company can propose interview slots",
        "COMPANY_ONLY"
      );
    }

    const body = proposeSlotSchema.parse(await request.json());
    const startsAt = new Date(body.startsAt);
    const endsAt = new Date(body.endsAt);
    if (endsAt <= startsAt) {
      throw new AppError(400, "INVALID_SLOT_RANGE", "endsAt must be after startsAt");
    }

    const db = getDb();
    const [slot] = await db
      .insert(interviewSlots)
      .values({
        applicationId,
        proposedByUserId: user.id,
        startsAt,
        endsAt,
        meetingUrl: body.meetingUrl ?? null,
        location: body.location ?? null,
        status: "proposed",
      })
      .returning();

    await createUserNotification({
      userId: ctx.studentUserId,
      type: "interview_invite",
      title: `Interview Invitation from ${ctx.companyName}`,
      body: `New interview slot proposed for ${ctx.internshipTitle} on ${startsAt.toISOString()}.`,
      actionUrl: "/internships",
    });

    return NextResponse.json({ slot }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Allows the student to confirm/decline a slot (advancing stage to 'interview') or company to cancel.
 */
export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: applicationId } = await context.params;
    const { user } = await requireAuth(request.headers);
    const ctx = await assertApplicationParticipant(
      applicationId,
      user.id,
      user.role
    );
    const body = respondSlotSchema.parse(await request.json());

    if ((body.action === "confirm" || body.action === "decline") && !ctx.isStudent) {
      throw new ForbiddenError(
        "Only the candidate student can confirm or decline an interview slot",
        "STUDENT_ONLY"
      );
    }
    if (body.action === "cancel" && !ctx.isCompany && user.role !== "admin") {
      throw new ForbiddenError(
        "Only the hiring company can cancel an interview slot",
        "COMPANY_ONLY"
      );
    }

    const db = getDb();
    const [slot] = await db
      .select()
      .from(interviewSlots)
      .where(
        and(
          eq(interviewSlots.id, body.slotId),
          eq(interviewSlots.applicationId, applicationId)
        )
      )
      .limit(1);

    if (!slot) {
      throw new AppError(404, "SLOT_NOT_FOUND", "Interview slot not found");
    }

    const nextStatus =
      body.action === "confirm"
        ? "confirmed"
        : body.action === "decline"
        ? "declined"
        : "cancelled";
    const now = new Date();

    const updated = await db.transaction(async (tx) => {
      const [savedSlot] = await tx
        .update(interviewSlots)
        .set({
          status: nextStatus,
          confirmedAt: body.action === "confirm" ? now : null,
        })
        .where(eq(interviewSlots.id, slot.id))
        .returning();

      if (
        body.action === "confirm" &&
        (ctx.stage === "applied" || ctx.stage === "shortlisted")
      ) {
        await tx
          .update(applications)
          .set({ stage: "interview", updatedAt: now })
          .where(eq(applications.id, applicationId));
      }

      return savedSlot;
    });

    if (body.action === "confirm" || body.action === "decline") {
      await createUserNotification({
        userId: ctx.companyUserId,
        type: "interview_invite",
        title: `Interview Slot ${nextStatus}`,
        body: `Candidate ${nextStatus} the interview slot for ${ctx.internshipTitle}.`,
        actionUrl: "/company/applicants",
      });
    }

    return NextResponse.json({ slot: updated });
  } catch (error) {
    return handleApiError(error);
  }
}
