import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import { applicationMessages, users } from "@/server/db/schema";
import { handleApiError } from "@/server/http/errors";
import { assertApplicationParticipant } from "@/server/services/application-access";
import { createUserNotification } from "@/server/services/notifications";

const postMessageSchema = z.object({
  messageText: z.string().trim().min(1).max(2000),
});

/**
 * Lists messages on an internship application for authorized participants.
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
    const rows = await db
      .select({
        id: applicationMessages.id,
        senderUserId: applicationMessages.senderUserId,
        senderName: users.name,
        senderRole: users.role,
        messageText: applicationMessages.messageText,
        createdAt: applicationMessages.createdAt,
      })
      .from(applicationMessages)
      .innerJoin(users, eq(applicationMessages.senderUserId, users.id))
      .where(eq(applicationMessages.applicationId, applicationId))
      .orderBy(asc(applicationMessages.createdAt));

    return NextResponse.json({ messages: rows });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Sends a message between applicant student and company owner.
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
    const body = postMessageSchema.parse(await request.json());

    const db = getDb();
    const [message] = await db
      .insert(applicationMessages)
      .values({
        applicationId,
        senderUserId: user.id,
        messageText: body.messageText,
      })
      .returning();

    const recipientUserId = ctx.isStudent ? ctx.companyUserId : ctx.studentUserId;
    await createUserNotification({
      userId: recipientUserId,
      type: "message",
      title: `New message regarding ${ctx.internshipTitle}`,
      body: body.messageText.slice(0, 140),
      actionUrl: ctx.isStudent ? "/company/applicants" : "/internships",
    });

    return NextResponse.json({ message }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
