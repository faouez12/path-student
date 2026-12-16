import { and, desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import { notifications } from "@/server/db/schema";
import { AppError, handleApiError } from "@/server/http/errors";

const markReadSchema = z.union([
  z.object({ markAll: z.literal(true) }),
  z.object({ notificationId: z.string().uuid() }),
]);

/**
 * Lists in-app notifications and unread count for the authenticated user.
 */
export async function GET(request: Request) {
  try {
    const { user } = await requireAuth(request.headers);
    const unreadOnly =
      new URL(request.url).searchParams.get("unreadOnly") === "true";
    const db = getDb();

    const rows = await db
      .select()
      .from(notifications)
      .where(
        unreadOnly
          ? and(eq(notifications.userId, user.id), eq(notifications.isRead, false))
          : eq(notifications.userId, user.id)
      )
      .orderBy(desc(notifications.createdAt))
      .limit(50);

    const unreadCount = rows.filter((r) => !r.isRead).length;
    return NextResponse.json({ unreadCount, notifications: rows });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Marks one or all notifications as read.
 */
export async function PATCH(request: Request) {
  try {
    const { user } = await requireAuth(request.headers);
    const body = markReadSchema.parse(await request.json());
    const db = getDb();
    const now = new Date();

    if ("markAll" in body) {
      await db
        .update(notifications)
        .set({ isRead: true, readAt: now })
        .where(
          and(eq(notifications.userId, user.id), eq(notifications.isRead, false))
        );
      return NextResponse.json({ updatedAll: true });
    }

    const [updated] = await db
      .update(notifications)
      .set({ isRead: true, readAt: now })
      .where(
        and(
          eq(notifications.id, body.notificationId),
          eq(notifications.userId, user.id)
        )
      )
      .returning();

    if (!updated) {
      throw new AppError(404, "NOTIFICATION_NOT_FOUND", "Notification not found");
    }

    return NextResponse.json({ notification: updated });
  } catch (error) {
    return handleApiError(error);
  }
}
