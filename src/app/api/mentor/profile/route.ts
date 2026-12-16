import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import { mentorProfiles } from "@/server/db/schema";
import { handleApiError } from "@/server/http/errors";

const upsertMentorSchema = z.object({
  headline: z.string().trim().min(4).max(160),
  yearsExperience: z.number().int().min(1).max(50),
  specialties: z.array(z.string().trim().min(1).max(60)).min(1).max(15),
  languages: z.array(z.enum(["fr", "ar", "en"])).min(1).max(3),
});

/**
 * Returns the authenticated mentor's profile.
 */
export async function GET(request: Request) {
  try {
    const { user } = await requireRole(["mentor"], request.headers);
    const db = getDb();
    const [profile] = await db
      .select()
      .from(mentorProfiles)
      .where(eq(mentorProfiles.userId, user.id))
      .limit(1);

    return NextResponse.json({ profile: profile ?? null });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Creates or updates the authenticated mentor's profile.
 */
export async function PUT(request: Request) {
  try {
    const { user } = await requireRole(["mentor"], request.headers);
    const body = upsertMentorSchema.parse(await request.json());
    const db = getDb();

    const [profile] = await db
      .insert(mentorProfiles)
      .values({
        userId: user.id,
        headline: body.headline,
        yearsExperience: body.yearsExperience,
        specialties: body.specialties,
        languages: body.languages,
      })
      .onConflictDoUpdate({
        target: mentorProfiles.userId,
        set: {
          headline: body.headline,
          yearsExperience: body.yearsExperience,
          specialties: body.specialties,
          languages: body.languages,
          updatedAt: new Date(),
        },
      })
      .returning();

    return NextResponse.json({ profile });
  } catch (error) {
    return handleApiError(error);
  }
}
