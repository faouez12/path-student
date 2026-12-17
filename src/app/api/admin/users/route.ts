import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import { companyProfiles, mentorProfiles, users } from "@/server/db/schema";
import { getEnv } from "@/server/env";
import { AppError, handleApiError } from "@/server/http/errors";
import { sendPlatformEmail } from "@/server/services/mailer";

const patchUserSchema = z.object({
  userId: z.string().trim().min(1),
  role: z
    .enum(["student", "company", "mentor", "university_admin", "admin"])
    .optional(),
  isActive: z.boolean().optional(),
});

/**
 * Lists users (optionally filtered by role) for Admin management.
 */
export async function GET(request: Request) {
  try {
    await requireRole(["admin"], request.headers);
    const roleFilter = new URL(request.url).searchParams.get("role")?.trim();
    const db = getDb();

    const rows = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        preferredLocale: users.preferredLocale,
        isActive: users.isActive,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(
        roleFilter === "student" ||
          roleFilter === "company" ||
          roleFilter === "mentor" ||
          roleFilter === "university_admin" ||
          roleFilter === "admin"
          ? eq(users.role, roleFilter)
          : undefined
      )
      .orderBy(desc(users.createdAt))
      .limit(100);

    return NextResponse.json({ users: rows });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Updates a user's RBAC role or active status.
 */
export async function PATCH(request: Request) {
  try {
    await requireRole(["admin"], request.headers);
    const body = patchUserSchema.parse(await request.json());
    const db = getDb();

    const [updated] = await db
      .update(users)
      .set({
        ...(body.role ? { role: body.role } : {}),
        ...(body.isActive !== undefined ? { isActive: body.isActive } : {}),
        updatedAt: new Date(),
      })
      .where(eq(users.id, body.userId))
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        isActive: users.isActive,
      });

    if (!updated) {
      throw new AppError(404, "USER_NOT_FOUND", "User not found");
    }

    if (body.isActive === true) {
      if (updated.role === "mentor") {
        await db
          .update(mentorProfiles)
          .set({ isVerified: true, updatedAt: new Date() })
          .where(eq(mentorProfiles.userId, updated.id));
      } else if (updated.role === "company") {
        await db
          .update(companyProfiles)
          .set({ isVerifiedPartner: true, updatedAt: new Date() })
          .where(eq(companyProfiles.userId, updated.id));
      }

      if (updated.role === "mentor" || updated.role === "company") {
        const env = getEnv();
        await sendPlatformEmail({
          to: updated.email,
          subject: "[PathStudent] Your partner account has been approved",
          text: `Hello ${updated.name},\n\nYour ${updated.role} account on PathStudent has been approved by our team.\nSign in now at: ${env.BETTER_AUTH_URL}/fr/login\n`,
        });
      }
    }

    return NextResponse.json({ user: updated });
  } catch (error) {
    return handleApiError(error);
  }
}
