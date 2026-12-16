import { and, eq, ne } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import { studentProfiles } from "@/server/db/schema";
import { AppError, handleApiError } from "@/server/http/errors";

const slugSchema = z.object({
  publicSlug: z
    .string()
    .trim()
    .min(3)
    .max(50)
    .regex(/^[a-z0-9-]+$/, "Slug must use lowercase letters, numbers, and hyphens"),
  isPublicProfile: z.boolean().default(true),
});

/**
 * Sets or updates the student's public shareable portfolio URL slug.
 */
export async function PATCH(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const body = slugSchema.parse(await request.json());
    const db = getDb();

    const [conflict] = await db
      .select({ userId: studentProfiles.userId })
      .from(studentProfiles)
      .where(
        and(
          eq(studentProfiles.publicSlug, body.publicSlug),
          ne(studentProfiles.userId, user.id)
        )
      )
      .limit(1);

    if (conflict) {
      throw new AppError(
        409,
        "SLUG_TAKEN",
        `Portfolio URL '${body.publicSlug}' is already taken`
      );
    }

    const [profile] = await db
      .insert(studentProfiles)
      .values({
        userId: user.id,
        publicSlug: body.publicSlug,
        isPublicProfile: body.isPublicProfile,
      })
      .onConflictDoUpdate({
        target: studentProfiles.userId,
        set: {
          publicSlug: body.publicSlug,
          isPublicProfile: body.isPublicProfile,
          updatedAt: new Date(),
        },
      })
      .returning();

    return NextResponse.json({
      publicSlug: profile.publicSlug,
      isPublicProfile: profile.isPublicProfile,
      publicPath: `/api/public/portfolio/${profile.publicSlug}`,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
